"use strict";

const Engine = (() => {
  const { PDFDocument, StandardFonts, rgb, degrees, ParseSpeeds } = PDFLib;
  const KB = 1024;
  const MB = KB * KB;
  const MAX_PAGES = 300;
  const MAX_RASTER_PAGES = 60;
  const MODEL_URL = "https://model.invalid/docsy/";
  const mime = Object.freeze({
    pdf: "application/pdf", jpg: "image/jpeg", png: "image/png", webp: "image/webp",
    txt: "text/plain", zip: "application/zip"
  });
  const paper = Object.freeze({ a3: [841.89, 1190.55], a4: [595.28, 841.89], a5: [419.53, 595.28], letter: [612, 792] });
  const textDecoder = new TextDecoder();
  let pdfModule;

  function asset(id) {
    const node = document.getElementById("asset-" + id);
    if (!node) throw new Error("This Docsy build is missing the " + id + " resource.");
    return node.textContent.trim();
  }

  function decode64(data) {
    const decoded = atob(data);
    const bytes = new Uint8Array(decoded.length);
    for (let index = 0; index < bytes.length; index += 1) bytes[index] = decoded.charCodeAt(index);
    return bytes;
  }

  function resourceText(id) { return textDecoder.decode(decode64(asset(id))); }

  function blobFrom(value, type) {
    return new Blob([value], { type });
  }

  function objectUrl(value, type) { return URL.createObjectURL(blobFrom(value, type)); }

  async function pdfjs() {
    if (!pdfModule) {
      const main = objectUrl(resourceText("pdfjs"), "text/javascript");
      pdfModule = import(main).then(module => {
        module.GlobalWorkerOptions.workerSrc = objectUrl(resourceText("pdfworker"), "text/javascript");
        return module;
      }).finally(() => URL.revokeObjectURL(main));
    }
    return pdfModule;
  }

  function failIfCancelled(signal) {
    if (signal?.aborted) throw new DOMException("Action cancelled.", "AbortError");
  }

  function yieldToUi(signal) {
    return new Promise(resolve => setTimeout(resolve, 0)).then(() => failIfCancelled(signal));
  }

  function bounded(value, fallback, lower, upper) {
    const number = Number(value === "" || value === undefined ? fallback : value);
    if (!Number.isFinite(number) || number < lower || number > upper) {
      throw new Error("Enter a value between " + lower + " and " + upper + ".");
    }
    return number;
  }

  function checkFile(file) {
    if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
      throw new Error("Choose a nonempty file.");
    }
    if (file.size > 100 * MB) throw new Error("This build supports individual files up to 100 MB.");
  }

  function assertPages(total, cap = MAX_PAGES) {
    if (total < 1 || total > cap) throw new Error("Choose a PDF with 1 to " + cap + " pages for this operation.");
  }

  function fileKind(doc) {
    const name = (doc.name || "").toLowerCase();
    if (doc.type === mime.pdf || name.endsWith(".pdf")) return "pdf";
    if (doc.type?.startsWith("image/") || /\.(jpe?g|png|webp|bmp|gif|avif|heic|heif|tiff?)$/.test(name)) return "image";
    if (doc.type === mime.zip || name.endsWith(".zip")) return "zip";
    if (doc.type?.startsWith("text/") || /\.(txt|md|csv)$/.test(name)) return "text";
    return "file";
  }

  function basename(name) { return name.replace(/\.[^.]+$/, "") || "Document"; }

  function outputName(value, fallback, ext) {
    const name = (value || fallback).replace(/[\x00-\x1f\\/:*?"<>|]/g, "_").trim().slice(0, 125) || "Docsy";
    return name.toLowerCase().endsWith("." + ext) ? name : name + "." + ext;
  }

  function inputLabel(blob) {
    if (blob.size >= MB) return (blob.size / MB).toFixed(blob.size >= 10 * MB ? 1 : 2) + " MB";
    if (blob.size >= 1024) return (blob.size / 1024).toFixed(1) + " KB";
    return blob.size + " B";
  }

  function buildOutput(value, ext, name, fallback, extra = {}) {
    const blob = value instanceof Blob ? value : blobFrom(value, mime[ext]);
    return { blob, ext, name: outputName(name, fallback, ext), ...extra };
  }

  function pageIndices(value, total, duplicates = false) {
    assertPages(total);
    const input = String(value || "").trim();
    if (!input || input.toLowerCase() === "all") return Array.from({ length: total }, (_, index) => index);
    if (input.length > 3000) throw new Error("Enter a shorter page list.");
    const pages = [];
    for (const piece of input.split(",")) {
      const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(piece);
      if (!match) throw new Error("Use page numbers or ranges such as 1, 3-5.");
      const from = Number(match[1]);
      const to = Number(match[2] || match[1]);
      if (from < 1 || to < 1 || from > total || to > total) {
        throw new Error("Choose page numbers from 1 to " + total + ".");
      }
      const direction = Math.sign(to - from) || 1;
      for (let current = from; ; current += direction) {
        if (duplicates || !pages.includes(current - 1)) pages.push(current - 1);
        if (pages.length > MAX_PAGES) throw new Error("Choose no more than " + MAX_PAGES + " output pages.");
        if (current === to) break;
      }
    }
    return pages;
  }

  function color(hex) {
    if (!/^#[a-fA-F0-9]{6}$/.test(hex || "")) throw new Error("Choose a valid color.");
    const value = Number.parseInt(hex.slice(1), 16);
    return rgb((value >> 16) / 255, (value >> 8 & 255) / 255, (value & 255) / 255);
  }

  function newCanvas(width, height) {
    const node = document.createElement("canvas");
    node.width = Math.max(1, Math.floor(width));
    node.height = Math.max(1, Math.floor(height));
    return node;
  }

  function encodeImage(canvas, format = "jpg", quality = .86) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (!blob || blob.type !== mime[format]) {
          reject(new Error("This device cannot encode " + format.toUpperCase() + ". Choose PNG or JPG."));
        } else resolve(blob);
      }, mime[format], quality);
    });
  }

  async function checkImageHeader(file) {
    const bytes = new Uint8Array(await file.slice(0, 256 * KB).arrayBuffer());
    const view = new DataView(bytes.buffer);
    let width, height;
    if (bytes.length >= 24 && view.getUint32(0) === 0x89504e47 && view.getUint32(12) === 0x49484452) {
      width = view.getUint32(16);
      height = view.getUint32(20);
    } else if (bytes.length >= 26 && bytes[0] === 0x42 && bytes[1] === 0x4d && view.getUint32(14, true) >= 40) {
      width = Math.abs(view.getInt32(18, true));
      height = Math.abs(view.getInt32(22, true));
    } else if (bytes.length >= 12 && bytes[0] === 0xff && bytes[1] === 0xd8) {
      let at = 2;
      while (at + 9 < bytes.length && bytes[at++] === 0xff) {
        while (bytes[at] === 0xff) at += 1;
        const marker = bytes[at++];
        if (marker === 0xda || marker === 0xd9 || at + 7 > bytes.length) break;
        const length = view.getUint16(at);
        if (length < 2) break;
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && length >= 7) {
          height = view.getUint16(at + 3);
          width = view.getUint16(at + 5);
          break;
        }
        at += length;
      }
    }
    if (width !== undefined && (!width || !height || width * height > 60_000_000)) {
      throw new Error("This image is too large or has an invalid size.");
    }
  }

  async function readImage(file, maxSide = 4096) {
    checkFile(file);
    await checkImageHeader(file);
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      const url = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        bitmap = image;
      } catch {
        throw new Error("This device could not decode the image. Try JPG, PNG or WebP.");
      } finally { URL.revokeObjectURL(url); }
    }
    const width = bitmap.width || bitmap.naturalWidth;
    const height = bitmap.height || bitmap.naturalHeight;
    if (!width || !height || width * height > 60_000_000) {
      bitmap.close?.();
      throw new Error("This image is too large to process on this device.");
    }
    const scale = Math.min(1, maxSide / Math.max(width, height), Math.sqrt(16_000_000 / (width * height)));
    const canvas = newCanvas(width * scale, height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    return canvas;
  }

  function scaleCanvas(canvas, width, height, smooth = true, white = false) {
    const result = newCanvas(width, height);
    const context = result.getContext("2d");
    if (white) {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, result.width, result.height);
    }
    context.imageSmoothingEnabled = smooth;
    context.imageSmoothingQuality = "high";
    context.drawImage(canvas, 0, 0, result.width, result.height);
    return result;
  }

  function geometry(width, height, x, y, availableWidth, availableHeight, cover) {
    const factor = cover ? Math.max(availableWidth / width, availableHeight / height)
      : Math.min(availableWidth / width, availableHeight / height);
    return {
      x: x + (availableWidth - width * factor) / 2, y: y + (availableHeight - height * factor) / 2,
      width: width * factor, height: height * factor
    };
  }

  function area(options, width, height) {
    const x = bounded(options.x, 0, 0, 99) * width / 100;
    const y = bounded(options.y, 0, 0, 99) * height / 100;
    const w = bounded(options.widthPct, 50, 1, 100) * width / 100;
    const h = bounded(options.heightPct, 50, 1, 100) * height / 100;
    if (x + w > width + .01 || y + h > height + .01) throw new Error("Keep the area inside the page or image.");
    return { x, y, w, h };
  }

  async function openPdf(file, password, signal) {
    checkFile(file);
    failIfCancelled(signal);
    const module = await pdfjs();
    const task = module.getDocument({
      data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false,
      enableXfa: false, useSystemFonts: true, stopAtErrors: true,
      maxImageSize: 32_000_000, disableAutoFetch: true
    });
    const abort = () => { void task.destroy().catch(() => {}); };
    signal?.addEventListener("abort", abort, { once: true });
    let passwordCancelled = false;
    task.onPassword = (unlock, reason) => {
      if (!password) { abort(); return; }
      Promise.resolve(password(reason)).then(value => {
        if (!value || signal?.aborted) { passwordCancelled = true; abort(); }
        else unlock(value);
      }).catch(abort);
    };
    try {
      const pdf = await task.promise;
      failIfCancelled(signal);
      return pdf;
    } catch (error) {
      abort();
      failIfCancelled(signal);
      if (passwordCancelled) throw new Error("PDF remains locked.");
      if (!password && /password|abort|destroy/i.test(error.message || "")) throw new Error("This PDF is locked. Open it in the reader to enter a password.");
      throw error;
    } finally { signal?.removeEventListener("abort", abort); }
  }

  async function editablePdf(file) {
    checkFile(file);
    try {
      const document = await PDFDocument.load(await file.arrayBuffer(), {
        parseSpeed: ParseSpeeds.Slow, throwOnInvalidObject: true, updateMetadata: false
      });
      assertPages(document.getPageCount());
      return document;
    } catch (error) {
      if (/encrypted/i.test(error.message)) throw new Error("This PDF is locked. Unlock a copy before editing.");
      throw error;
    }
  }

  async function renderPage(pdf, index, maxSide = 1400, signal, rotation) {
    failIfCancelled(signal);
    const page = await pdf.getPage(index + 1);
    const base = page.getViewport({ scale: 1, rotation });
    const scale = Math.min(maxSide / Math.max(base.width, base.height), 4);
    const viewport = page.getViewport({ scale, rotation });
    const canvas = newCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
    const task = page.render({ canvasContext: canvas.getContext("2d", { alpha: false }), viewport });
    const cancel = () => task.cancel();
    signal?.addEventListener("abort", cancel, { once: true });
    try {
      await task.promise;
      failIfCancelled(signal);
      return { canvas, width: base.width, height: base.height };
    } catch (error) {
      failIfCancelled(signal);
      throw error;
    } finally { signal?.removeEventListener("abort", cancel); }
  }

  async function pageText(pdf, index) {
    const page = await pdf.getPage(index + 1);
    const text = await page.getTextContent();
    return text.items.map(item => item.str === undefined ? "" : item.str + (item.hasEOL ? "\n" : " "))
      .join("").replace(/ +\n/g, "\n").trim();
  }

  async function extractText(file, context, length = MAX_PAGES) {
    const pdf = await openPdf(file, context.password, context.signal);
    try {
      assertPages(pdf.numPages);
      const pages = [];
      for (let index = 0; index < Math.min(pdf.numPages, length); index += 1) {
        await yieldToUi(context.signal);
        const text = await pageText(pdf, index);
        pages.push({ page: index + 1, text });
        context.progress?.((index + 1) / Math.min(pdf.numPages, length), "Extracting page " + (index + 1));
      }
      return pages;
    } finally { await pdf.destroy(); }
  }

  async function ocrSession(language, model, context) {
    const selected = language === "hin" ? "hin" : "eng";
    const modelData = selected === "eng" ? asset("ocrmodel") : model && await blobBase64(model);
    if (!modelData) throw new Error("Choose an uncompressed Hindi hin.traineddata file first.");
    const zipped = selected === "eng";
    const workerSource = [
      resourceText("ocrcore"),
      "const docsyOcrCore = TesseractCore; self.TesseractCore = options => docsyOcrCore({ ...options, wasmBinary: Uint8Array.from(atob(" +
        JSON.stringify(asset("ocrwasm")) + "), character => character.charCodeAt(0)) });",
      "const docsyModel = " + JSON.stringify(MODEL_URL + selected + ".traineddata" + (zipped ? ".gz" : "")) + ";",
      "self.fetch = async url => { if (String(url) !== docsyModel) throw new Error('Unknown local OCR resource'); return new Response(Uint8Array.from(atob(" +
        JSON.stringify(modelData) + "), character => character.charCodeAt(0))); };",
      resourceText("ocrworker")
    ].join("\n");
    const url = objectUrl(workerSource, "text/javascript");
    let worker;
    let fatalError;
    const abort = () => worker?.terminate();
    context.signal?.addEventListener("abort", abort, { once: true });
    let removeAbortWatch;
    const aborted = new Promise((_, reject) => {
      const watch = () => reject(new DOMException("Action cancelled.", "AbortError"));
      removeAbortWatch = () => context.signal?.removeEventListener("abort", watch);
      context.signal?.addEventListener("abort", watch, { once: true });
      if (context.signal?.aborted) watch();
    });
    const setup = Tesseract.createWorker(selected, 1, {
      workerPath: url, workerBlobURL: false, langPath: MODEL_URL,
      cacheMethod: "none", gzip: zipped,
      logger: event => context.ocrLog?.(event),
      errorHandler: message => { fatalError = new Error(String(message)); }
    });
    const close = async () => {
      context.signal?.removeEventListener("abort", abort);
      removeAbortWatch();
      URL.revokeObjectURL(url);
      await worker?.terminate();
      worker = null;
    };
    try {
      worker = await Promise.race([setup, aborted]);
    } catch (error) {
      setup.then(value => value.terminate(), () => {});
      await close();
      throw error;
    }
    return {
      async recognize(canvas) {
        failIfCancelled(context.signal);
        const image = await encodeImage(canvas, "png");
        const { data } = await Promise.race([
          worker.recognize(new Uint8Array(await image.arrayBuffer()), {}, { text: true, blocks: true }),
          aborted
        ]).catch(error => { throw fatalError || error; });
        return data;
      },
      close
    };
  }

  function blobBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  const ascii = value => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7e]/g, "?");
  const fontSafe = value => [...value].every(character => character >= " " && character <= "~");

  function searchableWords(page, data, font, box, canvas) {
    const scaleX = box.width / canvas.width;
    const scaleY = box.height / canvas.height;
    for (const block of data.blocks || []) {
      for (const paragraph of block.paragraphs || []) {
        for (const line of paragraph.lines || []) {
          const text = ascii(line.text.trim());
          if (!text) continue;
          const bounds = line.bbox;
          const height = Math.max(1, (bounds.y1 - bounds.y0) * scaleY);
          const width = Math.max(1, (bounds.x1 - bounds.x0) * scaleX);
          const textWidth = font.widthOfTextAtSize(text, 1);
          if (!textWidth) continue;
          const longest = Math.min(height, width / textWidth);
          page.drawText(text, { x: box.x + bounds.x0 * scaleX, y: box.y + box.height - bounds.y1 * scaleY,
            size: Math.max(.5, longest), font, opacity: 0 });
        }
      }
    }
  }

  function scanFilter(canvas, filter) {
    if (!filter || filter === "color") return canvas;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const blackAndWhite = filter === "bw";
    for (let index = 0; index < pixels.data.length; index += 4) {
      const gray = .299 * pixels.data[index] + .587 * pixels.data[index + 1] + .114 * pixels.data[index + 2];
      const value = blackAndWhite ? (gray > 146 ? 255 : 0) : filter === "clean" ? (gray - 110) * 1.45 + 125 : gray;
      pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = value;
    }
    context.putImageData(pixels, 0, 0);
    return canvas;
  }

  function frameFor(options) {
    const base = options.paper === "custom" ? [
      bounded(options.customWidth, 210, 30, 1000) * 72 / 25.4,
      bounded(options.customHeight, 297, 30, 1000) * 72 / 25.4
    ] : paper[options.paper] || paper.a4;
    return options.orientation === "landscape" ? [base[1], base[0]] : base;
  }

  function cropCanvas(canvas, crop) {
    const result = newCanvas(crop.w, crop.h);
    result.getContext("2d").drawImage(canvas, crop.x, crop.y, crop.w, crop.h, 0, 0, result.width, result.height);
    return result;
  }

  async function imagesToPdf(files, options, ctx) {
    const doc = await PDFDocument.create();
    const [width, height] = frameFor(options);
    const margin = bounded(options.margin, 12, 0, 40) * 72 / 25.4;
    const cells = Number(options.cells || 1);
    const columns = cells === 4 ? 2 : 1;
    const rows = cells === 1 ? 1 : 2;
    if (margin * 2 >= Math.min(width, height)) throw new Error("Choose a smaller margin for this paper size.");
    const size = [width, height];
    const font = options.numbers || options.searchable ? await doc.embedFont(StandardFonts.Helvetica) : null;
    const background = color(options.background || "#ffffff");
    const quality = bounded(options.quality, 85, 20, 100) / 100;
    let textCount = 0;
    let ocr;
    let page;
    const availableWidth = (width - 2 * margin) / columns;
    const availableHeight = (height - 2 * margin - (options.numbers ? 16 : 0)) / rows;
    if (availableHeight < 1) throw new Error("Choose a smaller margin for this paper size.");
    try {
      if (options.searchable) {
        ctx.progress(.03, "Starting offline OCR");
        ocr = await ocrSession("eng", null, ctx);
      }
      for (const [index, file] of files.entries()) {
        await yieldToUi(ctx.signal);
        const slot = index % cells;
        if (!slot) {
          page = doc.addPage(size);
          page.drawRectangle({ x: 0, y: 0, width, height, color: background });
        }
        const slotX = margin + (slot % columns) * availableWidth;
        const slotY = height - margin - (Math.floor(slot / columns) + 1) * availableHeight;
        let canvas = await readImage(file, options.searchable ? 2550 : 3200);
        if (options.trim > 0) {
          const trim = bounded(options.trim, 0, 0, 20) / 100;
          canvas = cropCanvas(canvas, { x: canvas.width * trim, y: canvas.height * trim,
            w: canvas.width * (1 - 2 * trim), h: canvas.height * (1 - 2 * trim) });
        }
        if (options.filter) scanFilter(canvas, options.filter);
        if (options.fit === "cover") {
          const ratio = availableWidth / availableHeight;
          const w = Math.min(canvas.width, canvas.height * ratio);
          const h = w / ratio;
          canvas = cropCanvas(canvas, { x: (canvas.width - w) / 2, y: (canvas.height - h) / 2, w, h });
        }
        const box = geometry(canvas.width, canvas.height, slotX, slotY, availableWidth, availableHeight, false);
        const imageCanvas = scaleCanvas(canvas, canvas.width, canvas.height, true, true);
        const image = await doc.embedJpg(await (await encodeImage(imageCanvas, "jpg", quality)).arrayBuffer());
        page.drawImage(image, box);
        if (ocr) {
          const data = await ocr.recognize(imageCanvas);
          if (data.text.trim()) textCount += 1;
          searchableWords(page, data, font, box, imageCanvas);
        }
        ctx.progress((index + 1) / files.length * .92, "Preparing image " + (index + 1) + " of " + files.length);
      }
      if (options.numbers) doc.getPages().forEach((item, index) => item.drawText(String(index + 1), {
        x: width / 2 - 4, y: Math.max(5, margin / 2), size: 9, font, color: rgb(.3, .34, .43)
      }));
      failIfCancelled(ctx.signal);
      return buildOutput(await doc.save(), "pdf", options.name, "Scanned images", {
        pages: doc.getPageCount(), notice: ocr ? "Recognized text on " + textCount + " of " + files.length + " images." : ""
      });
    } finally { await ocr?.close(); }
  }

  async function mergePdf(files, options, ctx) {
    const doc = await PDFDocument.create();
    let copied = 0;
    for (const [index, file] of files.entries()) {
      await yieldToUi(ctx.signal);
      const source = await editablePdf(file);
      const indices = source.getPageIndices();
      assertPages(copied + indices.length);
      for (const page of await doc.copyPages(source, indices)) doc.addPage(page);
      copied += indices.length;
      ctx.progress((index + 1) / files.length, "Merged " + (index + 1) + " of " + files.length + " files");
    }
    return buildOutput(await doc.save(), "pdf", options.name, "Merged document", { pages: copied });
  }

  async function organizePdf(file, options, ctx) {
    const source = await editablePdf(file);
    const total = source.getPageCount();
    const mode = options.mode;
    let selected = pageIndices(options.pages, total, mode === "order");
    let doc = source;
    if (mode === "crop") {
      for (const index of selected) {
        const page = doc.getPage(index);
        const box = page.getCropBox();
        const region = area(options, box.width, box.height);
        page.setCropBox(box.x + region.x, box.y + box.height - region.y - region.h, region.w, region.h);
      }
    } else if (mode === "rotate") {
      const rotation = Number(options.rotation || 90);
      if (![90, 180, 270].includes(rotation)) throw new Error("Choose a supported rotation.");
      for (const index of selected) {
        const page = doc.getPage(index);
        page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
      }
    } else {
      if (mode === "delete") selected = source.getPageIndices().filter(index => !selected.includes(index));
      if (mode === "reverse") selected.reverse();
      if (mode === "blank") {
        const reader = await openPdf(file, ctx.password, ctx.signal);
        try {
          assertPages(reader.numPages, MAX_RASTER_PAGES);
          const real = [];
          for (const [offset, index] of selected.entries()) {
            const { canvas } = await renderPage(reader, index, 250, ctx.signal);
            const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
            let dark = 0;
            for (let i = 0; i < data.length; i += 4) {
              if (Math.min(data[i], data[i + 1], data[i + 2]) < 235) dark += 1;
            }
            if (dark / (data.length / 4) > .0008) real.push(index);
            ctx.progress((offset + 1) / selected.length, "Checking page " + (index + 1));
          }
          selected = real;
        } finally { await reader.destroy(); }
      }
      if (!selected.length) throw new Error("The document needs at least one remaining page.");
      if (mode === "split") {
        const zip = new JSZip();
        for (const [offset, index] of selected.entries()) {
          await yieldToUi(ctx.signal);
          const single = await PDFDocument.create();
          const [page] = await single.copyPages(source, [index]);
          single.addPage(page);
          zip.file("Page " + (index + 1) + ".pdf", await single.save());
          ctx.progress((offset + 1) / selected.length, "Splitting page " + (index + 1));
        }
        return buildOutput(await zip.generateAsync({ type: "blob" }), "zip", options.name, "Split PDF pages", { pages: selected.length });
      }
      doc = await PDFDocument.create();
      for (const page of await doc.copyPages(source, selected)) doc.addPage(page);
    }
    failIfCancelled(ctx.signal);
    return buildOutput(await doc.save(), "pdf", options.name, basename(file.name) + " - edited", { pages: doc.getPageCount() });
  }

  function compressionNote(original, output, target, extra = "") {
    const difference = Math.round(100 * (1 - output.size / original));
    const summary = inputLabel({ size: original }) + " → " + inputLabel(output) + " · " +
      (difference >= 0 ? difference + "% smaller" : -difference + "% larger");
    const targetNote = target ? (output.size <= target ? " Target reached." : " Target was not reached within the quality limits.") : "";
    return summary + "." + targetNote + (extra ? " " + extra : "");
  }

  async function rasterPdf(reader, dpiSide, quality, options, ctx, startAt = 0, span = 1) {
    const doc = await PDFDocument.create();
    const selected = options.mode === "redact" ? pageIndices(options.pages, reader.numPages) : [];
    for (let index = 0; index < reader.numPages; index += 1) {
      await yieldToUi(ctx.signal);
      const { canvas, width, height } = await renderPage(reader, index, dpiSide, ctx.signal);
      if (selected.includes(index)) {
        const region = area(options, canvas.width, canvas.height);
        const context = canvas.getContext("2d");
        context.fillStyle = "#000000";
        const left = Math.floor(region.x);
        const top = Math.floor(region.y);
        context.fillRect(left, top, Math.ceil(region.x + region.w) - left, Math.ceil(region.y + region.h) - top);
      }
      const image = await doc.embedJpg(await (await encodeImage(canvas, "jpg", quality)).arrayBuffer());
      doc.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
      ctx.progress(startAt + span * (index + 1) / reader.numPages, "Processing page " + (index + 1));
    }
    return blobFrom(await doc.save(), mime.pdf);
  }

  async function compressPdf(file, options, ctx) {
    const mode = options.mode || "lossless";
    const target = mode === "target" ? bounded(options.target, 500, 10, 102400) * 1024 : 0;
    let output, pages, extra = "";
    if (mode === "lossless") {
      const source = await editablePdf(file);
      output = blobFrom(await source.save({ useObjectStreams: true }), mime.pdf);
      pages = source.getPageCount();
      if (output.size >= file.size) output = blobFrom(await file.arrayBuffer(), mime.pdf);
      ctx.progress(1, "Preserved page content");
    } else {
      const reader = await openPdf(file, ctx.password, ctx.signal);
      try {
        assertPages(reader.numPages, MAX_RASTER_PAGES);
        pages = reader.numPages;
        const modes = {
          high: [1900, .88], balanced: [1450, .7], max: [1000, .48],
          custom: [bounded(options.maxSide, 1600, 500, 2400), bounded(options.quality, 75, 25, 100) / 100]
        };
        const attempts = mode === "target" ? [[1800, .82], [1280, .64], [950, .46], [700, .38]]
          : [modes[mode] || modes.balanced];
        for (const [index, [maxSide, quality]] of attempts.entries()) {
          const candidate = await rasterPdf(reader, maxSide, quality, options, ctx, index / attempts.length, 1 / attempts.length);
          if (!output || candidate.size < output.size) output = candidate;
          if (target && candidate.size <= target) break;
        }
        if (!target && mode !== "custom" && output.size >= file.size) {
          output = blobFrom(await file.arrayBuffer(), mime.pdf);
          extra = "The original was smaller and was kept.";
        } else extra = "Image-based output. Text selection and interactive elements are flattened.";
      } finally { await reader.destroy(); }
    }
    return buildOutput(output, "pdf", options.name, basename(file.name) + " - compressed",
      { pages, notice: compressionNote(file.size, output, target, extra) });
  }

  async function redactPdf(file, options, ctx) {
    const reader = await openPdf(file, ctx.password, ctx.signal);
    try {
      assertPages(reader.numPages, MAX_RASTER_PAGES);
      const output = await rasterPdf(reader, 1900, .88, { ...options, mode: "redact" }, ctx);
      return buildOutput(output, "pdf", options.name, basename(file.name) + " - redacted", {
        pages: reader.numPages, notice: "The new image-only PDF contains the visible marks. Verify that each sensitive region is covered before sharing."
      });
    } finally { await reader.destroy(); }
  }

  async function decoratePdf(file, options, ctx, signature) {
    const doc = await editablePdf(file);
    const selected = pageIndices(options.pages, doc.getPageCount());
    const font = await doc.embedFont(options.mode === "type-sign" ? StandardFonts.TimesRomanItalic : StandardFonts.Helvetica);
    let embedded;
    if (options.mode === "draw-sign") {
      if (!signature) throw new Error("Draw a signature first.");
      embedded = await doc.embedPng(await signature.arrayBuffer());
    }
    for (const [index, pageIndex] of selected.entries()) {
      await yieldToUi(ctx.signal);
      const page = doc.getPage(pageIndex);
      const { width, height } = page.getSize();
      const paint = color(options.color || "#2858ba");
      const size = bounded(options.size, 18, 6, 150);
      const x = width * bounded(options.x, 10, 0, 95) / 100;
      const top = height * bounded(options.y, 20, 0, 95) / 100;
      const y = Math.max(0, height - top - size);
      if (embedded) {
        const requested = width * bounded(options.widthPct, 23, 5, 90) / 100;
        const signatureWidth = Math.min(requested, width - x);
        const signatureHeight = Math.min(height - top, signatureWidth * embedded.height / embedded.width);
        page.drawImage(embedded, { x, y: height - top - signatureHeight, width: signatureWidth, height: signatureHeight });
      } else if (options.mode === "number") {
        const label = String(pageIndex + 1);
        page.drawText(label, { x: (width - font.widthOfTextAtSize(label, size)) / 2, y: 16, size, font, color: paint });
      } else if (options.mode === "shape") {
        page.drawRectangle({ x, y, width: Math.min(width - x, 170), height: size, borderWidth: 2, borderColor: paint });
      } else {
        const content = String(options.content || "").trim().slice(0, 160);
        if (!content) throw new Error("Enter text to add.");
        if (!fontSafe(content)) throw new Error("This PDF font supports standard English characters for overlays.");
        const useWatermark = options.mode === "watermark";
        page.drawText(content, { x, y, font, size, color: paint, maxWidth: Math.max(10, width - x - 3),
          opacity: useWatermark ? .23 : 1, rotate: degrees(useWatermark ? 26 : 0) });
      }
      ctx.progress((index + 1) / selected.length, "Updating page " + (pageIndex + 1));
    }
    return buildOutput(await doc.save(), "pdf", options.name, basename(file.name) + " - marked", {
      pages: doc.getPageCount(), notice: options.mode?.endsWith("sign") ? "Electronic signature appearance added to the PDF." : ""
    });
  }

  async function exportPdf(file, options, ctx) {
    const pdf = await openPdf(file, ctx.password, ctx.signal);
    const zip = new JSZip();
    try {
      const selected = pageIndices(options.pages, pdf.numPages);
      if (options.format === "txt") {
        const sections = [];
        for (const [offset, page] of selected.entries()) {
          await yieldToUi(ctx.signal);
          sections.push({ page: page + 1, text: await pageText(pdf, page) });
          ctx.progress((offset + 1) / selected.length, "Extracting page " + (page + 1));
        }
        if (!sections.some(section => section.text.trim())) throw new Error("There is no selectable text on these pages. Try Recognize text.");
        const text = sections.map(section => "Page " + section.page + "\n" + section.text).join("\n\n");
        return buildOutput(text, "txt", options.name, basename(file.name), { text, pages: selected.length });
      }
      assertPages(selected.length, MAX_RASTER_PAGES);
      for (const [offset, page] of selected.entries()) {
        const { canvas } = await renderPage(pdf, page, Number(options.resolution || 1650), ctx.signal);
        const image = await encodeImage(canvas, options.format, .9);
        const name = basename(file.name) + " - page " + (page + 1);
        if (selected.length === 1) return buildOutput(image, options.format, options.name, name);
        zip.file(name + "." + options.format, await image.arrayBuffer());
        ctx.progress((offset + 1) / selected.length, "Exporting page " + (page + 1));
      }
      return buildOutput(await zip.generateAsync({ type: "blob" }), "zip", options.name, basename(file.name) + " - images",
        { pages: selected.length });
    } finally { await pdf.destroy(); }
  }

  async function comparePdf(files, options, ctx) {
    const opened = [];
    const report = [];
    let previews;
    try {
      for (const file of files) opened.push(await openPdf(file, ctx.password, ctx.signal));
      const [first, second] = opened;
      const count = Math.max(first.numPages, second.numPages);
      assertPages(count);
      const indices = pageIndices(options.pages, count);
      assertPages(indices.length, 30);
      for (const [offset, index] of indices.entries()) {
        await yieldToUi(ctx.signal);
        if (index >= first.numPages || index >= second.numPages) {
          report.push("Page " + (index + 1) + ": exists only in " + (index < first.numPages ? files[0].name : files[1].name));
        } else {
          const before = (await renderPage(first, index, 500, ctx.signal)).canvas;
          const after = (await renderPage(second, index, 500, ctx.signal)).canvas;
          const pixels = node => node.getContext("2d").getImageData(0, 0, node.width, node.height).data;
          const sameSize = before.width === after.width && before.height === after.height;
          const left = sameSize ? pixels(before) : [];
          const right = sameSize ? pixels(after) : [];
          let changed = 0;
          for (let i = 0; i < left.length; i += 4) {
            if (Math.max(Math.abs(left[i] - right[i]), Math.abs(left[i + 1] - right[i + 1]), Math.abs(left[i + 2] - right[i + 2])) > 14) changed += 1;
          }
          const percentage = sameSize ? 100 * changed / (left.length / 4) : null;
          const status = percentage === null ? "page proportions differ" : percentage.toFixed(2) + "% visually changed";
          report.push("Page " + (index + 1) + ": " + status);
          if (!previews && (percentage === null || changed > 0 || indices.length === 1)) {
            previews = {
              page: index + 1,
              images: await Promise.all([before, after].map(image => encodeImage(image, "png")))
            };
          }
        }
        ctx.progress((offset + 1) / indices.length, "Comparing page " + (index + 1));
      }
      const text = "Visual PDF comparison\n" + files[0].name + " → " + files[1].name + "\n\n" + report.join("\n");
      return buildOutput(text, "txt", options.name, "PDF comparison", { text, previews, pages: indices.length });
    } finally { await Promise.allSettled(opened.map(reader => reader.destroy())); }
  }

  function rotateCanvas(canvas, angle, horizontal, vertical) {
    const quarter = angle === 90 || angle === 270;
    const next = newCanvas(quarter ? canvas.height : canvas.width, quarter ? canvas.width : canvas.height);
    const context = next.getContext("2d");
    context.translate(next.width / 2, next.height / 2);
    context.scale(horizontal ? -1 : 1, vertical ? -1 : 1);
    context.rotate(angle * Math.PI / 180);
    context.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
    return next;
  }

  function applyImageEffect(canvas, options) {
    const mode = options.effect;
    const selected = ["crop", "redact", "pixelate", "blur"].includes(mode) ? area(options, canvas.width, canvas.height) : null;
    if (mode === "crop") return cropCanvas(canvas, selected);
    if (mode === "rotate") return rotateCanvas(canvas, Number(options.rotation || 0), options.flipX, options.flipY);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (mode === "redact") {
      context.fillStyle = "#000000";
      const left = Math.floor(selected.x);
      const top = Math.floor(selected.y);
      context.fillRect(left, top, Math.ceil(selected.x + selected.w) - left, Math.ceil(selected.y + selected.h) - top);
    } else if (mode === "pixelate" || mode === "blur") {
      const patch = cropCanvas(canvas, selected);
      if (mode === "blur") {
        const result = newCanvas(patch.width, patch.height);
        const effectContext = result.getContext("2d");
        effectContext.filter = "blur(10px)";
        effectContext.drawImage(patch, -7, -7, patch.width + 14, patch.height + 14);
        context.drawImage(result, selected.x, selected.y, selected.w, selected.h);
      } else {
        const miniature = scaleCanvas(patch, Math.max(2, patch.width / 20), Math.max(2, patch.height / 20));
        context.imageSmoothingEnabled = false;
        context.drawImage(miniature, selected.x, selected.y, selected.w, selected.h);
      }
    } else if (mode === "watermark") {
      const words = String(options.content || "").trim().slice(0, 100);
      if (!words) throw new Error("Enter text for the watermark.");
      const textSize = Math.max(13, canvas.width * .043);
      context.fillStyle = "rgba(0,0,0,.45)";
      context.fillRect(0, canvas.height - textSize * 1.6, canvas.width, textSize * 1.6);
      context.font = "600 " + textSize + "px system-ui";
      context.fillStyle = "#ffffff";
      context.textAlign = "right";
      context.fillText(words, canvas.width - textSize * .5, canvas.height - textSize * .5, canvas.width - textSize);
    } else if (mode === "adjust") {
      const result = newCanvas(canvas.width, canvas.height);
      const effectContext = result.getContext("2d");
      effectContext.filter = "brightness(" + bounded(options.brightness, 100, 20, 220) + "%) contrast(" +
        bounded(options.contrast, 100, 20, 240) + "%) saturate(" + bounded(options.saturation, 100, 0, 240) + "%)";
      effectContext.drawImage(canvas, 0, 0);
      return result;
    } else if (mode === "grayscale") return scanFilter(canvas, "gray");
    else if (mode === "key") {
      const key = Number.parseInt((options.key || "#ffffff").slice(1), 16);
      const replacement = Number.parseInt((options.replacement || "#e9efff").slice(1), 16);
      const tolerance = bounded(options.tolerance, 45, 1, 240);
      const image = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < image.data.length; i += 4) {
        const distance = Math.hypot(image.data[i] - (key >> 16), image.data[i + 1] - (key >> 8 & 255), image.data[i + 2] - (key & 255));
        if (distance > tolerance) continue;
        if (options.transparent) image.data[i + 3] = 0;
        else {
          image.data[i] = replacement >> 16;
          image.data[i + 1] = replacement >> 8 & 255;
          image.data[i + 2] = replacement & 255;
        }
      }
      context.putImageData(image, 0, 0);
    }
    return canvas;
  }

  async function imageTarget(canvas, format, quality, target, ctx, fixedSize) {
    let best = await encodeImage(canvas, format, quality);
    if (!target || best.size <= target) return { blob: best, canvas };
    let bestCanvas = canvas;
    let current = canvas;
    for (let scale = 0; scale < 6; scale += 1) {
      for (const q of format === "png" ? [quality] : [quality, ...[.83, .68, .54, .4, .28].filter(value => value < quality)]) {
        if (scale === 0 && q === quality) continue;
        await yieldToUi(ctx.signal);
        const candidate = await encodeImage(current, format, q);
        if (candidate.size < best.size) { best = candidate; bestCanvas = current; }
        if (candidate.size <= target) return { blob: candidate, canvas: current };
      }
      if (fixedSize || Math.min(current.width, current.height) <= 96) break;
      current = scaleCanvas(current, current.width * .79, current.height * .79);
    }
    return { blob: best, canvas: bestCanvas };
  }

  async function imageBatch(files, options, ctx) {
    const zip = new JSZip();
    const format = options.format || "jpg";
    const target = options.target ? bounded(options.target, 100, 2, 102400) * 1024 : 0;
    const quality = bounded(options.quality, 82, 10, 100) / 100;
    let targetCount = 0;
    for (const [index, file] of files.entries()) {
      await yieldToUi(ctx.signal);
      let canvas = await readImage(file);
      if (options.width || options.height) {
        const inputWidth = options.width ? bounded(options.width, 1000, 1, 4096) : undefined;
        const inputHeight = options.height ? bounded(options.height, 1000, 1, 4096) : undefined;
        if (options.exact) {
          const width = inputWidth || canvas.width;
          const height = inputHeight || canvas.height;
          if (width * height > 16_000_000) throw new Error("Choose a smaller image size.");
          const box = geometry(canvas.width, canvas.height, 0, 0, width, height, true);
          const fitted = newCanvas(width, height);
          fitted.getContext("2d").drawImage(canvas, box.x, box.y, box.width, box.height);
          canvas = fitted;
        } else {
          const width = inputWidth || canvas.width * inputHeight / canvas.height;
          const height = inputHeight || canvas.height * inputWidth / canvas.width;
          const scale = Math.min(width / canvas.width, height / canvas.height,
            4096 / Math.max(canvas.width, canvas.height), Math.sqrt(16_000_000 / (canvas.width * canvas.height)));
          canvas = scaleCanvas(canvas, canvas.width * scale, canvas.height * scale);
        }
      }
      if (options.effect) canvas = applyImageEffect(canvas, options);
      if (format === "jpg") canvas = scaleCanvas(canvas, canvas.width, canvas.height, true, true);
      const result = await imageTarget(canvas, format, quality, target, ctx, options.fixedSize);
      const name = basename(file.name) + " - Docsy";
      if (files.length === 1) return buildOutput(result.blob, format, options.name, name, {
        notice: compressionNote(file.size, result.blob, target),
        dimensions: [result.canvas.width, result.canvas.height]
      });
      if (target && result.blob.size <= target) targetCount += 1;
      zip.file(String(index + 1).padStart(2, "0") + " - " + outputName("", name, format), await result.blob.arrayBuffer());
      ctx.progress((index + 1) / files.length, "Processed image " + (index + 1));
    }
    return buildOutput(await zip.generateAsync({ type: "blob" }), "zip", options.name, "Processed images",
      { notice: target ? targetCount + " of " + files.length + " images met the target." : files.length + " images processed." });
  }

  async function collage(files, options, ctx) {
    const columns = options.layout === "vertical" ? 1 : options.layout === "horizontal" ? files.length : 2;
    const rows = Math.ceil(files.length / columns);
    const cell = Math.floor(2600 / Math.max(columns, rows));
    const canvas = newCanvas(cell * columns, cell * rows);
    const context = canvas.getContext("2d");
    context.fillStyle = options.background || "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    for (const [index, file] of files.entries()) {
      await yieldToUi(ctx.signal);
      const image = await readImage(file, cell * 2);
      const fitted = geometry(image.width, image.height, index % columns * cell, Math.floor(index / columns) * cell,
        cell, cell, false);
      context.drawImage(image, fitted.x, fitted.y, fitted.width, fitted.height);
      ctx.progress((index + 1) / files.length, "Arranging image " + (index + 1));
    }
    return buildOutput(await encodeImage(canvas, "jpg", .91), "jpg", options.name, "Image collage",
      { dimensions: [canvas.width, canvas.height] });
  }

  async function recognize(file, options, ctx, model) {
    let reader, session;
    const text = [];
    try {
      ctx.progress(.04, "Starting offline OCR");
      if (fileKind(file) === "pdf") reader = await openPdf(file, ctx.password, ctx.signal);
      const pages = reader ? pageIndices(options.pages, reader.numPages) : [0];
      assertPages(pages.length, 20);
      session = await ocrSession(options.language, model, ctx);
      const scores = [];
      for (const [offset, index] of pages.entries()) {
        await yieldToUi(ctx.signal);
        const image = reader ? (await renderPage(reader, index, 2250, ctx.signal)).canvas : await readImage(file, 2550);
        ctx.ocrLog = event => {
          if (event.status === "recognizing text") ctx.progress((offset + event.progress) / pages.length,
            "Recognizing page " + (index + 1));
        };
        const result = await session.recognize(image);
        scores.push(result.confidence);
        const extracted = result.text.trim();
        if (extracted) text.push(reader ? "Page " + (index + 1) + "\n" + extracted : extracted);
      }
      if (!text.length) throw new Error("No text was recognized. Try a clearer scan or a different language model.");
      const content = text.join("\n\n");
      const confidence = Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length);
      return buildOutput(content, "txt", options.name, basename(file.name) + " - text",
        { text: content, editable: true, notice: "OCR confidence " + confidence + "%. Review any recognition errors." });
    } finally {
      await session?.close();
      await reader?.destroy();
    }
  }

  async function textToPdf(raw, options, ctx) {
    const text = String(raw || "").replace(/\r\n?/g, "\n").trim();
    if (!text) throw new Error("Enter text or select a TXT / Markdown file.");
    if (text.length > 160000) throw new Error("This text is too long. Split it into shorter files.");
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const heading = await doc.embedFont(StandardFonts.HelveticaBold);
    const [width, height] = frameFor(options);
    const margin = 34;
    const fontSize = 12;
    const lineHeight = 18;
    let current, y;
    const unicode = !text.replace(/\n/g, "").split("").every(character => /[\x09\x20-\x7e]/.test(character));
    let canvas, context;
    const density = 2;
    async function newPage() {
      if (canvas) {
        const image = await doc.embedJpg(await (await encodeImage(canvas, "jpg", .92)).arrayBuffer());
        current.drawImage(image, { x: 0, y: 0, width, height });
      }
      current = doc.addPage([width, height]);
      y = height - margin - lineHeight;
      if (unicode) {
        canvas = newCanvas(width * density, height * density);
        context = canvas.getContext("2d");
        context.scale(density, density);
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
      }
    }
    await newPage();
    for (const paragraph of text.replace(/\t/g, "    ").split("\n")) {
      await yieldToUi(ctx.signal);
      const isHeading = options.markdown && /^#{1,6}\s/.test(paragraph);
      const row = isHeading ? paragraph.replace(/^#{1,6}\s+/, "") : paragraph;
      const size = isHeading ? 17 : fontSize;
      const face = isHeading ? heading : font;
      const measure = value => {
        if (!unicode) return face.widthOfTextAtSize(value, size);
        context.font = (isHeading ? "bold " : "") + size + "px system-ui";
        return context.measureText(value).width;
      };
      const lines = [];
      let line = "";
      for (const segment of row.split(/(?<=\s)|(?=\s)/)) {
        if (line && measure(line + segment) > width - 2 * margin) { lines.push(line.trimEnd()); line = ""; }
        if (measure(segment) > width - 2 * margin) {
          for (const char of segment) {
            if (measure(line + char) > width - 2 * margin) { lines.push(line); line = ""; }
            line += char;
          }
        } else line += segment;
      }
      lines.push(line.trimEnd());
      for (const value of lines) {
        if (y < margin) await newPage();
        assertPages(doc.getPageCount());
        if (value && unicode) {
          context.font = (isHeading ? "bold " : "") + size + "px system-ui";
          context.fillStyle = "#182442";
          context.fillText(value, margin, height - y);
        } else if (value) current.drawText(value, { x: margin, y, size, font: face, color: rgb(.095, .14, .26) });
        y -= isHeading ? 24 : lineHeight;
      }
    }
    if (canvas) {
      const image = await doc.embedJpg(await (await encodeImage(canvas, "jpg", .92)).arrayBuffer());
      current.drawImage(image, { x: 0, y: 0, width, height });
    }
    return buildOutput(await doc.save(), "pdf", options.name, "Docsy document", { pages: doc.getPageCount(),
      notice: unicode ? "Rendered the full character set as image pages." : "" });
  }

  function zipEntries(bytes) {
    const view = new DataView(bytes);
    const u16 = offset => view.getUint16(offset, true);
    const u32 = offset => view.getUint32(offset, true);
    const lower = Math.max(0, bytes.byteLength - 65557);
    let end = bytes.byteLength - 22;
    for (; end >= lower; end -= 1) {
      if (u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === bytes.byteLength) break;
    }
    if (end < lower) throw new Error("This ZIP archive is invalid.");
    const count = u16(end + 10);
    const centralStart = u32(end + 16);
    if (!count || count > 100 || centralStart + u32(end + 12) !== end || u16(end + 4) || u16(end + 6) ||
        u16(end + 8) !== count) throw new Error("Choose a standard ZIP archive with up to 100 entries.");
    const entries = [];
    let offset = centralStart;
    let total = 0;
    for (let index = 0; index < count; index += 1) {
      if (offset + 46 > end || u32(offset) !== 0x02014b50 || (u16(offset + 8) & 1)) {
        throw new Error("This ZIP archive is damaged or encrypted.");
      }
      const codec = u16(offset + 10);
      const crc = u32(offset + 16);
      const compressed = u32(offset + 20);
      const expanded = u32(offset + 24);
      const length = u16(offset + 28);
      const header = u32(offset + 42);
      const next = offset + 46 + length + u16(offset + 30) + u16(offset + 32);
      total += expanded;
      if (total > 100 * MB || expanded > 50 * MB || expanded > Math.max(MB, compressed * 220)) {
        throw new Error("This ZIP archive expands beyond the supported extraction limits.");
      }
      if (next > end || header + 30 > centralStart || u32(header) !== 0x04034b50 ||
          u16(header + 8) !== codec || (u16(header + 6) & 1) || ![0, 8].includes(codec)) {
        throw new Error("This ZIP uses an unsupported or invalid compression format.");
      }
      const start = header + 30 + u16(header + 26) + u16(header + 28);
      if (start + compressed > centralStart) throw new Error("A ZIP entry exceeds the archive boundary.");
      const source = textDecoder.decode(new Uint8Array(bytes, offset + 46, length));
      const parts = source.replaceAll(String.fromCharCode(92), "/").split("/");
      if (parts.includes("..") || !parts[0] || parts[0].includes(":") || source.includes(String.fromCharCode(0))) {
        throw new Error("This archive contains an unsafe entry path.");
      }
      const name = parts.at(-1).replace(/[\x00-\x1f]/g, "_").slice(0, 125);
      if (name) entries.push({ start, compressed, expanded, crc, codec, name });
      offset = next;
    }
    if (offset !== end) throw new Error("This ZIP archive is invalid.");
    return entries;
  }

  const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ value >>> 1 : value >>> 1;
    return value;
  });

  async function inflateZipEntry(bytes, entry, signal) {
    const input = new Blob([new Uint8Array(bytes, entry.start, entry.compressed)]);
    if (entry.codec === 0 && entry.compressed !== entry.expanded) throw new Error("A ZIP entry has an invalid size.");
    const stream = entry.codec === 0 ? input.stream() : input.stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const reader = stream.getReader();
    let length = 0;
    let crc = 0xffffffff;
    const slices = [];
    try {
      while (true) {
        failIfCancelled(signal);
        const { value, done } = await reader.read();
        if (done) break;
        length += value.length;
        if (length > entry.expanded) throw new Error("A ZIP entry exceeds its declared output size.");
        for (const byte of value) crc = crcTable[(crc ^ byte) & 255] ^ crc >>> 8;
        slices.push(value);
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    }
    if (length !== entry.expanded || ((crc ^ 0xffffffff) >>> 0) !== entry.crc) throw new Error("A ZIP entry failed its integrity check.");
    return new Blob(slices, { type: mime[entry.name.split(".").at(-1).toLowerCase()] || "application/octet-stream" });
  }

  async function zipFiles(files, options, ctx) {
    const zip = new JSZip();
    for (const [index, file] of files.entries()) {
      await yieldToUi(ctx.signal);
      const prefix = String(index + 1).padStart(2, "0") + " - ";
      zip.file(prefix + file.name.replace(/[\\/\x00-\x1f]/g, "_"), await file.arrayBuffer());
      ctx.progress((index + 1) / files.length, "Packing file " + (index + 1));
    }
    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 4 } });
    return buildOutput(blob, "zip", options.name, "Docsy files", { notice: files.length + " files archived." });
  }

  async function unzipFiles(file, ctx) {
    checkFile(file);
    const bytes = await file.arrayBuffer();
    const records = zipEntries(bytes);
    const items = [];
    for (const [index, item] of records.entries()) {
      await yieldToUi(ctx.signal);
      const blob = await inflateZipEntry(bytes, item, ctx.signal);
      if (blob.size) items.push({ name: item.name, blob });
      ctx.progress((index + 1) / records.length, "Extracting file " + (index + 1));
    }
    if (!items.length) throw new Error("There are no nonempty files in the archive.");
    return { items, notice: items.length + " files extracted." };
  }

  return {
    mime, buildOutput, readImage, openPdf, renderPage, pageText, extractText, fileKind, inputLabel, basename, checkFile,
    yieldToUi, failIfCancelled, pageIndices, outputName, blobBase64, resourceBytes: id => decode64(asset(id)),
    imagesToPdf, mergePdf, organizePdf, compressPdf, redactPdf, decoratePdf, exportPdf, comparePdf, imageBatch, collage, recognize,
    textToPdf, zipFiles, unzipFiles
  };
})();
