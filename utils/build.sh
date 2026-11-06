#!/usr/bin/env bash
SCRIPT_ROOT=$(cd $(dirname $0); pwd)
cd $SCRIPT_ROOT/..

npx tsc --build packages/partials/* packages/bundle packages/examples
BUILD_STATUS=$?
if [ "$BUILD_STATUS" -ne 0 ]; then
  exit "$BUILD_STATUS"
fi

node packages/type-specs/test-kits/Check.mjs
