#!/usr/bin/env bash
# Priority 0 iOS verification on the Simulator (ad-hoc signed so the Keychain works).
#  1. build-for-testing once
#  2. run the whole XCUITest suite except the seeded wipe test
#  3. verify the backup file that testExportSavedToFilesReportsSuccess saved via "Save to Files"
#  4. seed an undo snapshot (pc-backup-prev) into the app's native Preferences, run testWipeRemovesUndoSnapshot,
#     then check the snapshot is gone from native storage
# Usage: scripts/ios-p0.sh [derivedDataDir] [snapDir]   (default: ios/DerivedData, git-ignored)
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
DD=${1:-$ROOT/ios/DerivedData}
SNAP=${2:-$DD/snap}
UDID=${UDID:-485A8808-C46F-4EB0-8483-C14BB4882399}
BUNDLE=com.weddingplan.app
DEV=~/Library/Developer/CoreSimulator/Devices/$UDID
mkdir -p "$SNAP"
cd "$ROOT/ios/App"
SIGN=(CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=YES)
DEST="platform=iOS Simulator,id=$UDID"
fail=0

xcrun simctl boot "$UDID" 2>/dev/null || true
xcodebuild build-for-testing -project App.xcodeproj -scheme App -destination "$DEST" -derivedDataPath "$DD" "${SIGN[@]}" -quiet || { echo "BUILD FAILED"; exit 1; }

MARK=$(mktemp); sleep 1
echo "== suite (without seeded wipe test)"
TEST_RUNNER_UITEST_SNAP_DIR="$SNAP" xcodebuild test-without-building -project App.xcodeproj -scheme App -destination "$DEST" -derivedDataPath "$DD" \
  -skip-testing:AppUITests/AppUITests/testWipeRemovesUndoSnapshot 2>&1 | grep -E "Test Case .*(passed|failed)|error:|Executed" ; [ "${PIPESTATUS[0]}" = 0 ] || fail=1

echo "== exported file content"
F=$(find "$DEV/data/Containers/Shared/AppGroup" -path "*File Provider Storage*" -name 'plan-cuoi-backup-*.json' -newer "$MARK" 2>/dev/null | head -1)
if [ -z "$F" ]; then echo "EXPORT FILE: NOT FOUND"; fail=1
else
  echo "EXPORT FILE: $F ($(wc -c < "$F") bytes)"
  node -e '
    const fs = require("fs"); const t = fs.readFileSync(process.argv[1], "utf8"); const b = JSON.parse(t)
    const ok = (c, m) => { console.log((c ? "  ok  " : "  FAIL ") + m); if (!c) process.exitCode = 1 }
    ok(b.app === "plan-cuoi", "app id"); ok(b.version === 1, "version 1"); ok(typeof b.exportedAt === "string", "exportedAt")
    ok(b.data && typeof b.data["plancuoi-state-v1"] === "string", "plan state present")
    const s = JSON.parse(b.data["plancuoi-state-v1"]); ok(s && typeof s === "object" && !Array.isArray(s), "plan state is an object")
    ok(!("pc-ai" in b.data), "AI key not exported"); ok(!/TESTKEY|sk-[A-Za-z0-9]/.test(t), "no API key text in file")
  ' "$F" || fail=1
fi

echo "== seeded wipe test"
xcrun simctl terminate "$UDID" "$BUNDLE" 2>/dev/null || true
SNAPSHOT='{"at":"2026-01-01T00:00:00.000Z","data":{"plancuoi-state-v1":"{\"schemaVersion\":2,\"name\":\"Seed Undo\"}"}}'
# Write into the APP CONTAINER's preferences (the app's UserDefaults.standard). Writing to the bare domain
# "$BUNDLE" lands in the simulator-global domain, which the app can read but never delete.
APPPREFS="$(xcrun simctl get_app_container "$UDID" "$BUNDLE" data)/Library/Preferences/$BUNDLE"
xcrun simctl spawn "$UDID" defaults delete "$BUNDLE" CapacitorStorage.pc-backup-prev >/dev/null 2>&1 || true
xcrun simctl spawn "$UDID" defaults write "$APPPREFS" CapacitorStorage.pc-backup-prev -string "$SNAPSHOT"
xcrun simctl spawn "$UDID" defaults read "$APPPREFS" CapacitorStorage.pc-backup-prev >/dev/null && echo "  seeded pc-backup-prev in app container"
TEST_RUNNER_UITEST_SNAP_DIR="$SNAP" xcodebuild test-without-building -project App.xcodeproj -scheme App -destination "$DEST" -derivedDataPath "$DD" \
  -only-testing:AppUITests/AppUITests/testWipeRemovesUndoSnapshot 2>&1 | grep -E "Test Case .*(passed|failed)|error:|Executed" ; [ "${PIPESTATUS[0]}" = 0 ] || fail=1
if xcrun simctl spawn "$UDID" defaults read "$APPPREFS" CapacitorStorage.pc-backup-prev >/dev/null 2>&1; then echo "  FAIL pc-backup-prev still in native storage"; fail=1; else echo "  ok   pc-backup-prev removed from native storage"; fi

rm -f "$MARK"
[ $fail = 0 ] && echo "IOS P0: PASS" || echo "IOS P0: FAIL"
exit $fail
