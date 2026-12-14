#!/usr/bin/env sh
set -eu

npm run typecheck
npm run format:check
npm run validate:fixtures
npm run build
npm run manifest:validate
echo "ShipSignal Stage 0 smoke verification passed."
