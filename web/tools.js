"use strict";

const Tools = (() => {
  const n = (key, label, value, min, max, when, tip) => ({ key, label, type: "number", value, min, max, when, tip });
  const t = (key, label, value = "", when, tip) => ({ key, label, type: "text", value, when, tip, wide: true });
  const s = (key, label, values, value, when, tip) => ({ key, label, type: "select", values, value, when, tip });
  const c = (key, label, value = false, when, tip) => ({ key, label, type: "checkbox", value, when, tip, wide: true });
  const color = (key, label, value, when) => ({ key, label, type: "color", value, when });
  const format = (value = "jpg") => s("format", "Output format", [["jpg", "JPG"], ["png", "PNG"], ["webp", "WebP"]], value);
  const choosePaper = [
    s("paper", "Paper size", [["a4", "A4"], ["a3", "A3"], ["a5", "A5"], ["letter", "US Letter"], ["custom", "Custom"]], "a4"),
    s("orientation", "Orientation", [["portrait", "Portrait"], ["landscape", "Landscape"]], "portrait"),
    n("customWidth", "Custom width (mm)", 210, 30, 1000, o => o.paper === "custom"),
    n("customHeight", "Custom height (mm)", 297, 30, 1000, o => o.paper === "custom")
  ];
  const pdfImages = [
    ...choosePaper, n("margin", "Margin (mm)", 12, 0, 40), n("quality", "Image quality (%)", 85, 20, 100),
    s("fit", "Fit image", [["contain", "Fit inside page"], ["cover", "Fill and crop"]], "contain"),
    s("cells", "Images per page", [["1", "One"], ["2", "Two"], ["4", "Four"]], "1"), color("background", "Page color", "#ffffff"),
    c("numbers", "Add page numbers")
  ];
  const pageRange = (when, tip = "Use all, individual pages, or ranges such as 1, 3-5.") => t("pages", "Pages", "all", when, tip);
  const region = (when, defaults = [0, 0, 50, 50]) => [
    n("x", "Left (%)", defaults[0], 0, 99, when), n("y", "Top (%)", defaults[1], 0, 99, when),
    n("widthPct", "Width (%)", defaults[2], 1, 100, when), n("heightPct", "Height (%)", defaults[3], 1, 100, when)
  ];
  const img = { accept: "image/*,.heic,.heif,.tif,.tiff,.bmp", kinds: ["image"], min: 1, max: 5 };
  const pdf = { accept: "application/pdf,.pdf", kinds: ["pdf"], min: 1, max: 1 };
  const all = { accept: "", kinds: null, min: 1, max: 5 };
  const noteArea = { key: "note", label: "Document text", type: "textarea", wide: true, value: "", placeholder: "Start typing…" };
  const imageResize = [
    n("width", "Width (px)", 1080, 1, 4096), n("height", "Height (px)", "", 1, 4096),
    c("exact", "Fill exact dimensions", false, o => o.width && o.height, "When both dimensions are set, crop the image to fill the frame."),
    format(), n("quality", "Quality (%)", 90, 10, 100)
  ];
  const compressed = [
    format(), n("quality", "Quality (%)", 82, 10, 100),
    n("target", "Target size (KB)", "", 2, 102400, null, "Optional. Docsy can reduce dimensions to approach the target.")
  ];

  const definitions = [
    {
      key: "scan", title: "Scan document", icon: "scan", group: "Scan & text", description: "Capture pages with your camera.",
      ...img, camera: true, action: "Create scan PDF",
      details: "Use your camera or choose photos. Arrange the pages, apply a filter and export a single PDF.",
      fields: [
        s("filter", "Scan filter", [["color", "Color"], ["gray", "Grayscale"], ["clean", "High contrast"], ["bw", "Black & white"]], "clean"),
        n("trim", "Trim edges (%)", 0, 0, 20), c("searchable", "Make text searchable (English OCR)"), ...pdfImages
      ],
      run: Engine.imagesToPdf
    },
    {
      key: "images-pdf", title: "Image to PDF", icon: "image", group: "PDF", description: "Turn photos into a PDF.",
      ...img, details: "Reorder images and set your paper size before generating the PDF.",
      fields: pdfImages, action: "Create PDF", run: Engine.imagesToPdf
    },
    {
      key: "pdf-merge", title: "Merge PDF", icon: "merge", group: "PDF", description: "Combine documents in order.",
      ...pdf, min: 2, max: 5, fields: [], action: "Merge PDFs", run: Engine.mergePdf
    },
    {
      key: "pdf-organize", title: "Organize PDF pages", icon: "layers", group: "PDF", description: "Split, rotate and reorder pages.",
      ...pdf,
      details: "Use page numbers in the order you want them exported. Enter a page twice to duplicate it in Reorder mode.",
      fields: [
        s("mode", "Operation", [["order", "Reorder or duplicate"], ["extract", "Extract selected pages"], ["split", "Split into single-page PDFs"],
          ["delete", "Remove selected pages"], ["rotate", "Rotate pages"], ["crop", "Crop page view"],
          ["reverse", "Reverse page order"], ["blank", "Remove visually blank pages"]], "extract"),
        pageRange(), s("rotation", "Rotate clockwise", [["90", "90°"], ["180", "180°"], ["270", "270°"]], "90", o => o.mode === "rotate"),
        ...region(o => o.mode === "crop", [0, 0, 100, 100])
      ],
      changes: {
        crop: "Cropping changes the visible page boundary. Use PDF redaction if you need to remove sensitive content.",
        blank: "Nearly white pages are removed. Review the output for faint text or marks."
      },
      action: "Save page changes", run: (files, options, ctx) => Engine.organizePdf(files[0], options, ctx)
    },
    {
      key: "pdf-compress", title: "Compress PDF", icon: "compress", group: "PDF", description: "Make a smaller file to share.",
      ...pdf, fields: [
        s("mode", "Compression mode", [["lossless", "Lossless"], ["high", "High quality"], ["balanced", "Balanced"], ["max", "Maximum"],
          ["target", "Target file size"], ["custom", "Custom"]], "lossless"),
        n("target", "Target size (KB)", 500, 10, 102400, o => o.mode === "target"),
        n("maxSide", "Maximum page edge (px)", 1600, 500, 2400, o => o.mode === "custom"),
        n("quality", "JPEG quality (%)", 75, 25, 100, o => o.mode === "custom")
      ],
      formatNotice: o => o.mode !== "lossless" ? "This mode renders pages as images. Selectable text and interactive elements are flattened." : "",
      action: "Compress PDF", run: (files, options, ctx) => Engine.compressPdf(files[0], options, ctx)
    },
    {
      key: "pdf-export", title: "Export PDF pages", icon: "export", group: "PDF", description: "Save as images or extract text.",
      ...pdf, fields: [
        s("format", "Export format", [["png", "PNG"], ["jpg", "JPG"], ["webp", "WebP"], ["txt", "Plain text"]], "png"),
        pageRange(), n("resolution", "Page edge (px)", 1650, 500, 2600, o => o.format !== "txt")
      ],
      action: "Export pages", run: (files, options, ctx) => Engine.exportPdf(files[0], options, ctx)
    },
    {
      key: "pdf-mark", title: "Mark up & sign PDF", icon: "pen", group: "PDF", description: "Add text, page numbers or a signature.",
      ...pdf,
      details: "Add an overlay or place an electronic signature on a copy.",
      fields: [
        s("mode", "Add to PDF", [["text", "Text overlay"], ["number", "Page numbers"], ["watermark", "Text watermark"], ["shape", "Rectangle"],
          ["draw-sign", "Draw an electronic signature"], ["type-sign", "Type an electronic signature"]], "text"),
        pageRange(), t("content", "Text", "", o => ["text", "watermark", "type-sign"].includes(o.mode)),
        n("size", "Size (pt)", 18, 6, 150, o => o.mode !== "draw-sign"),
        color("color", "Color", "#2858ba", o => o.mode !== "draw-sign"),
        n("x", "Left (%)", 10, 0, 95, o => o.mode !== "number"),
        n("y", "Top (%)", 20, 0, 95, o => o.mode !== "number"),
        n("widthPct", "Signature width (%)", 23, 5, 90, o => o.mode === "draw-sign"),
        { key: "signature", label: "Draw your signature", type: "signature", wide: true, when: o => o.mode === "draw-sign" }
      ],
      action: "Apply to copy", run: (files, options, ctx, extras) => Engine.decoratePdf(files[0], options, ctx, extras.signature)
    },
    {
      key: "pdf-compare", title: "Compare PDFs", icon: "layers", group: "PDF", description: "Check pages for visible differences.",
      ...pdf, min: 2, max: 2, details: "Choose an original and a revision. Compare up to 30 pages by rendered pixels and export a text report.",
      fields: [pageRange(null, "For long files, choose up to 30 pages at a time.")],
      action: "Compare documents", run: Engine.comparePdf
    },
    {
      key: "pdf-redact", title: "Redact PDF", icon: "shield", group: "PDF", description: "Permanently cover an area.",
      ...pdf,
      details: "Select the pages and region to redact. Docsy rebuilds the entire output from rendered pages and removes selectable content.",
      fields: [pageRange(), ...region(null)],
      action: "Create redacted copy", run: (files, options, ctx) => Engine.redactPdf(files[0], options, ctx)
    },
    {
      key: "image-compress", title: "Compress image", icon: "compress", group: "Images", description: "Reduce image size or target a KB limit.",
      ...img, fields: compressed, action: "Compress images", run: Engine.imageBatch
    },
    {
      key: "image-resize", title: "Resize image", icon: "resize", group: "Images", description: "Set dimensions in pixels.",
      ...img, fields: imageResize, action: "Resize images", run: Engine.imageBatch
    },
    {
      key: "image-edit", title: "Convert & edit images", icon: "sliders", group: "Images", description: "Crop, rotate, adjust or remove metadata.",
      ...img,
      fields: [
        s("effect", "Operation", [["convert", "Convert & strip metadata"], ["crop", "Crop"], ["rotate", "Rotate or flip"], ["adjust", "Adjust color"],
          ["grayscale", "Grayscale"], ["blur", "Blur area"], ["pixelate", "Pixelate area"], ["redact", "Permanently black out area"],
          ["watermark", "Text watermark"], ["key", "Replace simple background color"]], "convert"),
        ...region(o => ["crop", "blur", "pixelate", "redact"].includes(o.effect)),
        s("rotation", "Rotate clockwise", [["0", "0°"], ["90", "90°"], ["180", "180°"], ["270", "270°"]], "0", o => o.effect === "rotate"),
        c("flipX", "Flip horizontally", false, o => o.effect === "rotate"), c("flipY", "Flip vertically", false, o => o.effect === "rotate"),
        n("brightness", "Brightness (%)", 100, 20, 220, o => o.effect === "adjust"),
        n("contrast", "Contrast (%)", 100, 20, 240, o => o.effect === "adjust"),
        n("saturation", "Saturation (%)", 100, 0, 240, o => o.effect === "adjust"),
        t("content", "Watermark text", "", o => o.effect === "watermark"),
        color("key", "Remove color", "#ffffff", o => o.effect === "key"),
        c("transparent", "Make the color transparent", true, o => o.effect === "key"),
        color("replacement", "Replacement color", "#e9efff", o => o.effect === "key" && !o.transparent),
        n("tolerance", "Color tolerance", 45, 1, 240, o => o.effect === "key"),
        format("png"), n("quality", "Quality (%)", 90, 10, 100)
      ],
      formatNotice: o => o.effect === "key" && o.transparent && o.format === "jpg" ? "Choose PNG or WebP to preserve transparency." : "",
      action: "Process images", run: Engine.imageBatch
    },
    {
      key: "collage", title: "Stitch images", icon: "layout", group: "Images", description: "Combine photos into a grid or strip.",
      ...img, min: 2,
      fields: [
        s("layout", "Layout", [["grid", "Two-column grid"], ["vertical", "Vertical strip"], ["horizontal", "Horizontal strip"]], "grid"),
        color("background", "Background", "#ffffff")
      ],
      action: "Create collage", run: Engine.collage
    },
    {
      key: "ocr", title: "Recognize text", icon: "text-scan", group: "Scan & text", description: "Extract editable text on your device.",
      accept: "image/*,application/pdf,.pdf", kinds: ["image", "pdf"], min: 1, max: 1,
      details: "English OCR is included. To read Hindi, choose an official Tesseract hin.traineddata file.",
      fields: [
        s("language", "Language", [["eng", "English"], ["hin", "Hindi (load model)"]], "eng"),
        { key: "model", label: "Hindi traineddata file", type: "file", accept: ".traineddata", wide: true, when: o => o.language === "hin" },
        pageRange(o => o.hasPdf)
      ],
      action: "Extract text", run: (files, options, ctx, extras) => Engine.recognize(files[0], options, ctx, extras.model)
    },
    {
      key: "write", title: "Write a document", icon: "write", group: "Scan & text", description: "Create a PDF from text or Markdown.",
      accept: ".txt,.md,text/plain,text/markdown", kinds: ["text"], min: 0, max: 1,
      details: "Type your document or import a TXT or Markdown file. Markdown headings receive heading styling.",
      fields: [noteArea, c("markdown", "Format Markdown headings", true), ...choosePaper], action: "Create PDF",
      run: async (files, options, ctx) => Engine.textToPdf(options.note || (files[0] && await files[0].text()), options, ctx)
    },
    {
      key: "exam", title: "Application photo & signature", icon: "id", group: "India", description: "Set custom size limits for forms.",
      ...img, max: 1,
      details: "Enter the dimensions and file size shown on your application form.",
      fields: [
        n("width", "Width (px)", 350, 1, 4096), n("height", "Height (px)", 450, 1, 4096),
        c("exact", "Fill exact dimensions", true), format(), n("quality", "Quality (%)", 92, 10, 100),
        n("target", "Target size (KB)", "", 2, 102400, o => !o.exact, "To reduce dimensions for a size limit, turn off exact dimensions."),
        n("fixedTarget", "Target size (KB)", "", 2, 102400, o => o.exact, "Exact dimensions are preserved.")
      ],
      action: "Format image", run: (files, options, ctx) => Engine.imageBatch(files, { ...options, target: options.exact ? options.fixedTarget : options.target, fixedSize: options.exact }, ctx)
    },
    {
      key: "id", title: "ID front and back to PDF", icon: "id", group: "India", description: "Keep both sides together offline.",
      ...img, min: 2, max: 2, details: "Choose the front image first and the back image second. Both images are placed on one page.",
      fields: [...choosePaper, n("margin", "Margin (mm)", 14, 0, 40), n("quality", "Image quality (%)", 90, 20, 100)],
      action: "Create ID PDF", run: (files, options, ctx) => Engine.imagesToPdf(files, { ...options, cells: "2" }, ctx)
    },
    {
      key: "zip", title: "Create ZIP", icon: "archive", group: "Files", description: "Bundle documents into one archive.",
      ...all, fields: [], action: "Create ZIP", run: Engine.zipFiles
    },
    {
      key: "unzip", title: "Extract ZIP", icon: "extract", group: "Files", description: "Extract an archive to your workspace.",
      accept: "application/zip,.zip", kinds: ["zip"], min: 1, max: 1, fields: [], noName: true,
      action: "Extract files", run: (files, options, ctx) => Engine.unzipFiles(files[0], ctx)
    }
  ];
  if (window.DocsyNative) definitions.splice(7, 0, {
    key: "pdf-secure", title: "Protect or unlock PDF", icon: "shield", group: "PDF",
    description: "Encrypt a copy or unlock it with the owner password.", ...pdf,
    fields: [
      s("mode", "Action", [["protect", "Encrypt a copy"], ["unlock", "Unlock with owner password"]], "protect"),
      { key: "password", label: "PDF password", type: "password", wide: true },
      { key: "owner", label: "Separate owner password (optional)", type: "password", wide: true, when: o => o.mode === "protect" }
    ],
    action: "Create PDF copy", run: (files, options, ctx) => window.docsySecurePdf(files[0], options, ctx)
  });
  return {
    list: definitions,
    byKey: Object.fromEntries(definitions.map(definition => [definition.key, definition])),
    quick: ["scan", "images-pdf", "pdf-merge", "image-compress"],
    create: ["scan", "images-pdf", "write", "id"],
    presets: [
      { id: "scan-compressed", title: "Searchable scan PDF", tool: "scan", description: "Clean up scans, add English OCR and export a PDF.",
        options: { filter: "clean", searchable: true, quality: "74", name: "Searchable scan" } },
      { id: "apply-photo", title: "Application photo", tool: "exam", description: "Crop to a custom pixel size and compress a JPG.",
        options: { quality: "83", name: "Application photo" } },
      { id: "image-report", title: "Numbered image report", tool: "images-pdf", description: "Arrange photos in a numbered A4 PDF.",
        options: { numbers: true, margin: "14", name: "Image report" } }
    ]
  };
})();
