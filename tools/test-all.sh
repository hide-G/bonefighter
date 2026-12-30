#!/bin/sh
# 全検査(Babylon.js NullEngine)。 使い方: sh tools/test-all.sh
cd "$(dirname "$0")" || exit 1
set -e
node smoke.js | tail -1
node slots.js | tail -1
node projtest.js | tail -1
node rect.js | tail -1
node select.js | tail -1
node weapon-check.js | tail -1
node drunk.js | tail -1
node soak.js | tail -3
