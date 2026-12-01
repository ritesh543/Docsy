import assert from "node:assert/strict";
import { Blob, File, resolveObjectURL } from "node:buffer";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { Worker as Thread } from "node:worker_threads";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const modules = process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES || resolve(root, "node_modules");
const require = createRequire(import.meta.url);
const canvas = require(resolve(modules, "@napi-rs/canvas"));
const PDFLib = require(resolve(modules, "pdf-lib"));
const JSZip = require(resolve(modules, "jszip"));
const { PDFDocument } = PDFLib;
Object.assign(globalThis, { DOMMatrix: canvas.DOMMatrix, ImageData: canvas.ImageData, Path2D: canvas.Path2D });
const pdfjs = await import(pathToFileURL(resolve(modules, "pdfjs-dist/legacy/build/pdf.mjs")));
const html = readFileSync(resolve(root, "web-build/Docsy.html"), "utf8");

class BrowserWorker {
  constructor(url) {
    const script = resolveObjectURL(url);
    if (!script) throw new Error("Worker must use an embedded blob.");
    this.load = script.text().then(source => {
      this.thread = new Thread(`
        const { parentPort, workerData } = require("node:worker_threads");
        const { runInNewContext } = require("node:vm");
        const global = {
          console, Blob, Response, Request, URL, TextDecoder, TextEncoder, setTimeout, clearTimeout, atob, btoa, performance,
          location: { href: "blob:http://localhost/ocr" },
          importScripts() { throw new Error("Worker attempted to fetch a script."); },
          WorkerGlobalScope: class {},
          postMessage(data) { parentPort.postMessage(data); },
          addEventListener(type, callback) { if (type === "message") parentPort.on("message", data => callback({ data })); }
        };
        global.self = global;
        runInNewContext(workerData, global);
        parentPort.on("message", data => global.onmessage?.({ data }));
      `, { eval: true, workerData: source });
      this.thread.on("message", data => this.onmessage?.({ data }));
      this.thread.on("error", error => this.onerror?.(error));
    });
  }
  postMessage(data) { return this.load.then(() => this.thread.postMessage(data)); }
  terminate() { return this.load.then(() => this.thread.terminate()); }
}

const sandbox = {
  console, Blob, File, URL, URLSearchParams, TextDecoder, TextEncoder, AbortController, DOMException,
  DecompressionStream, Response, Request, Headers, setTimeout, clearTimeout, setImmediate, clearImmediate, atob, btoa,
  Uint8Array, Uint32Array, ArrayBuffer, DataView,
  Worker: BrowserWorker,
  document: {
    currentScript: null,
    createElement: name => {
      assert.equal(name, "canvas");
      return canvas.createCanvas(1, 1);
    },
    getElementById: id => {
      const match = new RegExp('id="' + id + '" type="application/octet-stream">([^<]+)</script>').exec(html);
      return match ? { textContent: match[1] } : null;
    }
  },
  location: { href: "http://localhost/Docsy.html" },
  pdfModuleForTest: pdfjs,
  createImageBitmap: async blob => canvas.loadImage(Buffer.from(await blob.arrayBuffer())),
  fetch() { throw new Error("Offline tool attempted an unplanned network request."); }
};
sandbox.self = sandbox;
sandbox.window = sandbox;
const context = vm.createContext(sandbox);
const vendors = [...html.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].slice(0, 3);
for (const vendor of vendors) vm.runInContext(vendor[1], context);
const source = readFileSync(resolve(root, "web/engine.js"), "utf8");
vm.runInContext(source.replace("let pdfModule;", "let pdfModule = Promise.resolve(pdfModuleForTest);") + "\nthis.Engine = Engine;", context);
const E = sandbox.Engine;
const ctx = () => ({ signal: new AbortController().signal, progress() {} });
const asFile = (bytes, name, type) => new File([bytes], name, { type });
const sample = () => asFile(E.resourceBytes("sample"), "sample.pdf", "application/pdf");
const pdfResult = async output => PDFDocument.load(await output.blob.arrayBuffer(), { updateMetadata: false });

function labeledPng(text, width = 840, height = 170) {
  const image = canvas.createCanvas(width, height);
  const draw = image.getContext("2d");
  draw.fillStyle = "#ffffff";
  draw.fillRect(0, 0, image.width, image.height);
  draw.fillStyle = "#111111";
  draw.font = "bold 47px DejaVu Sans";
  draw.fillText(text, 32, 106);
  return asFile(image.toBuffer("image/png"), "photo.png", "image/png");
}

test("PDF reader renders embedded sample and extracts text on both pages", async () => {
  const reader = await E.openPdf(sample());
  assert.equal(reader.numPages, 2);
  assert.match(await E.pageText(reader, 0), /Everything documents/);
  assert.match(await E.pageText(reader, 1), /Resize an image/);
  const preview = await E.renderPage(reader, 1, 600);
  assert.equal(Math.max(preview.canvas.width, preview.canvas.height), 600);
  await reader.destroy();
});

test("merge and reorder preserve selectable content and allow duplicates", async () => {
  const merged = await E.mergePdf([sample(), sample()], { name: "Merged" }, ctx());
  assert.equal(merged.name, "Merged.pdf");
  assert.equal((await pdfResult(merged)).getPageCount(), 4);
  const reordered = await E.organizePdf(sample(), { mode: "order", pages: "2,1,2" }, ctx());
  const file = asFile(reordered.blob, reordered.name, reordered.blob.type);
  const passages = await E.extractText(file, ctx());
  assert.match(passages[0].text, /Resize an image/);
  assert.match(passages[1].text, /Everything documents/);
  assert.match(passages[2].text, /Resize an image/);
  const rotated = await E.organizePdf(sample(), { mode: "rotate", rotation: 90, pages: "2" }, ctx());
  assert.equal((await pdfResult(rotated)).getPage(1).getRotation().angle, 90);
});

test("images to PDF creates landscape A4 and visible page numbers", async () => {
  const converted = await E.imagesToPdf([labeledPng("FIRST PAGE"), labeledPng("SECOND PAGE")],
    { paper: "a4", orientation: "landscape", numbers: true }, ctx());
  const pdf = await pdfResult(converted);
  assert.equal(pdf.getPageCount(), 2);
  assert.ok(pdf.getPage(0).getWidth() > pdf.getPage(0).getHeight());
  const passages = await E.extractText(asFile(converted.blob, converted.name, converted.blob.type), ctx());
  assert.equal(passages[1].text.trim(), "2");
});

test("image resizing and size targeting produce real output dimensions", async () => {
  const input = labeledPng("DOCSY");
  const result = await E.imageBatch([input],
    { format: "jpg", width: 350, height: 450, exact: true, target: 10, fixedSize: true }, ctx());
  const actual = await canvas.loadImage(Buffer.from(await result.blob.arrayBuffer()));
  assert.equal(actual.width, 350);
  assert.equal(actual.height, 450);
  assert.equal(result.blob.type, "image/jpeg");
  assert.match(result.notice, /Target reached|Target was not reached/);
});

test("PDF redaction discards the original text and burns black pixels into output", async () => {
  const redacted = await E.redactPdf(sample(), { pages: "1", x: 5, y: 10, widthPct: 90, heightPct: 35 }, ctx());
  const reader = await E.openPdf(redacted.blob);
  assert.equal(reader.numPages, 2);
  assert.equal(await E.pageText(reader, 0), "");
  const image = (await E.renderPage(reader, 0, 500)).canvas;
  const pixels = image.getContext("2d").getImageData(Math.round(image.width * .5), Math.round(image.height * .22), 1, 1).data;
  assert.ok(pixels[0] < 10 && pixels[1] < 10 && pixels[2] < 10);
  await reader.destroy();
});

test("lossless compression preserves pages and never grows this output", async () => {
  const file = sample();
  const result = await E.compressPdf(file, { mode: "lossless" }, ctx());
  assert.ok(result.blob.size <= file.size);
  assert.equal((await pdfResult(result)).getPageCount(), 2);
});

test("ZIP export is readable, validates CRC and rejects traversal paths", async () => {
  const archive = await E.zipFiles([asFile("abc", "note.txt", "text/plain"), sample()], {}, ctx());
  const result = await E.unzipFiles(archive.blob, ctx());
  assert.equal(result.items.length, 2);
  assert.equal(await result.items[0].blob.text(), "abc");

  const wrongCrc = new Uint8Array(await archive.blob.arrayBuffer());
  const view = new DataView(wrongCrc.buffer);
  const start = view.getUint32(wrongCrc.length - 6, true);
  view.setUint32(start + 16, 0, true);
  await assert.rejects(E.unzipFiles(new Blob([wrongCrc]), ctx()), /integrity/);

  const crafted = new JSZip();
  crafted.file("../unsafe.txt", "note");
  const body = await crafted.generateAsync({ type: "blob" });
  await assert.rejects(E.unzipFiles(body, ctx()), /unsafe entry/);
});

test("an invalid page list and a pre-cancelled task fail with clear errors", async () => {
  assert.throws(() => E.pageIndices("3", 2), /1 to 2/);
  await assert.rejects(E.openPdf(new Blob(["broken PDF"])), /PDF|pdf/);
  const control = new AbortController();
  control.abort();
  await assert.rejects(E.openPdf(sample(), null, control.signal), error => error.name === "AbortError");
});

test("offline OCR uses the shipped wasm and model and returns real searchable page text", { timeout: 25000 }, async () => {
  const signed = labeledPng("DOCSY CONFIDENTIAL");
  const result = await E.recognize(signed, { language: "eng" }, ctx());
  assert.match(result.text, /DOCSY CONFIDENTIAL/i);
  assert.match(result.notice, /OCR confidence/);
  const scanned = await E.imagesToPdf([signed], { searchable: true }, ctx());
  const passages = await E.extractText(asFile(scanned.blob, scanned.name, scanned.blob.type), ctx());
  assert.match(passages[0].text, /DOCSY CONFIDENTIAL/i);
});

test("PDF comparison identifies changed pages and renders comparison previews", async () => {
  const revision = await E.decoratePdf(sample(), { mode: "text", content: "Revised", pages: "2" }, ctx());
  const comparison = await E.comparePdf([sample(), asFile(revision.blob, "revision.pdf", "application/pdf")], {}, ctx());
  assert.match(comparison.text, /Page 1: 0\.00% visually changed/);
  const percentage = /Page 2: ([\d.]+)% visually changed/.exec(comparison.text);
  assert.ok(percentage && Number(percentage[1]) > 0, comparison.text);
  assert.equal(comparison.previews.page, 2);
  assert.equal(comparison.previews.images.length, 2);
});

test("oversized PNG dimensions are rejected before image decoding", async () => {
  const header = new Uint8Array(32);
  const view = new DataView(header.buffer);
  view.setUint32(0, 0x89504e47);
  view.setUint32(12, 0x49484452);
  view.setUint32(16, 100000);
  view.setUint32(20, 100000);
  await assert.rejects(E.readImage(asFile(header, "big.png", "image/png")), /too large/);
});
