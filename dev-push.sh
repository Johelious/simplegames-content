#!/bin/sh
# Try remote content on the phone before publishing it (phone on USB with debugging on).
#   ./dev-push.sh        copy this folder to the phone; the app uses it instead of the web
#   ./dev-push.sh pairs  same, and open that game straight away (skips the menu)
#   ./dev-push.sh off    go back to the published catalog
# Then close and reopen the app.
set -e
cd "$(dirname "$0")"
ADB="${ADB:-/Applications/Unity/Hub/Editor/6000.6.2f1/PlaybackEngines/AndroidPlayer/SDK/platform-tools/adb}"
DIR=/sdcard/Android/data/com.simplegames.daily/files/dev-content
"$ADB" shell rm -rf "$DIR"
if [ "$1" = "off" ]; then echo "Dev content removed: the app uses the published catalog."; exit 0; fi
"$ADB" shell mkdir -p "$DIR/games" "$DIR/icons"
# file by file: Android 11+ doesn't let adb create folders inside the app's folder itself
"$ADB" push catalog.json "$DIR/" >/dev/null
for f in games/* icons/*; do [ -f "$f" ] && "$ADB" push "$f" "$DIR/$f" >/dev/null; done
if [ -n "$1" ]; then echo "$1" > /tmp/simplegames-open.txt; "$ADB" push /tmp/simplegames-open.txt "$DIR/open.txt" >/dev/null; fi
"$ADB" shell am force-stop com.simplegames.daily
"$ADB" shell monkey -p com.simplegames.daily -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1
echo "Pushed to the phone and restarted the app (dev mode: uses this folder, not the web)."
