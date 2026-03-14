#!/bin/bash
# Diagnostic script to identify build issues

echo "🔍 I Ching App - Build Diagnostics"
echo "=================================="
echo ""

# 1. Check Node/npm versions
echo "📦 Environment Check:"
echo "  Node: $(node --version)"
echo "  npm: $(npm --version)"
echo "  Expo: $(npx expo --version)"
echo ""

# 2. Check for port conflicts
echo "🔌 Port Status:"
if lsof -ti:8081 >/dev/null 2>&1; then
    echo "  ⚠️  Port 8081 is IN USE by PID: $(lsof -ti:8081)"
    lsof -i:8081 | grep LISTEN
else
    echo "  ✅ Port 8081 is free"
fi

if lsof -ti:8082 >/dev/null 2>&1; then
    echo "  ⚠️  Port 8082 is IN USE by PID: $(lsof -ti:8082)"
    lsof -i:8082 | grep LISTEN
else
    echo "  ✅ Port 8082 is free"
fi
echo ""

# 3. Check for running Metro/Expo processes
echo "🏃 Running Processes:"
METRO_COUNT=$(ps aux | grep -c "[m]etro")
EXPO_COUNT=$(ps aux | grep -c "[e]xpo start")
if [ $METRO_COUNT -gt 0 ] || [ $EXPO_COUNT -gt 0 ]; then
    echo "  ⚠️  Found $METRO_COUNT metro, $EXPO_COUNT expo processes"
    ps aux | grep -E "[m]etro|[e]xpo start" | awk '{print "    PID " $2 ": " $11 " " $12 " " $13}'
else
    echo "  ✅ No stale processes"
fi
echo ""

# 4. Check cache directories
echo "💾 Cache Status:"
if [ -d "node_modules/.cache" ]; then
    CACHE_SIZE=$(du -sh node_modules/.cache 2>/dev/null | cut -f1)
    echo "  Metro cache: $CACHE_SIZE"
else
    echo "  Metro cache: none"
fi

if [ -d ".expo" ]; then
    EXPO_CACHE_SIZE=$(du -sh .expo 2>/dev/null | cut -f1)
    echo "  Expo cache: $EXPO_CACHE_SIZE"
else
    echo "  Expo cache: none"
fi
echo ""

# 5. Check for TypeScript errors
echo "📝 Quick TypeScript Check:"
echo "  (Checking just the new files...)"
npx tsc --noEmit src/components/learning/ElementalBackground.tsx 2>&1 | head -5 || echo "  ✅ ElementalBackground OK"
npx tsc --noEmit src/design/sounds.ts 2>&1 | head -5 || echo "  ✅ sounds.ts OK"
npx tsc --noEmit src/features/learning/LearnScreen.tsx 2>&1 | head -5 || echo "  ✅ LearnScreen OK"
echo ""

# 6. Check network
echo "🌐 Network Check:"
if ping -c 1 8.8.8.8 >/dev/null 2>&1; then
    echo "  ✅ Internet connected"
else
    echo "  ⚠️  No internet (tunnel mode won't work)"
fi
echo ""

# 7. Recommendations
echo "🔧 Recommended Actions:"
echo ""

if lsof -ti:8081 >/dev/null 2>&1 || lsof -ti:8082 >/dev/null 2>&1; then
    echo "  1️⃣  KILL STUCK PROCESSES:"
    echo "     lsof -ti:8081 | xargs kill -9 2>/dev/null"
    echo "     lsof -ti:8082 | xargs kill -9 2>/dev/null"
    echo ""
fi

if [ -d "node_modules/.cache" ]; then
    echo "  2️⃣  CLEAR METRO CACHE:"
    echo "     rm -rf node_modules/.cache"
    echo "     rm -rf .expo"
    echo ""
fi

echo "  3️⃣  START FRESH:"
echo "     npx expo start --clear"
echo ""
echo "  4️⃣  IF STILL STUCK, try:"
echo "     watchman watch-del-all 2>/dev/null || echo 'watchman not installed'"
echo "     npm start -- --reset-cache"
echo ""

echo "=================================="
echo "💡 After fixing issues, run:"
echo "   npx expo start --clear"
echo "   Then press 'i' for iOS simulator"
echo "=================================="
