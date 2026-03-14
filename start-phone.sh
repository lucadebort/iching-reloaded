#!/bin/bash
# Quick start script for testing on iPhone

echo "🧹 Cleaning up old processes..."
lsof -ti:8081 | xargs kill -9 2>/dev/null || true
sleep 1

echo "📱 Starting Expo with tunnel mode (works on any network)..."
echo ""
echo "📋 Steps:"
echo "  1. Open Expo Go app on your iPhone"
echo "  2. Scan the QR code that appears below"
echo "  3. Wait for the app to load"
echo ""

npx expo start --tunnel --clear
