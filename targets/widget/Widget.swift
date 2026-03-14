import WidgetKit
import SwiftUI

// MARK: - Data Model

struct HexagramData: Codable {
    let readingId: String?
    let hexagramNumber: Int
    let hexagramName: String
    let hexagramChinese: String
    let hexagramPinyin: String?
    let hexagramSymbol: String
    /// 6 booleans bottom-to-top: true = yang (solid), false = yin (broken)
    let lines: [Bool]?
    /// 1-indexed line positions (1 = bottom) that are changing
    let changingLines: [Int]?
    let judgment: String
    let mantra: String?
    let timestamp: Double
}

// MARK: - Timeline Entry

struct IChingEntry: TimelineEntry {
    let date: Date
    let hexagram: HexagramData?
}

// MARK: - Timeline Provider

struct IChingProvider: TimelineProvider {
    private let appGroupID = "group.com.synchronicity.iching"
    private let dataKey = "widgetData"

    func placeholder(in context: Context) -> IChingEntry {
        IChingEntry(
            date: Date(),
            hexagram: HexagramData(
                readingId: nil,
                hexagramNumber: 1,
                hexagramName: "The Creative",
                hexagramChinese: "\u{4E7E}",
                hexagramPinyin: "Qi\u{00E1}n",
                hexagramSymbol: "\u{4DC0}",
                lines: [true, true, true, true, true, true],
                changingLines: [],
                judgment: "The Creative works sublime success. Furthering through perseverance.",
                mantra: nil,
                timestamp: Date().timeIntervalSince1970 * 1000
            )
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (IChingEntry) -> Void) {
        completion(loadEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<IChingEntry>) -> Void) {
        let entry = loadEntry()
        let timeline = Timeline(entries: [entry], policy: .atEnd)
        completion(timeline)
    }

    private func loadEntry() -> IChingEntry {
        guard let defaults = UserDefaults(suiteName: appGroupID),
              let jsonString = defaults.string(forKey: dataKey),
              let jsonData = jsonString.data(using: .utf8),
              let hexagram = try? JSONDecoder().decode(HexagramData.self, from: jsonData)
        else {
            return IChingEntry(date: Date(), hexagram: nil)
        }
        return IChingEntry(date: Date(), hexagram: hexagram)
    }
}

// MARK: - Theme

struct Theme {
    let gold: Color
    let goldLight: Color
    let goldSubtle: Color
    let symbolGlow: Color
    let separator: Color

    static let shared = Theme(
        gold: Color(red: 212/255, green: 175/255, blue: 55/255),
        goldLight: Color(red: 244/255, green: 207/255, blue: 103/255),
        goldSubtle: Color(red: 212/255, green: 175/255, blue: 55/255).opacity(0.15),
        symbolGlow: Color(red: 255/255, green: 232/255, blue: 163/255).opacity(0.3),
        separator: Color(red: 212/255, green: 175/255, blue: 55/255).opacity(0.2)
    )
}

// MARK: - Hexagram Lines View

/// Draws 6 hexagram lines (yang = solid, yin = broken) matching the app's HexagramVisual
struct HexagramLinesView: View {
    let lines: [Bool] // 6 bools, bottom-to-top
    let lineWidth: CGFloat
    let lineHeight: CGFloat
    let gap: CGFloat
    var color: Color = Theme.shared.goldLight
    /// 1-indexed positions (1 = bottom) of changing lines
    var changingLines: [Int] = []
    var changingColor: Color = Theme.shared.gold

    var body: some View {
        let dotSize = lineHeight
        let dotSpacing: CGFloat = 4
        let showDots = !changingLines.isEmpty
        // Extra width taken by dots on the right
        let dotOffset = showDots ? (dotSpacing + dotSize) : 0

        // Render top-to-bottom (reverse of bottom-to-top array)
        VStack(spacing: gap) {
            ForEach(Array(lines.reversed().enumerated()), id: \.offset) { index, isYang in
                let linePosition = 6 - index // Convert to 1-indexed bottom-to-top
                let isChanging = changingLines.contains(linePosition)

                HStack(spacing: 0) {
                    // Left counterbalance so lines stay visually centered
                    if showDots {
                        Color.clear
                            .frame(width: dotOffset, height: lineHeight)
                    }

                    if isYang {
                        // Yang: solid line
                        RoundedRectangle(cornerRadius: lineHeight / 2)
                            .fill(isChanging ? changingColor : color)
                            .frame(width: lineWidth, height: lineHeight)
                    } else {
                        // Yin: broken line (two segments with gap)
                        HStack(spacing: lineWidth * 0.25) {
                            RoundedRectangle(cornerRadius: lineHeight / 2)
                                .fill(isChanging ? changingColor : color)
                                .frame(width: (lineWidth - lineWidth * 0.25) / 2, height: lineHeight)
                            RoundedRectangle(cornerRadius: lineHeight / 2)
                                .fill(isChanging ? changingColor : color)
                                .frame(width: (lineWidth - lineWidth * 0.25) / 2, height: lineHeight)
                        }
                        .frame(width: lineWidth)
                    }

                    if showDots {
                        Circle()
                            .fill(isChanging ? changingColor : Color.clear)
                            .frame(width: dotSize, height: dotSize)
                            .padding(.leading, dotSpacing)
                    }
                }
            }
        }
    }
}

// MARK: - Widget Views

struct IChingWidgetEntryView: View {
    var entry: IChingEntry

    @Environment(\.widgetFamily) var family

    /// Deep link URL: opens the reading if available, otherwise just opens the app
    private var deepLinkURL: URL {
        if let readingId = entry.hexagram?.readingId {
            return URL(string: "iching://reading/\(readingId)")!
        }
        return URL(string: "iching://")!
    }

    var body: some View {
        Group {
            switch family {
            case .systemSmall:
                SmallWidgetView(hexagram: entry.hexagram)
            case .systemMedium:
                MediumWidgetView(hexagram: entry.hexagram)
            case .accessoryCircular:
                CircularLockScreenView(hexagram: entry.hexagram)
            case .accessoryRectangular:
                RectangularLockScreenView(hexagram: entry.hexagram)
            case .accessoryInline:
                InlineLockScreenView(hexagram: entry.hexagram)
            default:
                SmallWidgetView(hexagram: entry.hexagram)
            }
        }
        .widgetURL(deepLinkURL)
    }
}

// MARK: - Home Screen Small

struct SmallWidgetView: View {
    let hexagram: HexagramData?
    private let t = Theme.shared

    var body: some View {
        if let hex = hexagram {
            VStack(spacing: 6) {
                // Number on top
                Text("#\(hex.hexagramNumber)")
                    .font(.system(size: 10, weight: .medium, design: .monospaced))
                    .foregroundColor(.secondary)

                Spacer(minLength: 0)

                // Hexagram lines (same style as medium)
                if let lines = hex.lines, lines.count == 6 {
                    HexagramLinesView(
                        lines: lines,
                        lineWidth: 52,
                        lineHeight: 4,
                        gap: 5,
                        color: t.goldLight,
                        changingLines: hex.changingLines ?? []
                    )
                    .shadow(color: t.symbolGlow, radius: 8, x: 0, y: 0)
                } else {
                    Text(hex.hexagramSymbol)
                        .font(.system(size: 48))
                        .foregroundColor(t.goldLight)
                        .shadow(color: t.symbolGlow, radius: 8, x: 0, y: 0)
                }

                // Name
                Text(hex.hexagramName)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundColor(.primary)
                    .lineLimit(1)
                    .multilineTextAlignment(.center)
                    .minimumScaleFactor(0.8)

                // Chinese + pinyin
                Text("\(hex.hexagramChinese) \(hex.hexagramPinyin ?? "")")
                    .font(.system(size: 10, weight: .regular))
                    .foregroundColor(.secondary)

                Spacer(minLength: 0)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
        } else {
            EmptyStateSmall()
        }
    }
}

// MARK: - Home Screen Medium

struct MediumWidgetView: View {
    let hexagram: HexagramData?
    private let t = Theme.shared

    var body: some View {
        if let hex = hexagram {
            HStack(spacing: 0) {
                // Left panel: hexagram lines
                VStack(spacing: 6) {
                    Spacer(minLength: 0)

                    if let lines = hex.lines, lines.count == 6 {
                        HexagramLinesView(
                            lines: lines,
                            lineWidth: 52,
                            lineHeight: 4,
                            gap: 5,
                            color: t.goldLight,
                            changingLines: hex.changingLines ?? []
                        )
                        .shadow(color: t.symbolGlow, radius: 8, x: 0, y: 0)
                    } else {
                        Text(hex.hexagramSymbol)
                            .font(.system(size: 52))
                            .foregroundColor(t.goldLight)
                            .shadow(color: t.symbolGlow, radius: 10, x: 0, y: 0)
                    }

                    Text("\(hex.hexagramChinese) \(hex.hexagramPinyin ?? "")")
                        .font(.system(size: 11, weight: .regular))
                        .foregroundColor(.secondary)

                    Spacer(minLength: 0)
                }
                .frame(width: 80)

                // Right panel: text content
                VStack(alignment: .leading, spacing: 6) {
                    // Header: name + number
                    HStack(alignment: .firstTextBaseline) {
                        Text(hex.hexagramName)
                            .font(.system(size: 16, weight: .semibold))
                            .foregroundColor(.primary)
                            .lineLimit(1)

                        Spacer()

                        Text("#\(hex.hexagramNumber)")
                            .font(.system(size: 11, weight: .medium, design: .monospaced))
                            .foregroundColor(t.gold)
                    }

                    // Mantra or judgment
                    let displayText = hex.mantra ?? hex.judgment
                    Text(displayText)
                        .font(.system(size: 12, weight: .regular))
                        .foregroundColor(.secondary)
                        .lineLimit(3)
                        .fixedSize(horizontal: false, vertical: true)
                        .italic(hex.mantra != nil)

                    Spacer(minLength: 0)

                    // Footer
                    HStack {
                        Text(formattedDate(hex.timestamp))
                            .font(.system(size: 10, weight: .medium))
                            .foregroundColor(Color.secondary.opacity(0.6))

                        Spacer()

                        if hex.mantra != nil {
                            Text("ORACLE")
                                .font(.system(size: 8, weight: .bold, design: .monospaced))
                                .foregroundColor(t.gold.opacity(0.6))
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(
                                    Capsule()
                                        .fill(t.goldSubtle)
                                )
                        }
                    }
                }
                .padding(.leading, 14)
                .padding(.trailing, 16)
                .padding(.vertical, 14)
            }
        } else {
            EmptyStateMedium()
        }
    }

    private func formattedDate(_ timestamp: Double) -> String {
        let date = Date(timeIntervalSince1970: timestamp / 1000)
        let formatter = RelativeDateTimeFormatter()
        formatter.unitsStyle = .abbreviated
        return formatter.localizedString(for: date, relativeTo: Date())
    }
}

// MARK: - Lock Screen Circular

struct CircularLockScreenView: View {
    let hexagram: HexagramData?

    var body: some View {
        if let hex = hexagram {
            ZStack {
                AccessoryWidgetBackground()
                if let lines = hex.lines, lines.count == 6 {
                    HexagramLinesView(
                        lines: lines,
                        lineWidth: 24,
                        lineHeight: 2,
                        gap: 3,
                        color: .primary,
                        changingLines: hex.changingLines ?? []
                    )
                    .widgetAccentable()
                } else {
                    Text(hex.hexagramSymbol)
                        .font(.system(size: 26))
                        .fontWeight(.medium)
                        .widgetAccentable()
                }
            }
        } else {
            ZStack {
                AccessoryWidgetBackground()
                // Placeholder: 3 yang lines (trigram heaven)
                HexagramLinesView(
                    lines: [true, true, true, false, false, false],
                    lineWidth: 20,
                    lineHeight: 2,
                    gap: 3,
                    color: .primary
                )
                .widgetAccentable()
                .opacity(0.5)
            }
        }
    }
}

// MARK: - Lock Screen Rectangular

struct RectangularLockScreenView: View {
    let hexagram: HexagramData?

    var body: some View {
        if let hex = hexagram {
            HStack(spacing: 10) {
                if let lines = hex.lines, lines.count == 6 {
                    HexagramLinesView(
                        lines: lines,
                        lineWidth: 28,
                        lineHeight: 2.5,
                        gap: 3,
                        color: .primary,
                        changingLines: hex.changingLines ?? []
                    )
                    .widgetAccentable()
                } else {
                    Text(hex.hexagramSymbol)
                        .font(.system(size: 30))
                        .widgetAccentable()
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text(hex.hexagramName)
                        .font(.system(size: 14, weight: .semibold))
                        .lineLimit(1)
                        .widgetAccentable()

                    Text("\(hex.hexagramChinese) \(hex.hexagramPinyin ?? "")  \u{00B7}  #\(hex.hexagramNumber)")
                        .font(.system(size: 11, weight: .regular))
                        .foregroundColor(.secondary)
                }
            }
        } else {
            HStack(spacing: 10) {
                HexagramLinesView(
                    lines: [true, true, true, false, false, false],
                    lineWidth: 24,
                    lineHeight: 2,
                    gap: 3,
                    color: .primary
                )
                .widgetAccentable()
                .opacity(0.5)

                VStack(alignment: .leading, spacing: 2) {
                    Text("I Ching Oracle")
                        .font(.system(size: 14, weight: .semibold))
                        .widgetAccentable()
                    Text("Consult the Oracle")
                        .font(.system(size: 11))
                        .foregroundColor(.secondary)
                }
            }
        }
    }
}

// MARK: - Lock Screen Inline

struct InlineLockScreenView: View {
    let hexagram: HexagramData?

    var body: some View {
        if let hex = hexagram {
            Text("\(hex.hexagramSymbol) \(hex.hexagramName)")
        } else {
            Text("\u{2630} I Ching Oracle")
        }
    }
}

// MARK: - Empty States

struct EmptyStateSmall: View {
    private let t = Theme.shared

    var body: some View {
        VStack(spacing: 8) {
            Spacer(minLength: 0)

            // Placeholder hexagram lines (heaven trigram pattern)
            HexagramLinesView(
                lines: [true, true, true, false, false, false],
                lineWidth: 36,
                lineHeight: 3,
                gap: 4,
                color: t.gold.opacity(0.4)
            )
            .shadow(color: t.symbolGlow.opacity(0.5), radius: 6, x: 0, y: 0)

            Text("Perseverance\nFurthers")
                .font(.system(size: 11, weight: .medium))
                .foregroundColor(Color.secondary.opacity(0.6))
                .multilineTextAlignment(.center)
                .italic()

            Spacer(minLength: 0)
        }
        .padding(12)
    }
}

struct EmptyStateMedium: View {
    private let t = Theme.shared

    var body: some View {
        HStack(spacing: 0) {
            VStack(spacing: 6) {
                Spacer(minLength: 0)
                HexagramLinesView(
                    lines: [true, true, true, false, false, false],
                    lineWidth: 44,
                    lineHeight: 3,
                    gap: 4,
                    color: t.gold.opacity(0.4)
                )
                .shadow(color: t.symbolGlow.opacity(0.5), radius: 6, x: 0, y: 0)
                Spacer(minLength: 0)
            }
            .frame(width: 80)

            VStack(alignment: .leading, spacing: 6) {
                Text("I Ching Oracle")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(.primary.opacity(0.5))

                Text("The Way generates the One.\nThe One generates the Two.\nThe Two generates the Three.")
                    .font(.system(size: 12, weight: .regular))
                    .foregroundColor(Color.secondary.opacity(0.5))
                    .lineLimit(3)
                    .italic()

                Spacer(minLength: 0)
            }
            .padding(.leading, 14)
            .padding(.trailing, 16)
            .padding(.vertical, 14)
        }
    }
}

// MARK: - Widget Configuration

@main
struct IChingWidget: Widget {
    let kind: String = "IChingWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: IChingProvider()) { entry in
            if #available(iOS 17.0, *) {
                IChingWidgetEntryView(entry: entry)
                    .containerBackground(for: .widget) {
                        Color.clear
                    }
            } else {
                IChingWidgetEntryView(entry: entry)
            }
        }
        .configurationDisplayName("I Ching Oracle")
        .description("Your latest hexagram reading at a glance.")
        .supportedFamilies([
            .systemSmall,
            .systemMedium,
            .accessoryCircular,
            .accessoryRectangular,
            .accessoryInline,
        ])
    }
}
