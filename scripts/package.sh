#!/usr/bin/env bash
# Build an atomic, reproducible archive from an explicit runtime file list.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json, os
manifest = json.loads(Path('manifest.json').read_text())
runtime = ['manifest.json', 'popup.html', 'popup.css', 'popup.js', 'content.js',
           'src/formatter/markdown_text.js', 'src/extractor/chat_extractor.js',
           'src/formatter/markdown_exporter.js', 'src/samples/builtin_sample.js',
           *manifest['icons'].values(), 'assets/wechat-coffee-light.png']
out = Path('dist') / ('chatvault-extension-v' + manifest['version'] + '.zip')
out.parent.mkdir(exist_ok=True)
with TemporaryDirectory(dir=out.parent) as tmp:
    target = Path(tmp) / out.name
    with ZipFile(target, 'w') as z:
        for name in runtime:
            info = ZipInfo(name, (2020, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, Path(name).read_bytes(), compress_type=ZIP_DEFLATED)
    os.replace(target, out)
print(out)
PY
