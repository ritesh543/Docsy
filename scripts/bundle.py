#!/usr/bin/env python3
"""Package the Docsy workspace and all document engines in one offline HTML file."""
import argparse
import base64
import os
import re
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
WEB = PROJECT / "web"


def sample_pdf() -> bytes:
    streams = [
        """0.14 0.31 0.86 rg 56 734 46 46 re f
1 1 1 rg BT /F1 21 Tf 68 750 Td (D) Tj ET
0.09 0.13 0.22 rg BT /F1 32 Tf 56 680 Td (Getting started with Docsy) Tj ET
0.26 0.33 0.44 rg BT /F1 15 Tf 56 642 Td (Everything documents. One place.) Tj ET
0.93 0.96 1 rg 56 401 483 194 re f
0.09 0.13 0.22 rg BT /F1 17 Tf 76 560 Td (Your on-device workspace) Tj ET
BT /F1 13 Tf 76 524 Td (1. Import a PDF from your device.) Tj ET
BT /F1 13 Tf 76 495 Td (2. Reorder pages or merge with another document.) Tj ET
BT /F1 13 Tf 76 466 Td (3. Save your result to the workspace or export a copy.) Tj ET
0.35 0.41 0.52 rg BT /F1 11 Tf 56 55 Td (Docsy / A product by XASRI) Tj ET""",
        """0.09 0.13 0.22 rg BT /F1 29 Tf 56 728 Td (Try document tools) Tj ET
BT /F1 15 Tf 56 673 Td (Scan a page and make its text searchable.) Tj ET
BT /F1 15 Tf 56 634 Td (Resize an image for an application form.) Tj ET
BT /F1 15 Tf 56 595 Td (Compress a PDF to make it easier to share.) Tj ET
BT /F1 15 Tf 56 556 Td (Search for a passage using its words.) Tj ET
0.35 0.41 0.52 rg BT /F1 11 Tf 56 55 Td (Docsy / A product by XASRI) Tj ET""",
    ]
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Count 2 /Kids [3 0 R 6 0 R] >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
        None,
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 7 0 R >>",
        None,
    ]
    for object_index, stream in zip((3, 6), streams):
        data = stream.encode("ascii")
        objects[object_index] = f"<< /Length {len(data)} >>\nstream\n".encode() + data + b"\nendstream"
    contents = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for number, data in enumerate(objects, start=1):
        offsets.append(len(contents))
        contents.extend(f"{number} 0 obj\n".encode() + data + b"\nendobj\n")
    xref = len(contents)
    contents.extend(f"xref\n0 {len(offsets)}\n0000000000 65535 f \n".encode())
    contents.extend("".join(f"{offset:010d} 00000 n \n" for offset in offsets[1:]).encode())
    contents.extend(f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode())
    return bytes(contents)


def script(source: str) -> str:
    return re.sub(r"</script", r"<\\/script", source, flags=re.IGNORECASE)


def encoded_asset(name: str, data: bytes) -> str:
    return f'<script id="asset-{name}" type="application/octet-stream">{base64.b64encode(data).decode()}</script>'


def bundle(modules: Path, output: Path) -> None:
    script_names = ("pdf-lib/dist/pdf-lib.min.js", "jszip/dist/jszip.min.js", "tesseract.js/dist/tesseract.min.js")
    inline = ["<script>\n" + script((modules / name).read_text()) + "\n</script>" for name in script_names]
    sources = {
        "pdfjs": modules / "pdfjs-dist/legacy/build/pdf.min.mjs",
        "pdfworker": modules / "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        "ocrworker": modules / "tesseract.js/dist/worker.min.js",
        "ocrcore": modules / "tesseract.js-core/tesseract-core-lstm.js",
        "ocrwasm": modules / "tesseract.js-core/tesseract-core-lstm.wasm",
        "ocrmodel": WEB / "models/eng.traineddata.gz",
    }
    inline.extend(encoded_asset(name, path.read_bytes()) for name, path in sources.items())
    inline.append(encoded_asset("sample", sample_pdf()))
    licenses = "\n\n".join(path.name + "\n" + path.read_text() for path in sorted((PROJECT / "licenses").iterdir()) if path.is_file())
    inline.append(encoded_asset("notices", licenses.encode()))
    substitutions = {
        "/* DOCSY_STYLES */": (WEB / "styles.css").read_text(),
        "<!-- DOCSY_ASSETS -->": "\n".join(inline),
        "/* DOCSY_ENGINE */": script((WEB / "engine.js").read_text()),
        "/* DOCSY_TOOLS */": script((WEB / "tools.js").read_text()),
        "/* DOCSY_APP */": script((WEB / "workspace.js").read_text() + "\n" + (WEB / "app.js").read_text()),
    }
    contents = (WEB / "index.html").read_text()
    for marker, value in substitutions.items():
        if contents.count(marker) != 1:
            raise ValueError(f"Bundle template is missing {marker}")
        contents = contents.replace(marker, value)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(contents)
    print(f"{output.name} · {output.stat().st_size:,} bytes")


def main() -> None:
    default_modules = PROJECT / "node_modules"
    if not default_modules.is_dir() and os.environ.get("CODEX_PRIMARY_RUNTIME_NODE_MODULES"):
        default_modules = Path(os.environ["CODEX_PRIMARY_RUNTIME_NODE_MODULES"])
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--modules", type=Path, default=default_modules)
    parser.add_argument("--output", type=Path, default=PROJECT / "web-build/Docsy.html")
    args = parser.parse_args()
    try:
        bundle(args.modules, args.output)
    except FileNotFoundError as error:
        parser.exit(1, f"{error}. Run npm install from the project first.\n")


if __name__ == "__main__":
    main()
