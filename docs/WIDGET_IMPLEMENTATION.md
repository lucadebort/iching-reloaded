# Widget Implementation Guide

This document provides complete implementation instructions for I Ching widgets on iOS and Android.

## Overview

The app displays the last casting reading in home screen widgets with three size options:
- **Small (2x2)**: Hexagram visual with changing line dots
- **Medium (4x2)**: Hexagram + number + Chinese name + timestamp
- **Large (4x4)**: Full information including judgment snippet

## Data Sharing Architecture

### React Native Side
- Widget data stored in AsyncStorage at key `@iching:widget_data`
- Updated automatically when a new casting is completed
- Data structure defined in `src/lib/widget-data.ts`

### Native Side
- iOS: Uses UserDefaults with App Group for data sharing
- Android: Uses SharedPreferences for data sharing
- Both platforms read the same JSON format from AsyncStorage

---

## iOS Widget Implementation (WidgetKit)

### Step 1: Create Widget Extension

1. Open Xcode project: `cd ios && open *.xcworkspace`
2. File → New → Target → Widget Extension
3. Name it "IChing Widget"
4. Enable "Include Configuration Intent" (for interactive configuration later)
5. Xcode will create a new folder `IChing Widget/`

### Step 2: Enable App Groups

**App Target:**
1. Select main app target
2. Signing & Capabilities → + Capability → App Groups
3. Add group: `group.com.anonymous.iching-app-native`

**Widget Target:**
1. Select widget target
2. Signing & Capabilities → + Capability → App Groups
3. Add same group: `group.com.anonymous.iching-app-native`

### Step 3: Widget Code

Replace the contents of `IChing Widget/IChing_Widget.swift` with the following:

```swift
import WidgetKit
import SwiftUI

// MARK: - Data Models

struct WidgetReading: Codable {
    let hexagramNumber: Int
    let hexagramName: String
    let hexagramChinese: String
    let lines: [Int] // 6,7,8,9 values
    let changingLines: [Int] // 1-indexed positions
    let timestamp: Double
    let judgment: String
}

struct WidgetData: Codable {
    let lastReading: WidgetReading?
}

// MARK: - Timeline Provider

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry {
        SimpleEntry(date: Date(), reading: nil)
    }

    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> Void) {
        let entry = SimpleEntry(date: Date(), reading: loadWidgetData())
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SimpleEntry>) -> Void) {
        let currentDate = Date()
        let entry = SimpleEntry(date: currentDate, reading: loadWidgetData())

        // Update every 15 minutes to refresh relative timestamp
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 15, to: currentDate)!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))

        completion(timeline)
    }

    private func loadWidgetData() -> WidgetReading? {
        // Read from App Group shared UserDefaults
        let sharedDefaults = UserDefaults(suiteName: "group.com.anonymous.iching-app-native")

        guard let jsonString = sharedDefaults?.string(forKey: "@iching:widget_data"),
              let jsonData = jsonString.data(using: .utf8) else {
            return nil
        }

        do {
            let widgetData = try JSONDecoder().decode(WidgetData.self, from: jsonData)
            return widgetData.lastReading
        } catch {
            print("❌ Failed to decode widget data: \\(error)")
            return nil
        }
    }
}

struct SimpleEntry: TimelineEntry {
    let date: Date
    let reading: WidgetReading?
}

// MARK: - Widget Views

struct IChing_WidgetEntryView: View {
    var entry: Provider.Entry
    @Environment(\\.widgetFamily) var family

    var body: some View {
        switch family {
        case .systemSmall:
            SmallWidgetView(reading: entry.reading)
        case .systemMedium:
            MediumWidgetView(reading: entry.reading)
        case .systemLarge:
            LargeWidgetView(reading: entry.reading)
        @unknown default:
            SmallWidgetView(reading: entry.reading)
        }
    }
}

// MARK: - Small Widget (2x2)

struct SmallWidgetView: View {
    let reading: WidgetReading?

    var body: some View {
        if let reading = reading {
            ZStack {
                Color("WidgetBackground")
                VStack(spacing: 8) {
                    HexagramView(lines: reading.lines, changingLines: reading.changingLines, size: .small)
                }
                .padding()
            }
        } else {
            PlaceholderView(message: "No readings yet")
        }
    }
}

// MARK: - Medium Widget (4x2)

struct MediumWidgetView: View {
    let reading: WidgetReading?

    var body: some View {
        if let reading = reading {
            ZStack {
                Color("WidgetBackground")
                HStack(spacing: 16) {
                    HexagramView(lines: reading.lines, changingLines: reading.changingLines, size: .medium)

                    VStack(alignment: .leading, spacing: 4) {
                        Text("#\\(reading.hexagramNumber)")
                            .font(.caption)
                            .foregroundColor(Color("GoldMuted"))

                        Text(reading.hexagramChinese)
                            .font(.title2)
                            .fontWeight(.semibold)
                            .foregroundColor(Color("GoldPrimary"))

                        Text(formatRelativeTime(timestamp: reading.timestamp))
                            .font(.caption2)
                            .foregroundColor(.gray)
                    }

                    Spacer()
                }
                .padding()
            }
        } else {
            PlaceholderView(message: "Cast your first reading")
        }
    }
}

// MARK: - Large Widget (4x4)

struct LargeWidgetView: View {
    let reading: WidgetReading?

    var body: some View {
        if let reading = reading {
            ZStack {
                Color("WidgetBackground")
                VStack(alignment: .leading, spacing: 12) {
                    HStack(spacing: 16) {
                        HexagramView(lines: reading.lines, changingLines: reading.changingLines, size: .large)

                        VStack(alignment: .leading, spacing: 4) {
                            Text("#\\(reading.hexagramNumber)")
                                .font(.caption)
                                .foregroundColor(Color("GoldMuted"))

                            Text(reading.hexagramName)
                                .font(.headline)
                                .foregroundColor(Color("GoldPrimary"))

                            Text(reading.hexagramChinese)
                                .font(.title3)
                                .foregroundColor(.gray)

                            Text(formatRelativeTime(timestamp: reading.timestamp))
                                .font(.caption2)
                                .foregroundColor(.gray)
                                .padding(.top, 2)
                        }

                        Spacer()
                    }

                    Divider()
                        .background(Color.gray.opacity(0.3))

                    Text(reading.judgment)
                        .font(.caption)
                        .foregroundColor(.white.opacity(0.8))
                        .lineLimit(4)
                        .italic()

                    Spacer()
                }
                .padding()
            }
        } else {
            PlaceholderView(message: "Cast your first reading\\nto see it here")
        }
    }
}

// MARK: - Hexagram Visual Component

enum HexagramSize {
    case small, medium, large

    var lineWidth: CGFloat {
        switch self {
        case .small: return 40
        case .medium: return 50
        case .large: return 60
        }
    }

    var lineHeight: CGFloat {
        switch self {
        case .small: return 3
        case .medium: return 4
        case .large: return 5
        }
    }

    var gap: CGFloat {
        switch self {
        case .small: return 5
        case .medium: return 7
        case .large: return 9
        }
    }
}

struct HexagramView: View {
    let lines: [Int]
    let changingLines: [Int]
    let size: HexagramSize

    var body: some View {
        VStack(spacing: size.gap) {
            ForEach((0..<6).reversed(), id: \\.self) { index in
                let lineValue = lines[index]
                let linePosition = index + 1
                let isYang = lineValue % 2 == 1 // 7 or 9
                let isChanging = changingLines.contains(linePosition)

                HStack(spacing: 0) {
                    if isYang {
                        // Solid yang line
                        RoundedRectangle(cornerRadius: 1)
                            .fill(isChanging ? Color("GoldPrimary") : Color("Gray100"))
                            .frame(width: size.lineWidth, height: size.lineHeight)
                    } else {
                        // Broken yin line
                        HStack(spacing: size.lineWidth * 0.25) {
                            RoundedRectangle(cornerRadius: 1)
                                .fill(isChanging ? Color("GoldPrimary") : Color("Gray100"))
                                .frame(width: (size.lineWidth - size.lineWidth * 0.25) / 2, height: size.lineHeight)

                            RoundedRectangle(cornerRadius: 1)
                                .fill(isChanging ? Color("GoldPrimary") : Color("Gray100"))
                                .frame(width: (size.lineWidth - size.lineWidth * 0.25) / 2, height: size.lineHeight)
                        }
                    }

                    if isChanging {
                        Circle()
                            .fill(Color("GoldPrimary"))
                            .frame(width: 4, height: 4)
                            .padding(.leading, 6)
                    }
                }
            }
        }
    }
}

// MARK: - Placeholder View

struct PlaceholderView: View {
    let message: String

    var body: some View {
        ZStack {
            Color("WidgetBackground")
            VStack {
                Image(systemName: "sparkles")
                    .font(.largeTitle)
                    .foregroundColor(Color("GoldMuted"))
                Text(message)
                    .font(.caption)
                    .foregroundColor(.gray)
                    .multilineTextAlignment(.center)
            }
            .padding()
        }
    }
}

// MARK: - Utilities

func formatRelativeTime(timestamp: Double) -> String {
    let now = Date()
    let date = Date(timeIntervalSince1970: timestamp / 1000)
    let diff = now.timeIntervalSince(date)

    let minutes = Int(diff / 60)
    let hours = Int(diff / 3600)
    let days = Int(diff / 86400)

    if minutes < 60 {
        return "\\(minutes)m ago"
    } else if hours < 24 {
        return "\\(hours)h ago"
    } else if days < 7 {
        return days == 1 ? "1 day ago" : "\\(days) days ago"
    } else {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMM d"
        return formatter.string(from: date)
    }
}

// MARK: - Widget Configuration

@main
struct IChing_Widget: Widget {
    let kind: String = "IChing_Widget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            IChing_WidgetEntryView(entry: entry)
        }
        .configurationDisplayName("I Ching")
        .description("View your latest hexagram reading")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

// MARK: - Preview

struct IChing_Widget_Previews: PreviewProvider {
    static var previews: some View {
        let sampleReading = WidgetReading(
            hexagramNumber: 1,
            hexagramName: "The Creative",
            hexagramChinese: "乾",
            lines: [7, 7, 7, 7, 7, 7],
            changingLines: [1, 4],
            timestamp: Date().timeIntervalSince1970 * 1000,
            judgment: "The Creative works sublime success, furthering through perseverance."
        )

        IChing_WidgetEntryView(entry: SimpleEntry(date: Date(), reading: sampleReading))
            .previewContext(WidgetPreviewContext(family: .systemSmall))

        IChing_WidgetEntryView(entry: SimpleEntry(date: Date(), reading: sampleReading))
            .previewContext(WidgetPreviewContext(family: .systemMedium))

        IChing_WidgetEntryView(entry: SimpleEntry(date: Date(), reading: sampleReading))
            .previewContext(WidgetPreviewContext(family: .systemLarge))
    }
}
```

### Step 4: Add Color Assets

1. In Xcode, open `IChing Widget/Assets.xcassets`
2. Add the following color sets:
   - `WidgetBackground`: #0A0A0A (dark)
   - `GoldPrimary`: #D4AF37
   - `GoldMuted`: #A08A50
   - `Gray100`: #E5E5E5

### Step 5: Enable Widget in Info.plist

The widget should appear automatically after building. To link widget taps to the app:

In `IChing Widget/Info.plist`, verify `NSExtension` → `NSExtensionPointIdentifier` = `com.apple.widgetkit-extension`

### Step 6: Build and Test

1. Select widget scheme in Xcode
2. Build and run on simulator/device
3. Long press home screen → Add Widget → I Ching

---

## Android Widget Implementation

### Step 1: Create Widget Layout Files

Create `android/app/src/main/res/layout/widget_small.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_background"
    android:orientation="vertical"
    android:padding="16dp"
    android:gravity="center">

    <LinearLayout
        android:id="@+id/hexagram_container"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:gravity="center">
        <!-- Hexagram lines will be added programmatically -->
    </LinearLayout>

</LinearLayout>
```

Create `android/app/src/main/res/layout/widget_medium.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_background"
    android:orientation="horizontal"
    android:padding="16dp">

    <LinearLayout
        android:id="@+id/hexagram_container"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:gravity="center">
        <!-- Hexagram lines -->
    </LinearLayout>

    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical"
        android:layout_marginStart="16dp">

        <TextView
            android:id="@+id/hexagram_number"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textSize="12sp"
            android:textColor="#A08A50"
            android:text="#1" />

        <TextView
            android:id="@+id/hexagram_chinese"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textSize="24sp"
            android:textColor="#D4AF37"
            android:textStyle="bold"
            android:layout_marginTop="4dp"
            android:text="乾" />

        <TextView
            android:id="@+id/timestamp"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textSize="10sp"
            android:textColor="#888888"
            android:layout_marginTop="4dp"
            android:text="2h ago" />
    </LinearLayout>

</LinearLayout>
```

### Step 2: Create Widget Provider

Create `android/app/src/main/java/com/anonymous/iching/widget/IChingWidgetProvider.kt`:

```kotlin
package com.anonymous.iching.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.anonymous.iching.MainActivity
import com.anonymous.iching.R
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.*

class IChingWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }

    private fun updateWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        // Load widget data from SharedPreferences
        val widgetData = loadWidgetData(context)

        // Determine layout based on widget size
        val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
        val minWidth = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)

        val views = when {
            minWidth < 200 -> RemoteViews(context.packageName, R.layout.widget_small)
            minWidth < 300 -> RemoteViews(context.packageName, R.layout.widget_medium)
            else -> RemoteViews(context.packageName, R.layout.widget_large)
        }

        if (widgetData != null) {
            populateWidget(context, views, widgetData, minWidth)
        } else {
            showPlaceholder(views)
        }

        // Set up click to open app
        val intent = Intent(context, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            context, 0, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    private fun loadWidgetData(context: Context): WidgetReading? {
        val prefs = context.getSharedPreferences("AsyncStorage", Context.MODE_PRIVATE)
        val jsonString = prefs.getString("@iching:widget_data", null) ?: return null

        return try {
            val json = JSONObject(jsonString)
            val reading = json.optJSONObject("lastReading") ?: return null

            WidgetReading(
                hexagramNumber = reading.getInt("hexagramNumber"),
                hexagramName = reading.getString("hexagramName"),
                hexagramChinese = reading.getString("hexagramChinese"),
                lines = reading.getJSONArray("lines").let { arr ->
                    List(arr.length()) { arr.getInt(it) }
                },
                changingLines = reading.getJSONArray("changingLines").let { arr ->
                    List(arr.length()) { arr.getInt(it) }
                },
                timestamp = reading.getLong("timestamp"),
                judgment = reading.getString("judgment")
            )
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    private fun populateWidget(
        context: Context,
        views: RemoteViews,
        reading: WidgetReading,
        minWidth: Int
    ) {
        // Set hexagram data
        views.setTextViewText(R.id.hexagram_number, "#${reading.hexagramNumber}")
        views.setTextViewText(R.id.hexagram_chinese, reading.hexagramChinese)
        views.setTextViewText(R.id.timestamp, formatRelativeTime(reading.timestamp))

        if (minWidth >= 300) {
            views.setTextViewText(R.id.hexagram_name, reading.hexagramName)
            views.setTextViewText(R.id.judgment, reading.judgment)
        }

        // TODO: Render hexagram lines programmatically
        // This requires creating individual line views
    }

    private fun showPlaceholder(views: RemoteViews) {
        views.setTextViewText(R.id.hexagram_number, "")
        views.setTextViewText(R.id.hexagram_chinese, "☰")
        views.setTextViewText(R.id.timestamp, "No readings yet")
    }

    private fun formatRelativeTime(timestamp: Long): String {
        val now = System.currentTimeMillis()
        val diff = now - timestamp

        val minutes = diff / 60000
        val hours = diff / 3600000
        val days = diff / 86400000

        return when {
            minutes < 60 -> "${minutes}m ago"
            hours < 24 -> "${hours}h ago"
            days < 7 -> if (days == 1L) "1 day ago" else "${days} days ago"
            else -> {
                val formatter = SimpleDateFormat("MMM d", Locale.getDefault())
                formatter.format(Date(timestamp))
            }
        }
    }

    data class WidgetReading(
        val hexagramNumber: Int,
        val hexagramName: String,
        val hexagramChinese: String,
        val lines: List<Int>,
        val changingLines: List<Int>,
        val timestamp: Long,
        val judgment: String
    )
}
```

### Step 3: Register Widget in AndroidManifest.xml

Add inside `<application>` tag in `android/app/src/main/AndroidManifest.xml`:

```xml
<receiver
    android:name=".widget.IChingWidgetProvider"
    android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data
        android:name="android.appwidget.provider"
        android:resource="@xml/widget_info" />
</receiver>
```

### Step 4: Create Widget Info XML

Create `android/app/src/main/res/xml/widget_info.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="110dp"
    android:minHeight="110dp"
    android:targetCellWidth="2"
    android:targetCellHeight="2"
    android:updatePeriodMillis="900000"
    android:initialLayout="@layout/widget_small"
    android:description="@string/widget_description"
    android:previewImage="@drawable/widget_preview"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
```

### Step 5: Build and Test

1. Build the Android app: `npx expo run:android`
2. Long press home screen → Widgets → I Ching
3. Drag widget to home screen

---

## Testing Checklist

### iOS
- [ ] Small widget displays hexagram correctly
- [ ] Medium widget shows number, Chinese name, timestamp
- [ ] Large widget includes judgment text
- [ ] Changing lines show gold dots
- [ ] Tapping widget opens app to reading detail
- [ ] Timestamp updates every 15 minutes
- [ ] Widget updates when new reading is cast

### Android
- [ ] Small widget displays hexagram correctly
- [ ] Medium widget shows all info
- [ ] Large widget includes judgment
- [ ] Tapping widget opens app
- [ ] Widget updates when new reading is cast

---

## Troubleshooting

### iOS
**Widget not updating:**
- Check App Group is properly configured
- Verify both targets use same App Group ID
- Check AsyncStorage key matches exactly

**Colors not showing:**
- Verify color assets added to widget target
- Check color names match exactly in code

### Android
**Widget not appearing:**
- Verify receiver registered in AndroidManifest.xml
- Check widget_info.xml exists in res/xml/

**Data not loading:**
- Verify SharedPreferences key: `@iching:widget_data`
- Check JSON parsing in loadWidgetData()

---

## Future Enhancements

1. **Interactive Configuration**: Allow users to choose which reading to display
2. **Multiple Widgets**: Support different readings in different widgets
3. **Themes**: Light/dark widget themes
4. **Animation**: Subtle transitions when data updates
5. **Apple Watch Complication**: Mini hexagram display on watch face
