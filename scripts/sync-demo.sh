#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
cat src/formatter/markdown_text.js src/extractor/chat_extractor.js src/formatter/markdown_exporter.js > docs/assets/demo-runtime.js
