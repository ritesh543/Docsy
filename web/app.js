"use strict";

const icons = {
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', tools: '<rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><rect x="14" y="14" width="6" height="6" rx="1.2"/>',
  sparkle: '<path d="M12 2.8 13.9 9l6.3 2-6.3 2-1.9 6.2L10 13l-6.3-2L10 9zm6.5 14.7V22m-2.2-2.2h4.4"/>',
  settings: '<path d="m10 3-.6 2.3-2 .9-2-.9-2 3.4 1.7 1.5v2.2l-1.7 1.5 2 3.4 2-.9 2 .9.6 2.3h4l.6-2.3 2-.9 2 .9 2-3.4-1.7-1.5v-2.2l1.7-1.5-2-3.4-2 .9-2-.9L14 3z"/><circle cx="12" cy="11.3" r="2.7"/>',
  user: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20v-1a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v1"/>',
  search: '<circle cx="10.7" cy="10.7" r="6.5"/><path d="m16 16 4 4"/>',
  scan: '<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M6 12h12"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.4"/><path d="m3 16 4-4 4 4 4-5 6 6"/>',
  merge: '<path d="M5 3h4l3 3v7M3 7V5a2 2 0 0 1 2-2m-2 8v4a2 2 0 0 0 2 2h2m8-11h2l4 4v9a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-2m7-10v4h4M7 12l3 3 3-3"/>',
  compress: '<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5M8 8 4 4m12 4 4-4M8 16l-4 4m12-4 4 4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  export: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M13 3v6h6m-6-6 6 6m-5 7h7m-3-3 3 3-3 3"/>',
  pen: '<path d="m13.5 6.5 4 4m-13 9 4.7-1 11-11a2 2 0 0 0-4-4l-11 11zM4 21h16"/>',
  shield: '<path d="m12 3 8 3v5c0 5-3.6 8.3-8 10-4.4-1.7-8-5-8-10V6zm-3 9 2 2 4-4"/>',
  resize: '<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3m4 1V7h10m-7 7 7-7m-4 0h4v4"/>',
  sliders: '<path d="M5 4v6m0 4v6m7-16v9m0 4v3m7-16v3m0 4v9M2.5 10h5m2 7h5m2-10h5"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 12h9"/>',
  "text-scan": '<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M8 9h8m-8 3h8m-8 3h5"/>',
  write: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10zm0 0v7h7M8 13h8m-8 4h6"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M6 15c0-2.5 5-2.5 5 0m3-5h4m-4 4h4"/>',
  archive: '<path d="M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9M3 4h18v5H3zM10 13h4"/>',
  extract: '<path d="m12 11 4 4m-4-4-4 4m4-4v9M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4m-1 3 2 4v3H3v-3l2-4"/>',
  file: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10zm0 0v7h7"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>', right: '<path d="m9 18 6-6-6-6"/>', left: '<path d="m15 18-6-6 6-6"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  more: '<circle cx="5" cy="12" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="19" cy="12" r="1.1"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>', upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  down: '<path d="M12 4v12m-5-5 5 5 5-5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  camera: '<path d="M5 6h3l1.5-2h5L16 6h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3.4"/>',
  moon: '<path d="M20 15.2A8.6 8.6 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2z"/>', check: '<path d="m5 12 4 4L19 6"/>',
  bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M15 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/>',
  print: '<path d="M6 9V3h12v6M6 17H4V9h16v8h-2M6 15h12v6H6zM15 12h2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>', play: '<path d="m8 5 11 7-11 7z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>',
  share: '<circle cx="5" cy="12" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="m7 11 9-5m-9 7 9 5"/>'
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || icons.file) + '</svg>';
const tile = name => '<span class="icon-tile" aria-hidden="true">' + icon(name) + '</span>';
const btn = (text, data, kind = "secondary", glyph = "") => '<button type="button" class="btn ' +
  kind + '" ' + data + '>' + (glyph ? icon(glyph) : "") + escapeHtml(text) + '</button>';
const iconButton = (label, glyph, attrs = "") => '<button type="button" class="icon-btn" aria-label="' +
  escapeHtml(label) + '" title="' + escapeHtml(label) + '" ' + attrs + '>' + icon(glyph) + '</button>';

const main = $("#main");
const dialog = $("#dialog");
const routes = [["home", "Home", "home"], ["files", "Files", "folder"], ["create", "Create", "plus"], ["tools", "Tools", "tools"], ["ai", "AI", "sparkle"]];
const staticPlans = [
  { key: "free", name: "Free", monthly: "₹0", yearly: "₹0", credits: 50, file_limit: 5, storage_gb: 1, ads: true },
  { key: "plus", name: "Plus", monthly: "₹149", yearly: "₹999", credits: 500, file_limit: 50, storage_gb: 5, ads: false },
  { key: "pro", name: "Pro", monthly: "₹299", yearly: "₹2,499", credits: 2000, file_limit: 200, storage_gb: 25, ads: false },
  { key: "business", name: "Business", monthly: "₹999/user", yearly: "₹8,999/user", credits: 6000, file_limit: 500, storage_gb: 100, ads: false }
];
const state = {
  route: "home", docs: [], tool: null, files: [], result: null, running: null, reader: null, lastTools: [],
  toolsFilter: "All", fileFilter: "All", sort: "Recent", presets: [], history: [],
  theme: "system", endpoint: "", token: "", account: null, plans: staticPlans, localAd: false,
  adSeen: new Map(), adCache: new Map(), urls: new Set(), nativeJob: null
};
let pickHandler;
let closeDialog;
let toastTimer;
let viewToken = 0;
const dateFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const navMarkup = routes.map(([route, label, glyph]) => '<button class="nav-item" type="button" data-route="' + route +
  '"><span>' + icon(glyph) + '</span><span>' + label + '</span></button>').join("");
$(".side-nav").innerHTML = navMarkup;
$(".bottom-nav").innerHTML = navMarkup;
$$("[data-icon]").forEach(node => { node.innerHTML = icon(node.dataset.icon); });
if (!/Mac|iPhone|iPad/i.test(navigator.platform)) $(".search-trigger kbd").textContent = "Ctrl K";

function notice(text, error = false) {
  const node = $("#toast");
  node.textContent = text;
  node.classList.toggle("error", error);
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 4600);
}

function errorMessage(error) {
  return error?.name === "QuotaExceededError" ? "Device storage is full. Download the file or free some space." :
    error?.message || "Something interrupted the operation.";
}

function urlFor(blob) {
  const url = URL.createObjectURL(blob);
  state.urls.add(url);
  return url;
}

function releaseUrls() {
  state.urls.forEach(url => URL.revokeObjectURL(url));
  state.urls.clear();
}

function heading(title, subtitle = "", actions = "") {
  return '<div class="page-heading"><div><h1>' + title + '</h1>' + (subtitle ? '<p>' + subtitle + '</p>' : "") +
    '</div>' + actions + '</div>';
}

function section(title, body, action = "", sub = "") {
  return '<section class="section"><div class="section-header"><div><h2>' + title + '</h2>' +
    (sub ? '<p>' + sub + '</p>' : "") + '</div>' + action + '</div>' + body + '</section>';
}

function updateAccount() {
  const plan = state.plans.find(item => item.key === state.account?.plan) || state.plans[0];
  $(".account-text small").textContent = plan.name + " plan";
  return plan;
}

async function refreshDocs() { state.docs = await Workspace.list(); }
const activeDocs = () => state.docs.filter(row => !row.deleted);
const recentDocs = () => activeDocs().slice().sort((a, b) => (b.opened || b.created) - (a.opened || a.created));
const byId = id => state.docs.find(row => row.id === id);
const safeId = id => escapeHtml(id);
const typeName = file => ({ pdf: "PDF document", image: "Image", text: "Text document", zip: "ZIP archive", file: "File" })[Engine.fileKind(file)];
const fileIcon = file => ({ pdf: "write", image: "image", text: "write", zip: "archive", file: "file" })[Engine.fileKind(file)];

function fileTable(rows, message = "No documents here yet.", addSample = false) {
  if (!rows.length) return '<div class="files-panel empty">' + tile("folder") +
    '<div><h3>' + escapeHtml(message) + '</h3><p>Import a file or create a new document.</p></div>' +
    (addSample ? btn("Open sample", 'data-action="sample"', "secondary") : "") + '</div>';
  const rowMarkup = rows.map(row => {
    const id = safeId(row.id);
    const favorite = iconButton(row.favorite ? "Remove favorite" : "Add favorite", "star", 'data-action="favorite" data-id="' + id +
      '" aria-pressed="' + row.favorite + '"');
    const label = row.folder ? typeName(row) + " · " + row.folder : typeName(row);
    return '<div class="file-row"><button class="file-name" data-action="' + (row.deleted ? "file-menu" : "open-file") +
      '" data-id="' + id + '">' + tile(fileIcon(row)) + '<span><strong>' + escapeHtml(row.name) + '</strong><small>' +
      escapeHtml(label) + '</small></span></button><span class="file-table-cell">' + dateFormat.format(row.opened || row.created) +
      '</span><span class="file-table-cell">' + Engine.inputLabel(row) + '</span><span class="file-actions">' +
      (row.deleted ? "" : favorite) + iconButton("File actions for " + row.name, "more", 'data-action="file-menu" data-id="' + id + '"') +
      '</span></div>';
  }).join("");
  return '<div class="files-panel"><div class="file-table-head" aria-hidden="true"><span>Name</span><span>Last opened</span>' +
    '<span>Size</span><span></span></div>' + rowMarkup + '</div>';
}

function toolCard(definition) {
  return '<button type="button" class="tool-card" data-tool="' + definition.key + '">' + tile(definition.icon) +
    '<span><strong>' + definition.title + '</strong><small>' + definition.description + '</small></span>' + icon("right") +
    '</button>';
}

function cards(tools, quick = false) {
  return '<div class="tool-grid' + (quick ? " quick-grid" : "") + '">' + tools.map(toolCard).join("") + '</div>';
}

function home() {
  const recent = recentDocs();
  const favorites = recent.filter(row => row.favorite).slice(0, 4);
  const reading = recent.find(row => row.position > 1 && Engine.fileKind(row) === "pdf");
  const used = state.lastTools.map(key => Tools.byKey[key]).filter(Boolean);
  const graphic = '<div class="paper-scene" aria-hidden="true"><div class="paper back"></div><div class="paper middle"></div>' +
    '<div class="paper front"><span>' + icon("file") + '</span><span></span><span></span><span></span><span></span></div>' +
    '<div class="paper-chip">' + icon("check") + '</div></div>';
  main.innerHTML = heading("Workspace", "Your files, scans and tools.") +
    '<section class="hero"><div class="hero-copy"><h2>Everything documents.<br>One place.</h2>' +
    '<p>Scan, convert and organize your documents on this device.</p><div class="hero-actions">' +
    btn("Open a file", 'data-action="import-open"', "primary", "folder") +
    btn("Scan document", 'data-tool="scan"', "secondary", "scan") + '</div></div>' + graphic + '</section>' +
    section("Quick actions", cards(Tools.quick.map(key => Tools.byKey[key]), true), btn("All tools", 'data-route="tools"', "text", "arrow")) +
    (reading ? section("Continue reading", fileTable([reading]), '<span class="pill">Page ' + reading.position + '</span>') : "") +
    section("Recent documents", fileTable(recent.slice(0, 4), "Your documents start here", true),
      recent.length ? btn("View all", 'data-route="files"', "text", "arrow") : "") +
    (favorites.length ? section("Favorites", fileTable(favorites)) : "") +
    (used.length ? section("Recently used tools", cards(used)) : "") +
    '<div data-placement="home"></div>';
  void placeAd("home");
}

function filesPage() {
  let rows = state.fileFilter === "Bin" ? state.docs.filter(row => row.deleted) : activeDocs();
  if (state.fileFilter === "Favorites") rows = rows.filter(row => row.favorite);
  if (state.fileFilter === "PDFs") rows = rows.filter(row => Engine.fileKind(row) === "pdf");
  if (state.fileFilter === "Images") rows = rows.filter(row => Engine.fileKind(row) === "image");
  if (state.fileFilter.startsWith("Folder · ")) rows = rows.filter(row => row.folder === state.fileFilter.slice(9));
  const sorter = { Recent: (a, b) => (b.opened || b.created) - (a.opened || a.created),
    Name: (a, b) => a.name.localeCompare(b.name), Size: (a, b) => b.size - a.size };
  rows.sort(sorter[state.sort]);
  const folders = [...new Set(activeDocs().map(row => row.folder).filter(Boolean))].sort().map(folder => "Folder · " + folder);
  main.innerHTML = heading("Files", "Manage your document library.", btn("Import files", 'data-action="import"', "primary", "upload")) +
    '<div class="group-toolbar between"><div class="tabs" aria-label="File filters">' +
    ["All", "Favorites", "PDFs", "Images", "Bin", ...folders].map(value => chip(value, state.fileFilter, "file-filter")).join("") +
    '</div><label class="label">Sort by<select id="file-sort">' +
    Object.keys(sorter).map(value => '<option' + (value === state.sort ? " selected" : "") + '>' + value + '</option>').join("") +
    '</select></label></div>' + fileTable(rows, state.fileFilter === "Bin" ? "Your bin is empty" : "No documents to show", state.fileFilter === "All");
  $("#file-sort").onchange = event => { state.sort = event.target.value; filesPage(); };
}

function chip(value, selected, action) {
  return '<button class="chip" type="button" data-action="' + action + '" data-value="' +
    escapeHtml(value) + '" aria-pressed="' + (selected === value) + '">' + escapeHtml(value) + '</button>';
}

function createPage() {
  main.innerHTML = heading("Create", "Make a scan, PDF or text document.") + cards(Tools.create.map(key => Tools.byKey[key])) +
    section("Workflow presets", workflowCards());
}

function workflowCards() {
  return '<div class="tool-grid">' + [...Tools.presets, ...state.presets].map(item => '<button class="tool-card" data-action="preset" data-id="' +
    escapeHtml(item.id) + '">' + tile("play") + '<span><strong>' + escapeHtml(item.title) + '</strong><small>' +
    escapeHtml(item.description || Tools.byKey[item.tool]?.title || "Saved workflow") + '</small></span>' + icon("right") + '</button>').join("") +
    '</div>';
}

function toolsPage() {
  const groups = [...new Set(Tools.list.map(definition => definition.group))];
  main.innerHTML = heading("Tools", "Choose an offline document tool.") +
    '<div class="group-toolbar tabs" aria-label="Tool categories">' +
    ["All", ...groups, "Workflows"].map(value => chip(value, state.toolsFilter, "tool-filter")).join("") + '</div>' +
    (state.toolsFilter === "Workflows" ? workflowCards() : groups.filter(group => state.toolsFilter === "All" || group === state.toolsFilter)
      .map((group, index) => section(group, cards(Tools.list.filter(definition => definition.group === group))) +
        (index === 0 ? '<div data-placement="tools"></div>' : "")).join(""));
  void placeAd("tools");
}

function setRoute(route, payload) {
  viewToken += 1;
  if (state.running) { state.running.abort(); state.running = null; }
  if (state.reader) {
    state.reader.abort.abort();
    state.reader.observe?.disconnect();
    if (state.reader.pdf) void state.reader.pdf.destroy().catch(() => {});
    state.reader = null;
  }
  if (dialog.open) closePopup();
  releaseUrls();
  state.route = route;
  state.tool = null;
  state.files = [];
  state.result = null;
  const current = route === "tool" ? "tools" : route === "reader" ? "files" : route === "workflow" ? "ai" : route;
  $$(".nav-item").forEach(node => node.dataset.route === current ?
    node.setAttribute("aria-current", "page") : node.removeAttribute("aria-current"));
  if (route === "home") home();
  if (route === "files") filesPage();
  if (route === "create") createPage();
  if (route === "tools") toolsPage();
  if (route === "ai") aiPage();
  if (route === "settings") settingsPage();
  if (route === "workflow") agentPage();
  if (route === "tool") openTool(payload);
  if (route === "reader") void openDocument(payload);
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

function rerender() {
  if (state.route === "home") home();
  if (state.route === "files") filesPage();
  if (state.route === "create") createPage();
  if (state.route === "tools") toolsPage();
}

function setupDialog(title, body, onClose) {
  if (dialog.open) closePopup();
  closeDialog = onClose;
  dialog.innerHTML = '<div class="dialog-head"><h2>' + escapeHtml(title) + '</h2>' +
    iconButton("Close", "x", 'data-action="close-dialog"') + '</div>' + body;
  dialog.showModal();
}

dialog.addEventListener("close", () => {
  if (dialog.open) return;
  const callback = closeDialog;
  closeDialog = null;
  callback?.();
});

function promptField(title, message, options = {}) {
  return new Promise(resolve => {
    let value = null;
    setupDialog(title, '<form id="prompt-form" class="stack"><p class="status-note">' + escapeHtml(message) +
      '</p>' + (options.confirm ? "" : '<label class="label">' + escapeHtml(options.label || "Value") +
        '<input id="prompt-value" type="' + (options.password ? "password" : "text") +
        '" autocomplete="off" maxlength="' + (options.max || 150) + '" value="' + escapeHtml(options.value || "") + '" ' +
        (options.optional ? "" : "required") + '></label>') + '<div class="inline"><button class="btn primary" type="submit">' +
      escapeHtml(options.button || "Continue") + '</button>' + btn("Cancel", 'data-action="close-dialog"') + '</div></form>',
      () => resolve(value));
    $("#prompt-form").onsubmit = event => {
      event.preventDefault();
      value = options.confirm ? true : options.password ? $("#prompt-value").value : $("#prompt-value").value.trim();
      closePopup();
    };
  });
}

function askPassword(reason) {
  return promptField("Unlock PDF", reason === 2 ? "That password did not open the document." : "Enter the document password to open it.",
    { label: "Password", password: true, max: 256, button: "Unlock" });
}

function pick(accept, multiple, callback) {
  const input = $("#file-input");
  input.accept = accept;
  input.multiple = multiple;
  input.value = "";
  pickHandler = callback;
  input.click();
}

$("#file-input").addEventListener("change", event => {
  const files = [...event.target.files];
  const callback = pickHandler;
  pickHandler = null;
  event.target.value = "";
  if (files.length && callback) void Promise.resolve(callback(files)).catch(error => notice(errorMessage(error), true));
});

$("#camera-input").addEventListener("change", event => {
  const files = [...event.target.files];
  event.target.value = "";
  if (files.length && state.route === "tool" && state.tool?.camera) addInputs(files);
});

async function importFiles(files, open) {
  const accepted = files.slice(0, 25);
  let count = 0, failures = 0, first;
  for (const file of accepted) {
    try {
      const { row, duplicate } = await Workspace.add(file, file.name);
      first ||= row;
      if (!duplicate) count += 1;
    } catch { failures += 1; }
  }
  await refreshDocs();
  if (first && open && accepted.length === 1) setRoute("reader", first);
  else rerender();
  notice(count + " imported" + (failures ? ", " + failures + " could not be added" : "") +
    (files.length > accepted.length ? " · 25 files per import." : "."),
    failures === accepted.length);
}

async function sampleDocument() {
  const { row } = await Workspace.add(new Blob([Engine.resourceBytes("sample")], { type: "application/pdf" }), "Getting started with Docsy.pdf");
  await refreshDocs();
  setRoute("reader", row);
}

function fieldMarkup(field) {
  const key = escapeHtml(field.key);
  const value = escapeHtml(field.value);
  let entry;
  if (field.type === "select") entry = '<select name="' + key + '">' + field.values.map(([id, label]) =>
    '<option value="' + escapeHtml(id) + '"' + (id === field.value ? " selected" : "") + '>' + escapeHtml(label) + '</option>').join("") + '</select>';
  else if (field.type === "checkbox") entry = '<input type="checkbox" name="' + key + '"' + (field.value ? " checked" : "") + '>';
  else if (field.type === "textarea") entry = '<textarea name="' + key + '" maxlength="160000" placeholder="' +
    escapeHtml(field.placeholder || "") + '">' + value + '</textarea>';
  else if (field.type === "signature") return '<div class="label wide" data-field="' + key + '"><span>' + field.label +
    '</span><canvas class="signature" width="680" height="240" id="signature"></canvas>' +
    btn("Clear signature", 'data-action="clear-signature"', "text") + '</div>';
  else entry = '<input type="' + field.type + '" name="' + key + '"' +
    (field.type === "file" ? ' accept="' + field.accept + '"' : ' value="' + value + '"') +
    (field.type === "number" ? ' min="' + field.min + '" max="' + field.max + '" step="any"' : "") +
    (field.type === "text" ? ' maxlength="' + (field.key === "pages" ? 3000 : 160) + '"' : "") +
    (field.type === "password" ? ' maxlength="128" autocomplete="off"' : "") + '>';
  return '<label class="label' + (field.wide ? " wide" : "") + '" data-field="' + key + '">' +
    (field.type === "checkbox" ? entry : "") + '<span>' + field.label + '</span>' + (field.type !== "checkbox" ? entry : "") +
    (field.tip ? '<small class="label-tip">' + field.tip + '</small>' : "") + '</label>';
}

function selectionCap(definition) {
  if (definition.max !== 5) return definition.max;
  return Math.min(100, updateAccount().file_limit);
}

function openTool(payload) {
  const definition = Tools.byKey[payload.key];
  if (!definition) { setRoute("tools"); return; }
  state.tool = definition;
  main.innerHTML = '<button class="back" data-route="tools">' + icon("left") + 'All tools</button>' +
    heading(definition.title, definition.description) +
    '<div class="tool-page"><div class="stack"><section class="panel" id="input-panel" aria-label="Input files">' +
    '<h2>Input files</h2>' + (definition.details ? '<p>' + definition.details + '</p>' : "") +
    '<div class="dropzone" id="dropzone">' + tile(definition.camera ? "scan" : "upload") + '<div class="inline">' +
    btn("Choose files", 'data-action="tool-pick"', "secondary", "folder") +
    (definition.camera ? btn("Use camera", 'data-action="camera"', "primary", "camera") : "") +
    '</div><p>Drop files here or choose from your workspace.</p>' +
    btn("From workspace", 'data-action="tool-workspace"', "text") + '</div><ul class="selection" id="selection"></ul></section>' +
    '<section class="panel stack" id="region-panel" hidden><div class="inline between"><h3>Area on first selected page</h3>' +
    btn("Load input preview", 'data-action="input-preview"', "text") + '</div><p id="region-message">Drag a rectangle on the preview or enter percentages.</p>' +
    '<div id="region-image"></div></section>' +
    '<section class="panel stack" id="tool-result" hidden aria-live="polite"></section></div>' +
    '<form class="panel stack" id="tool-form"><h2>Options</h2><div class="form-grid">' +
    [...definition.fields, ...(definition.noName ? [] : [{ key: "name", type: "text", label: "Output filename", wide: true }])]
      .map(fieldMarkup).join("") + '</div><p id="tool-mode-note" class="notice" hidden></p>' +
    '<p id="tool-error" class="form-message error" role="alert" hidden></p>' +
    '<div class="stack" id="tool-progress" hidden><progress max="1" value="0"></progress><span class="status-note" role="status"></span></div>' +
    '<div class="inline"><button class="btn primary" id="tool-run" type="submit">' + escapeHtml(definition.action) + '</button>' +
    btn("Cancel", 'data-action="cancel-processing" id="tool-cancel" hidden') +
    (definition.key === "pdf-secure" ? "" : btn("Save as preset", 'data-action="save-preset"', "text")) + '</div></form></div>';
  const form = $("#tool-form");
  for (const [key, value] of Object.entries(payload.options || {})) {
    const element = form.elements.namedItem(key);
    if (!element || element.type === "file") continue;
    if (element.type === "checkbox") element.checked = Boolean(value);
    else element.value = value;
  }
  form.oninput = syncFields;
  form.onsubmit = event => { event.preventDefault(); void runTool(); };
  setupDropzone();
  setupSignature();
  if (payload.files?.length) addInputs(payload.files);
  else { syncFields(); drawSelection(); }
}

function optionsFrom(form) {
  const options = { hasPdf: Boolean(state.files[0] && Engine.fileKind(state.files[0]) === "pdf") };
  for (const element of form.elements) {
    if (!element.name || element.type === "file" || element.disabled) continue;
    options[element.name] = element.type === "checkbox" ? element.checked : element.value;
  }
  return options;
}

function syncFields() {
  const form = $("#tool-form");
  if (!form || !state.tool) return;
  // Read current values for conditional display, including fields hidden by the prior selection.
  const values = { hasPdf: Boolean(state.files[0] && Engine.fileKind(state.files[0]) === "pdf") };
  for (const element of form.elements) {
    if (!element.name || element.type === "file") continue;
    values[element.name] = element.type === "checkbox" ? element.checked : element.value;
  }
  for (const field of state.tool.fields) {
    const group = $('[data-field="' + field.key + '"]', form);
    const available = !field.when || Boolean(field.when(values));
    group.hidden = !available;
    const control = form.elements.namedItem(field.key);
    if (control) control.disabled = !available || Boolean(state.running);
  }
  const note = state.tool.formatNotice?.(values) || state.tool.changes?.[values.mode] || "";
  const message = $("#tool-mode-note");
  message.textContent = note;
  message.hidden = !note;
  const region = state.tool.key === "pdf-redact" || state.tool.key === "pdf-organize" && values.mode === "crop" ||
    state.tool.key === "image-edit" && ["crop", "blur", "pixelate", "redact"].includes(values.effect);
  const regionPanel = $("#region-panel");
  regionPanel.hidden = !region || !state.files.length;
  if (region && state.files.length && $("#region-frame")) drawRegion(values);
}

function setToolError(message) {
  const output = $("#tool-error");
  if (!output) return;
  output.hidden = !message;
  output.textContent = message;
}

function addInputs(files) {
  const definition = state.tool;
  if (!definition || state.running) return;
  const cap = selectionCap(definition);
  const current = cap === 1 ? [] : [...state.files];
  let size = current.reduce((total, file) => total + file.size, 0);
  const before = current.length;
  const invalid = [];
  for (const file of files) {
    try {
      if (current.length === cap) throw new Error("Up to " + cap + " files can be selected for this operation.");
      Engine.checkFile(file);
      if (size + file.size > 160 * 1024 * 1024) throw new Error("Select no more than 160 MB at once.");
      if (definition.kinds && !definition.kinds.includes(Engine.fileKind(file))) throw new Error("Select a supported file type.");
      if (current.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified)) continue;
      current.push(file);
      size += file.size;
    } catch (error) { invalid.push(errorMessage(error)); }
  }
  if (cap !== 1 || current.length > before) state.files = current;
  if (invalid.length) setToolError([...new Set(invalid)].join(" "));
  else setToolError("");
  $("#region-image").replaceChildren();
  drawSelection();
  syncFields();
}

function drawSelection() {
  const list = $("#selection");
  if (!list) return;
  list.innerHTML = state.files.map((file, index) => '<li draggable="true" data-index="' + index + '"><span>' +
    escapeHtml(file.name) + '<small>' + Engine.inputLabel(file) + '</small></span><div class="inline">' +
    (index > 0 ? iconButton("Move up", "left", 'data-action="move-input" data-index="' + index + '" data-value="-1"') : "") +
    (index < state.files.length - 1 ? iconButton("Move down", "right", 'data-action="move-input" data-index="' + index + '" data-value="1"') : "") +
    iconButton("Remove from selection", "x", 'data-action="remove-input" data-index="' + index + '"') + '</div></li>').join("");
  let dragging = -1;
  list.ondragstart = event => {
    const row = event.target.closest("li");
    if (!row) return;
    dragging = Number(row.dataset.index);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("application/x-docsy-order", String(dragging));
  };
  list.ondragover = event => {
    const row = event.target.closest("li");
    if (dragging < 0 || !row) return;
    event.preventDefault();
    $$(".drag-target", list).forEach(node => node.classList.remove("drag-target"));
    row.classList.add("drag-target");
  };
  list.ondragend = () => {
    dragging = -1;
    $$(".drag-target", list).forEach(node => node.classList.remove("drag-target"));
  };
  list.ondrop = event => {
    const row = event.target.closest("li");
    if (dragging < 0 || !row) return;
    event.preventDefault();
    reorder(dragging, Number(row.dataset.index));
    dragging = -1;
  };
}

function reorder(from, to) {
  if (state.running || from === to || to < 0 || to >= state.files.length) return;
  const [item] = state.files.splice(from, 1);
  state.files.splice(to, 0, item);
  $("#region-image").replaceChildren();
  drawSelection();
  syncFields();
}

function setupDropzone() {
  const target = $("#dropzone");
  for (const event of ["dragover", "dragenter"]) target.addEventListener(event, e => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    target.classList.add("dragging");
  });
  target.addEventListener("dragleave", e => {
    if (!target.contains(e.relatedTarget)) target.classList.remove("dragging");
  });
  target.addEventListener("drop", e => {
    e.preventDefault();
    target.classList.remove("dragging");
    if (e.dataTransfer.files.length) addInputs([...e.dataTransfer.files]);
  });
}

function setupSignature() {
  const surface = $("#signature");
  if (!surface) return;
  const context = surface.getContext("2d");
  context.strokeStyle = "#142952";
  context.lineWidth = 4;
  context.lineCap = "round";
  let pointer = null;
  const coordinate = event => {
    const rect = surface.getBoundingClientRect();
    return [(event.clientX - rect.left) * surface.width / rect.width, (event.clientY - rect.top) * surface.height / rect.height];
  };
  surface.onpointerdown = event => {
    pointer = event.pointerId;
    surface.setPointerCapture(pointer);
    context.beginPath();
    context.moveTo(...coordinate(event));
  };
  surface.onpointermove = event => {
    if (pointer !== event.pointerId) return;
    context.lineTo(...coordinate(event));
    context.stroke();
    surface.dataset.marked = "yes";
  };
  surface.onpointerup = surface.onpointercancel = () => { pointer = null; };
}

function drawRegion(values) {
  const overlay = $("#region-overlay");
  if (!overlay) return;
  const left = Number(values.x);
  const top = Number(values.y);
  const width = Number(values.widthPct);
  const height = Number(values.heightPct);
  const valid = [left, top, width, height].every(Number.isFinite) && left + width <= 100.01 && top + height <= 100.01;
  overlay.hidden = !valid;
  if (!valid) return;
  Object.assign(overlay.style, { left: left + "%", top: top + "%", width: width + "%", height: height + "%" });
}

async function renderInputArea() {
  const form = $("#tool-form");
  const target = $("#region-image");
  const message = $("#region-message");
  const [file] = state.files;
  const token = viewToken;
  if (!file || !form || state.running) return;
  target.replaceChildren();
  message.textContent = "Loading input preview…";
  try {
    let canvas, index = 0;
    const options = optionsFrom(form);
    if (Engine.fileKind(file) === "pdf") {
      const pdf = await Engine.openPdf(file, askPassword);
      try {
        index = Engine.pageIndices(options.pages, pdf.numPages)[0];
        const rotation = state.tool?.key === "pdf-organize" ? 0 : undefined;
        ({ canvas } = await Engine.renderPage(pdf, index, 950, undefined, rotation));
      } finally { await pdf.destroy(); }
    } else canvas = await Engine.readImage(file, 950);
    if (viewToken !== token || target !== $("#region-image") || file !== state.files[0]) return;
    const frame = document.createElement("div");
    frame.id = "region-frame";
    target.append(frame);
    const overlay = document.createElement("div");
    overlay.id = "region-overlay";
    frame.append(canvas, overlay);
    drawRegion(options);
    message.textContent = "Drag to select an area on " + (Engine.fileKind(file) === "pdf" ? "page " + (index + 1) : "the first image") + ".";
    let first;
    function point(event) {
      const bounds = frame.getBoundingClientRect();
      return [Math.max(0, Math.min(100, 100 * (event.clientX - bounds.left) / bounds.width)),
        Math.max(0, Math.min(100, 100 * (event.clientY - bounds.top) / bounds.height))];
    }
    frame.onpointerdown = event => { first = point(event); frame.setPointerCapture(event.pointerId); };
    frame.onpointermove = event => {
      if (!first) return;
      const [x, y] = point(event);
      const left = Math.min(first[0], x);
      const top = Math.min(first[1], y);
      const values = { x: left, y: top, widthPct: Math.abs(x - first[0]), heightPct: Math.abs(y - first[1]) };
      for (const [key, value] of Object.entries(values)) form.elements.namedItem(key).value = (Math.floor(value * 100) / 100).toString();
      drawRegion(values);
    };
    frame.onpointerup = frame.onpointercancel = () => { first = null; };
  } catch (error) { if (viewToken === token) message.textContent = errorMessage(error); }
}

function chooseWorkspace(allowed, maximum, callback) {
  const rows = recentDocs().filter(row => !allowed || allowed.includes(Engine.fileKind(row)));
  setupDialog("Choose from workspace", '<form class="stack" id="choose-docs">' +
    (rows.length ? rows.map(row => '<label class="label"><input name="documents" type="checkbox" value="' + safeId(row.id) + '">' +
      escapeHtml(row.name) + '</label>').join("") : '<p class="status-note">Import a supported file to your workspace first.</p>') +
    '<p class="form-message error" id="choose-error" hidden></p><div class="inline">' +
    '<button class="btn primary" type="submit"' + (rows.length ? "" : " disabled") + '>Add selected</button></div></form>');
  $("#choose-docs").onsubmit = event => {
    event.preventDefault();
    const ids = new FormData(event.target).getAll("documents");
    if (!ids.length || ids.length > maximum) {
      $("#choose-error").hidden = false;
      $("#choose-error").textContent = "Select between 1 and " + maximum + " files.";
      return;
    }
    closePopup();
    callback(ids.map(id => Workspace.file(byId(id))));
  };
}

async function runTool() {
  const definition = state.tool;
  const form = $("#tool-form");
  if (!definition || !form || state.running) return;
  if (state.files.length < definition.min) {
    setToolError("Choose at least " + definition.min + (definition.min === 1 ? " file." : " files."));
    return;
  }
  if (!form.reportValidity()) return;
  const options = optionsFrom(form);
  if (definition.key === "image-edit" && options.effect === "key" && options.transparent && options.format === "jpg") {
    setToolError("Choose PNG or WebP for transparency."); return;
  }
  const files = [...state.files];
  const token = viewToken;
  const active = new AbortController();
  const extras = { model: form.elements.namedItem("model")?.files?.[0] };
  if (extras.model && extras.model.size > 35 * 1024 * 1024) { setToolError("Choose a traineddata file under 35 MB."); return; }
  setToolError("");
  state.running = active;
  state.result = null;
  $("#tool-result").hidden = true;
  $("#tool-result").replaceChildren();
  const progress = $("#tool-progress");
  progress.hidden = false;
  const bar = $("progress", progress);
  const status = $("span", progress);
  let last = 0;
  bar.value = 0;
  status.textContent = "Preparing files…";
  $("#tool-cancel").hidden = false;
  $("#tool-run").disabled = true;
  $$("input, textarea, select", form).forEach(node => { node.disabled = true; });
  try {
    const signature = $("#signature");
    if (options.mode === "draw-sign" && signature?.dataset.marked) {
      extras.signature = await new Promise(resolve => signature.toBlob(resolve, "image/png"));
    }
    const context = { signal: active.signal, password: askPassword, progress: (fraction, text) => {
      last = Math.max(last, fraction);
      bar.value = Math.min(.99, last);
      status.textContent = text;
    } };
    const result = await definition.run(files, options, context, extras);
    Engine.failIfCancelled(active.signal);
    if (token !== viewToken) return;
    bar.value = 1;
    state.result = result;
    state.lastTools = [definition.key, ...state.lastTools.filter(key => key !== definition.key)].slice(0, 4);
    state.history = [{ title: definition.title, at: Date.now(), file: result.name || (result.items.length + " files") }, ...state.history].slice(0, 20);
    await Promise.allSettled([Workspace.set("lastTools", state.lastTools), Workspace.set("history", state.history)]);
    if (token !== viewToken) return;
    await showResult(result);
  } catch (error) {
    if (token === viewToken) setToolError(errorMessage(error));
  } finally {
    if (token === viewToken) {
      state.running = null;
      $("#tool-cancel").hidden = true;
      $("#tool-run").disabled = false;
      progress.hidden = true;
      $$("input, textarea, select", form).forEach(node => { node.disabled = false; });
      $$('input[type="password"]', form).forEach(node => { node.value = ""; });
      syncFields();
      if (state.result && !["id", "exam", "pdf-redact", "pdf-secure"].includes(definition.key)) void placeAd("result");
    }
  }
}

async function showResult(result) {
  const panel = $("#tool-result");
  panel.hidden = false;
  if (result.items) {
    panel.innerHTML = '<h2>Extracted files</h2><p>' + escapeHtml(result.notice) + '</p>' +
      result.items.map((item, index) => '<div class="inline between"><span>' + escapeHtml(item.name) +
        '</span>' + btn("Export", 'data-action="export-item" data-index="' + index + '"', "secondary", "down") + '</div>').join("") +
      btn("Keep all in workspace", 'data-action="keep-all"', "primary", "folder") + '<div data-placement="result"></div>';
    return;
  }
  const metadata = [Engine.inputLabel(result.blob), result.pages ? result.pages + (result.pages === 1 ? " page" : " pages") : "",
    result.dimensions ? result.dimensions.join(" × ") + " px" : ""].filter(Boolean).join(" · ");
  panel.innerHTML = '<div><span class="pill">Ready to save</span><h2 style="margin-top:8px">' + escapeHtml(result.name) +
    '</h2><div class="result-meta">' + escapeHtml(metadata) + '</div></div>' +
    (result.notice ? '<p>' + escapeHtml(result.notice) + '</p>' : "") +
    '<div class="inline">' + btn("Save file", 'data-action="save-result"', "primary", "down") +
    btn("Keep in workspace", 'data-action="keep-result"', "secondary", "folder") +
    btn("Share", 'data-action="share-result"', "text", "share") + '</div><div class="result-preview"></div>' +
    '<div data-placement="result"></div>';
  const preview = $(".result-preview", panel);
  if (result.blob.type.startsWith("image/")) {
    const image = new Image();
    image.alt = "Processed image preview";
    image.src = urlFor(result.blob);
    preview.append(image);
  } else if (result.text !== undefined) {
    const node = document.createElement(result.editable ? "textarea" : "pre");
    node.textContent = result.text;
    if (result.editable) {
      node.id = "recognized-text";
      node.setAttribute("aria-label", "Recognized text");
      node.oninput = () => { result.text = node.value; result.blob = new Blob([node.value], { type: "text/plain" }); };
    }
    preview.append(node);
    if (result.previews) {
      const comparison = document.createElement("div");
      comparison.className = "comparison";
      for (const [index, page] of result.previews.images.entries()) {
        const box = document.createElement("div");
        const caption = document.createElement("p");
        caption.textContent = (index === 0 ? "Original" : "Revision") + " · Page " + result.previews.page;
        const image = new Image();
        image.alt = caption.textContent;
        image.src = urlFor(page);
        box.append(caption, image);
        comparison.append(box);
      }
      preview.append(comparison);
    }
  } else if (result.ext === "pdf") {
    try {
      const pdf = await Engine.openPdf(result.blob);
      try {
        const { canvas } = await Engine.renderPage(pdf, 0, 850);
        canvas.setAttribute("aria-label", "First page of output PDF");
        if (panel.isConnected) preview.append(canvas);
      } finally { await pdf.destroy(); }
    } catch { /* Export remains available when the preview cannot be rendered. */ }
  }
}

const nativePending = new Map();
const nativeEvents = new Map();
function nativeCall(operation, data) {
  const request = Workspace.id();
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      nativePending.delete(request);
      reject(new Error("Android did not respond to the file request."));
    }, 20000);
    nativePending.set(request, result => { clearTimeout(timeout); resolve(result); });
    try { window.DocsyNative.postMessage(JSON.stringify({ request, operation, data })); }
    catch (error) { clearTimeout(timeout); nativePending.delete(request); reject(error); }
  });
}

if (window.DocsyNative) {
  window.DocsyNative.onmessage = event => {
    const message = JSON.parse(event.data);
    const resolve = nativePending.get(message.request);
    nativePending.delete(message.request);
    resolve?.(message.ok);
  };
  window.DocsyAndroid = {
    theme: dark => { void nativeCall("theme", { dark }).catch(() => {}); },
    openExternal: url => { void nativeCall("external", { url }).catch(error => notice(errorMessage(error), true)); }
  };
}

window.docsyNativeEvent = event => nativeEvents.get(event.id)?.(event);

async function nativeTransfer(blob, name, action, options = {}, signal, progress = () => {}) {
  if (state.nativeJob) throw new Error("Finish the current Android file action first.");
  const id = Workspace.id();
  state.nativeJob = id;
  try {
    Engine.failIfCancelled(signal);
    const begin = { id, name, type: blob.type || "application/octet-stream", size: blob.size, action, ...options };
    if (!await nativeCall("begin", begin)) throw new Error("Android could not prepare this file.");
    for (let offset = 0; offset < blob.size; offset += 192 * 1024) {
      Engine.failIfCancelled(signal);
      const chunk = await Engine.blobBase64(blob.slice(offset, offset + 192 * 1024));
      if (!await nativeCall("append", { id, chunk })) throw new Error("Android could not write the file.");
      progress(Math.min(.9, (offset + 192 * 1024) / blob.size * .85), "Preparing PDF on Android");
    }
    let timeout;
    const completed = new Promise((resolve, reject) => {
      nativeEvents.set(id, resolve);
      timeout = setTimeout(() => reject(new Error("The Android action timed out.")), 120000);
    });
    try {
      if (!await nativeCall("finish", { id })) throw new Error("Android could not open the requested action.");
      const event = await completed;
      Engine.failIfCancelled(signal);
      if (!event.ok && event.message) throw new Error(event.message);
      return event;
    } finally { clearTimeout(timeout); nativeEvents.delete(id); }
  } catch (error) {
    void nativeCall("abort", { id }).catch(() => {});
    throw error;
  } finally { if (state.nativeJob === id) state.nativeJob = null; }
}

function exportViaAndroid(blob, name, action) {
  if (!window.DocsyNative) return false;
  void nativeTransfer(blob, name, action).then(event => {
    if (event.message) notice(event.message);
  }).catch(error => notice(errorMessage(error), true));
  return true;
}

window.docsySecurePdf = async (file, options, context) => {
  const name = Engine.outputName(options.name, Engine.basename(file.name) + (options.mode === "protect" ? " - locked" : " - unlocked"), "pdf");
  const pdf = new Blob([file], { type: Engine.mime.pdf });
  if (!options.password) throw new Error("Enter the PDF password.");
  const event = await nativeTransfer(pdf, name, options.mode, { password: options.password, owner: options.owner || "" }, context.signal, context.progress);
  const url = new URL(event.url);
  if (url.origin !== location.origin || !url.pathname.startsWith("/incoming/")) throw new Error("Android did not return an output file.");
  const response = await fetch(url, { credentials: "omit", cache: "no-store", signal: context.signal });
  if (!response.ok) throw new Error("Android could not open the prepared copy.");
  return Engine.buildOutput(await response.blob(), "pdf", name, "Docsy PDF");
};

function saveFile(blob, name) {
  if (exportViaAndroid(blob, name, "save")) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function shareFile(blob, name) {
  if (exportViaAndroid(blob, name, "share")) return;
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); }
    catch (error) { if (error.name !== "AbortError") notice(errorMessage(error), true); }
  } else {
    saveFile(blob, name);
    notice("File downloaded. Share it from your downloads.");
  }
}

async function keepOutput(result, quiet = false) {
  const { duplicate } = await Workspace.add(result.blob, result.name);
  await refreshDocs();
  if (!quiet) notice(duplicate ? "This file is already in your workspace." : "Saved to your workspace.");
}

async function savePreset() {
  if (!state.tool || state.running) return;
  const tool = state.tool;
  const options = optionsFrom($("#tool-form"));
  delete options.note;
  delete options.content;
  const title = await promptField("Save workflow preset", "Save these options for another set of files.", {
    label: "Preset name", max: 55, value: tool.title, button: "Save preset"
  });
  if (!title) return;
  state.presets = [...state.presets.filter(item => item.title !== title), { id: Workspace.id(), title, tool: tool.key, options }].slice(-25);
  await Workspace.set("presets", state.presets);
  notice("Preset saved. Find it under Create or Tools.");
}

async function openDocument(documentRow) {
  if (!documentRow) { setRoute("files"); return; }
  const row = documentRow;
  const file = Workspace.file(row);
  const token = viewToken;
  const reader = {
    row, file, index: Math.max(0, row.position - 1), mode: "single", zoom: 1, night: false, sequence: 0,
    abort: new AbortController()
  };
  state.reader = reader;
  const kind = Engine.fileKind(file);
  const bar = '<div class="inline">' +
    btn("Export", 'data-action="export-reader"', "secondary", "down") +
    btn("Share", 'data-action="share-reader"', "text", "share") + '</div>';
  main.innerHTML = '<button class="back" data-route="files">' + icon("left") + 'Files</button>' +
    heading(escapeHtml(row.name), escapeHtml(typeName(row) + " · " + Engine.inputLabel(file)), bar) +
    '<div id="reader-pdf-controls"></div><div class="reader-view" id="reader-view" aria-live="off"><p class="status-note">Opening document…</p></div>';
  if (byId(row.id)) void Workspace.change(row.id, { opened: Date.now() }).then(refreshDocs).catch(() => {});
  const view = $("#reader-view");
  try {
    if (kind === "pdf") {
      const pdf = await Engine.openPdf(file, askPassword, reader.abort.signal);
      if (token !== viewToken) { await pdf.destroy(); return; }
      reader.pdf = pdf;
      reader.index = Math.max(0, Math.min(reader.index, pdf.numPages - 1));
      readerControls();
      await paintReader(true);
    } else if (kind === "image") {
      const canvas = await Engine.readImage(file, 1700);
      if (token !== viewToken) return;
      canvas.style.maxWidth = "100%";
      canvas.style.height = "auto";
      canvas.setAttribute("aria-label", escapeHtml(row.name));
      view.replaceChildren(canvas);
    } else if (kind === "text") {
      const text = await file.slice(0, 250000).text();
      if (token !== viewToken) return;
      const node = document.createElement("pre");
      node.className = "reader-text";
      node.textContent = text + (file.size > 250000 ? "\n\nPreview ends here." : "");
      view.replaceChildren(node);
    } else {
      view.innerHTML = '<p class="status-note">Export the file to open it in a compatible app.</p>';
    }
  } catch (error) {
    if (token === viewToken) { view.innerHTML = '<p class="status-note error">' + escapeHtml(errorMessage(error)) + '</p>'; }
  }
}

function readerControls() {
  const reader = state.reader;
  const { row, pdf } = reader;
  const shared = [
    iconButton("Previous page", "left", 'data-action="reader-prev" id="reader-prev"'),
    '<label class="inline"><input id="reader-position" aria-label="Page number" type="number" min="1" max="' + pdf.numPages +
      '" value="' + (reader.index + 1) + '"><span class="status-note">of ' + pdf.numPages + '</span></label>',
    iconButton("Next page", "right", 'data-action="reader-next" id="reader-next"'),
    iconButton("Find text", "search", 'data-action="reader-find"'),
    iconButton("Bookmark current page", "bookmark", 'data-action="reader-bookmark" id="reader-bookmark" aria-pressed="false"'),
    iconButton("Night reading", "moon", 'data-action="reader-night" id="reader-night" aria-pressed="false"')
  ].join("");
  const other = '<button class="btn secondary" type="button" data-action="reader-zoom-out" aria-label="Zoom out">−</button>' +
    '<span class="status-note" id="reader-scale">100%</span><button class="btn secondary" type="button" data-action="reader-zoom-in" aria-label="Zoom in">+</button>' +
    '<select id="reader-mode" aria-label="Reading mode" style="width:auto"><option value="single">Single page</option>' +
    '<option value="vertical">Continuous</option><option value="horizontal">Horizontal</option><option value="text">Selectable text</option></select>' +
    btn("Thumbnails", 'data-action="reader-thumbs"') +
    btn("Contents", 'data-action="reader-toc"') +
    (row.bookmark ? btn("Go to bookmark", 'data-action="reader-goto-bookmark"') : "") +
    (window.DocsyAndroid ? iconButton("Print PDF", "print", 'data-action="reader-print"') : btn("Print page", 'data-action="reader-print"', "text", "print"));
  $("#reader-pdf-controls").innerHTML = '<div class="reader-bar"><div class="inline">' + shared + '</div><div class="inline" style="margin-top:5px">' +
    other + '</div><form class="reader-search inline" id="reader-search" hidden><input id="reader-query" aria-label="Search PDF text" placeholder="Find in document" required>' +
    '<button class="btn primary" type="submit">Find</button><span class="status-note" id="reader-search-status" role="status"></span></form></div>';
  $("#reader-position").onchange = event => void setPage(Number(event.target.value) - 1);
  $("#reader-mode").value = reader.mode;
  $("#reader-mode").onchange = event => { reader.mode = event.target.value; void paintReader(true); };
  $("#reader-search").onsubmit = event => { event.preventDefault(); void findInPdf($("#reader-query").value); };
  syncReaderBar();
}

function syncReaderBar() {
  const reader = state.reader;
  if (!reader?.pdf || !$("#reader-position")) return;
  $("#reader-position").value = reader.index + 1;
  $("#reader-prev").disabled = reader.index <= 0;
  $("#reader-next").disabled = reader.index >= reader.pdf.numPages - 1;
  $("#reader-scale").textContent = Math.round(reader.zoom * 100) + "%";
  $("#reader-night").setAttribute("aria-pressed", String(reader.night));
  $("#reader-bookmark").setAttribute("aria-pressed", String(reader.row.bookmark === reader.index + 1));
  $("#reader-view").classList.toggle("night", reader.night);
}

async function persistReading(reader) {
  syncReaderBar();
  if (!byId(reader.row.id)) return;
  const position = reader.index + 1;
  if (reader.row.position === position) return;
  reader.row = { ...reader.row, position };
  try { await Workspace.change(reader.row.id, { position, opened: Date.now() }); await refreshDocs(); }
  catch { /* The open reader remains usable if device storage is full. */ }
}

async function setPage(index) {
  const reader = state.reader;
  if (!reader?.pdf || !Number.isFinite(index)) return;
  const newIndex = Math.min(reader.pdf.numPages - 1, Math.max(0, Math.floor(index)));
  reader.index = newIndex;
  void persistReading(reader);
  if (reader.mode === "vertical" || reader.mode === "horizontal") {
    const page = $('[data-reader-page="' + newIndex + '"]');
    if (page) { page.scrollIntoView({ block: "nearest", inline: "center" }); return; }
  }
  await paintReader(true);
}

async function paintReader(rebuild) {
  const reader = state.reader;
  const view = $("#reader-view");
  if (!reader?.pdf || !view) return;
  const sequence = ++reader.sequence;
  if (rebuild) {
    reader.observe?.disconnect();
    reader.observe = null;
    view.replaceChildren();
  }
  const current = () => reader === state.reader && sequence === reader.sequence && !reader.abort.signal.aborted;
  const maxSide = Math.max(600, Math.min(2200, Math.ceil(view.clientWidth * 1.22 * reader.zoom)));
  const presentation = reader.mode;
  try {
    view.dataset.mode = presentation;
    if (presentation === "text") {
      const content = await Engine.pageText(reader.pdf, reader.index);
      if (!current()) return;
      const node = document.createElement("pre");
      node.className = "reader-text";
      node.textContent = content || "This page has no selectable text. Use Recognize text for scanned pages.";
      view.replaceChildren(node);
      return;
    }
    if (presentation !== "single") {
      if (reader.pdf.numPages > 240) {
        reader.mode = "single";
        $("#reader-mode").value = reader.mode;
        notice("Continuous view supports up to 240 pages.", true);
        await paintReader(true);
        return;
      }
      const placeholders = [];
      const start = reader.index;
      for (let i = 0; i < reader.pdf.numPages; i += 1) {
        const item = document.createElement("div");
        item.className = "reader-page";
        item.dataset.readerPage = String(i);
        item.setAttribute("aria-label", "Page " + (i + 1));
        placeholders.push(item);
      }
      view.append(...placeholders);
      const pending = new Set();
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const item = entry.target;
          const index = Number(item.dataset.readerPage);
          if (!entry.isIntersecting || item.firstChild || pending.has(index) || !current()) continue;
          pending.add(index);
          void Engine.renderPage(reader.pdf, index, maxSide, reader.abort.signal).then(({ canvas }) => {
            if (!current()) return;
            canvas.style.width = "min(" + (canvas.width / 1.22) + "px, " + reader.zoom * 100 + "%)";
            item.append(canvas);
          }).catch(() => {
            if (current()) item.textContent = "This page could not be rendered.";
          }).finally(() => pending.delete(index));
        }
      }, { root: view, rootMargin: "140px", threshold: .01 });
      reader.observe = observer;
      placeholders.forEach(item => observer.observe(item));
      view.onscroll = () => {
        if (!current()) return;
        const edge = presentation === "horizontal" ? view.scrollLeft : view.scrollTop;
        const preceding = placeholders.filter(item => (presentation === "horizontal" ? item.offsetLeft : item.offsetTop) <= edge + 70);
        const index = Number(preceding.at(-1)?.dataset.readerPage || 0);
        if (reader.index !== index) { reader.index = index; void persistReading(reader); }
      };
      if (start > 0) {
        const item = placeholders[start];
        if (presentation === "horizontal") view.scrollLeft = item.offsetLeft;
        else view.scrollTop = item.offsetTop;
      }
      return;
    }
    view.onscroll = null;
    view.textContent = "Rendering page " + (reader.index + 1) + "…";
    const { canvas } = await Engine.renderPage(reader.pdf, reader.index, maxSide, reader.abort.signal);
    if (!current()) return;
    canvas.style.width = Math.min(canvas.width / 1.22, view.clientWidth * reader.zoom * .97) + "px";
    canvas.style.height = "auto";
    canvas.setAttribute("aria-label", "PDF page " + (reader.index + 1));
    view.replaceChildren(canvas);
  } catch (error) {
    if (current()) view.textContent = errorMessage(error);
  }
}

async function findInPdf(value) {
  const reader = state.reader;
  const status = $("#reader-search-status");
  if (!reader?.pdf || !status || !value.trim()) return;
  const needle = value.trim().toLowerCase();
  const query = reader.searchSequence = (reader.searchSequence || 0) + 1;
  try {
    if (reader.searchNeedle === needle && reader.hits?.length) {
      reader.hitIndex = (reader.hitIndex + 1) % reader.hits.length;
    } else {
      status.textContent = "Searching…";
      const hits = [];
      const cap = Math.min(reader.pdf.numPages, 300);
      for (let index = 0; index < cap; index += 1) {
        if (reader !== state.reader || query !== reader.searchSequence) return;
        const text = await Engine.pageText(reader.pdf, index);
        if (text.toLowerCase().includes(needle)) hits.push(index);
      }
      reader.searchNeedle = needle;
      reader.hits = hits;
      reader.hitIndex = 0;
    }
    if (reader !== state.reader || query !== reader.searchSequence) return;
    if (reader.hits.length) {
      status.textContent = (reader.hitIndex + 1) + " of " + reader.hits.length + " matching pages";
      await setPage(reader.hits[reader.hitIndex]);
    } else status.textContent = "No matching selectable text.";
  } catch (error) { if (reader === state.reader) status.textContent = errorMessage(error); }
}

async function readerThumbs() {
  const reader = state.reader;
  if (!reader?.pdf) return;
  const amount = Math.min(reader.pdf.numPages, 60);
  setupDialog("Page thumbnails", '<div class="thumb-grid">' + Array.from({ length: amount }, (_, i) =>
    '<button data-action="reader-jump" data-index="' + i + '"><span>Page ' + (i + 1) + '</span></button>').join("") +
    '</div>' + (amount < reader.pdf.numPages ? '<p class="status-note">Showing the first 60 pages.</p>' : ""));
  const grid = $(".thumb-grid", dialog);
  try {
    for (let i = 0; i < amount && grid.isConnected && dialog.open; i += 1) {
      const { canvas } = await Engine.renderPage(reader.pdf, i, 142, reader.abort.signal);
      grid.children[i].prepend(canvas);
    }
  } catch (error) { if (grid.isConnected && reader === state.reader) notice(errorMessage(error), true); }
}

async function readerToc() {
  const reader = state.reader;
  if (!reader?.pdf) return;
  setupDialog("Table of contents", '<div id="toc-list" class="search-list" aria-live="polite">Reading bookmarks…</div>');
  const output = $("#toc-list", dialog);
  try {
    const outline = await reader.pdf.getOutline();
    const rows = [];
    async function traverse(items, depth = 0) {
      for (const item of items || []) {
        if (rows.length >= 100) break;
        try {
          const dest = typeof item.dest === "string" ? await reader.pdf.getDestination(item.dest) : item.dest;
          if (Array.isArray(dest)) {
            const index = typeof dest[0] === "number" ? dest[0] : await reader.pdf.getPageIndex(dest[0]);
            rows.push({ title: item.title, index, depth });
          }
        } catch { /* Malformed destinations do not prevent reading other entries. */ }
        if (depth < 5) await traverse(item.items, depth + 1);
      }
    }
    await traverse(outline);
    if (!output.isConnected || reader !== state.reader) return;
    output.innerHTML = rows.length ? rows.map(row => '<button class="search-result" data-action="reader-jump" data-index="' +
      row.index + '" style="padding-left:' + (8 + row.depth * 10) + 'px">' + escapeHtml(row.title) + '</button>').join("") :
      '<p class="status-note">This PDF has no embedded table of contents.</p>';
  } catch (error) { if (output.isConnected) output.textContent = errorMessage(error); }
}

async function printReader() {
  const reader = state.reader;
  if (!reader?.pdf) return;
  if (exportViaAndroid(reader.file, reader.file.name, "print")) return;
  const { canvas } = await Engine.renderPage(reader.pdf, reader.index, 2300, reader.abort.signal);
  const printImage = document.createElement("img");
  printImage.className = "print-only";
  printImage.src = canvas.toDataURL("image/png");
  document.body.append(printImage);
  try { await printImage.decode(); window.print(); }
  finally { printImage.remove(); }
}

async function fileMenu(row) {
  if (!row) return;
  setupDialog(row.name, '<div class="stack"><p class="status-note">' + escapeHtml(typeName(row)) + ' · ' + Engine.inputLabel(row) + '</p>' +
    (row.deleted ? btn("Restore to workspace", 'data-action="restore-file" data-id="' + safeId(row.id) + '"', "primary") +
      btn("Delete permanently", 'data-action="erase-file" data-id="' + safeId(row.id) + '"', "secondary", "trash") :
      '<form class="stack" id="file-details"><label class="label">Name<input name="name" required maxlength="145" value="' +
      escapeHtml(row.name) + '"></label><label class="label">Folder<input name="folder" maxlength="60" placeholder="Leave empty for no folder" value="' +
      escapeHtml(row.folder) + '"></label><label class="label">Tags<input name="tags" maxlength="150" placeholder="Separate tags with commas" value="' +
      escapeHtml(row.tags.join(", ")) + '"></label><div class="inline"><button class="btn primary" type="submit">Save details</button>' +
      btn("Export", 'data-action="export-file" data-id="' + safeId(row.id) + '"', "secondary", "down") +
      btn("Share", 'data-action="share-file" data-id="' + safeId(row.id) + '"', "text", "share") + '</div></form>' +
      btn("Move to bin", 'data-action="trash-file" data-id="' + safeId(row.id) + '"', "text", "trash")) + '</div>');
  const form = $("#file-details");
  if (form) form.onsubmit = async event => {
    event.preventDefault();
    const values = new FormData(form);
    const name = String(values.get("name")).replace(/[\x00-\x1f\\/]/g, "_").trim();
    if (!name) { notice("Enter a file name.", true); return; }
    const folder = String(values.get("folder")).trim();
    const tags = [...new Set(String(values.get("tags")).split(",").map(tag => tag.trim()).filter(Boolean))].slice(0, 12);
    try {
      await Workspace.change(row.id, { name, folder, tags });
      closePopup();
      await refreshDocs();
      rerender();
      notice("File details saved.");
    } catch (error) { notice(errorMessage(error), true); }
  };
}

function searchDialog() {
  setupDialog("Search workspace", '<label class="label">Search<input id="global-query" placeholder="Documents, tags or tools" autocomplete="off"></label>' +
    '<div class="search-list" id="global-results" aria-live="polite"></div>');
  const query = $("#global-query");
  const matches = () => {
    const term = query.value.toLowerCase().trim();
    const rows = term ? activeDocs().filter(row => [row.name, row.folder, ...row.tags].some(value => value.toLowerCase().includes(term))).slice(0, 8) : recentDocs().slice(0, 4);
    const tools = term ? Tools.list.filter(item => (item.title + " " + item.description + " " + item.group).toLowerCase().includes(term)).slice(0, 8) : [];
    $("#global-results").innerHTML = rows.map(row => '<button class="search-result" data-action="open-file" data-id="' + safeId(row.id) + '">' +
      tile(fileIcon(row)) + escapeHtml(row.name) + '</button>').join("") +
      tools.map(item => '<button class="search-result" data-tool="' + item.key + '">' + tile(item.icon) + item.title + '</button>').join("") +
      (!rows.length && !tools.length ? '<p class="status-note">' + (term ? "No matching documents or tools." : "Search for a file or tool by name.") + '</p>' : "");
  };
  query.oninput = matches;
  matches();
  query.focus();
}

function apiRoot(input) {
  const url = new URL(input);
  const local = ["localhost", "127.0.0.1", "10.0.2.2"].includes(url.hostname);
  if (!(url.protocol === "https:" || local && url.protocol === "http:") || url.username || url.password || url.search || url.hash) {
    throw new Error("Enter an HTTPS server URL or a local development address.");
  }
  return url.href.replace(/\/+$/, "");
}

async function api(path, options = {}) {
  if (!state.endpoint) throw new Error("Connect a Docsy server in Settings.");
  const headers = { Accept: "application/json", ...options.headers };
  if (options.body) headers["Content-Type"] = "application/json";
  if (state.token) headers.Authorization = "Bearer " + state.token;
  const response = await fetch(state.endpoint + path, { ...options, headers, credentials: "omit",
    redirect: "error", cache: "no-store", referrerPolicy: "no-referrer", signal: options.signal || AbortSignal.timeout(25_000) });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(typeof result.detail === "string" ? result.detail : "The server returned status " + response.status + ".");
  }
  return response.status === 204 ? null : response.json();
}

async function refreshAccount() {
  if (!state.endpoint) return;
  const [plans, account] = await Promise.allSettled([
    api("/v1/plans"), state.token ? api("/v1/me") : Promise.resolve(null)
  ]);
  if (plans.status === "fulfilled" && Array.isArray(plans.value?.plans)) {
    state.plans = plans.value.plans;
    state.aiCosts = plans.value.ai_costs;
    state.aiConfigured = plans.value.xasri_ai_configured;
  }
  if (account.status === "fulfilled") state.account = account.value;
  updateAccount();
}

function settingsPage() {
  const account = state.account;
  const option = (value, label) => '<option value="' + value + '"' + (state.theme === value ? " selected" : "") + '>' + label + '</option>';
  const cards = state.plans.map(plan => '<div class="plan"><strong>Docsy ' + escapeHtml(plan.name) + '</strong><p class="price">' +
    escapeHtml(plan.monthly) + '</p><p>' + escapeHtml(plan.yearly) + ' yearly</p><p>' + plan.credits.toLocaleString("en-IN") +
    ' AI credits per month</p><p>' + plan.storage_gb + ' GB planned cloud storage</p><p>' + plan.file_limit +
    ' files per eligible batch</p><p>' + (plan.ads ? "Native sponsorships" : "Ad-free") + '</p></div>').join("");
  main.innerHTML = heading("Settings", "Manage appearance, account and plans.") +
    '<section class="panel stack"><div><h2>Appearance</h2><label class="label">Theme<select id="theme">' +
    option("system", "System default") + option("light", "Light") + option("dark", "Dark") +
    '</select></label></div><label class="label"><input type="checkbox" id="test-sponsored"' + (state.localAd ? " checked" : "") +
    '>Show local test campaign</label></section>' +
    '<section class="panel stack"><div><h2>Docsy server</h2><p>Connect an instance to use XASRI AI and see your plan.</p></div>' +
    '<form id="connection-form" class="inline"><label class="label" style="flex:1;min-width:220px">Server URL<input name="endpoint" ' +
    'placeholder="https://your-docsy-server.example" value="' + escapeHtml(state.endpoint) + '" maxlength="250"></label>' +
    '<button class="btn secondary" style="align-self:end" type="submit">Save connection</button></form>' +
    (account ? '<p>Signed in as <strong>' + escapeHtml(account.email) + '</strong> · ' + account.remaining + ' credits available this month.</p>' +
      '<div class="inline">' + btn("Sign out", 'data-action="logout"') + btn("Credit history", 'data-action="credit-history"', "text") + '</div>' :
      '<div class="inline">' + btn("Sign in", 'data-action="sign-in"', "primary") + btn("Create account", 'data-action="sign-up"', "text") + '</div>') +
    '<p id="connection-status" class="status-note" role="status"></p></section>' +
    '<section class="panel stack"><div><h2>Plans</h2><p>Proposed India pricing. Plan availability depends on your account and billing setup.</p></div><div class="plans">' +
    cards + '</div></section>' +
    '<section class="panel"><h2>Activity on this device</h2>' + (state.history.length ?
      '<ul class="selection">' + state.history.slice(0, 8).map(item => '<li><span>' + escapeHtml(item.title) + ' · ' +
        escapeHtml(item.file) + '</span><span>' + dateFormat.format(item.at) + '</span></li>').join("") + '</ul>' :
      '<p>Your recent processing jobs will appear here.</p>') + '</section>' +
    '<section class="panel">' + btn("Open-source notices", 'data-action="licenses"', "text") + '</section>';
  $("#theme").onchange = async event => {
    state.theme = event.target.value;
    applyTheme();
    await Workspace.set("theme", state.theme);
  };
  $("#test-sponsored").onchange = async event => {
    state.localAd = event.target.checked;
    state.adCache.clear();
    state.adSeen.clear();
    await Workspace.set("testSponsored", state.localAd);
  };
  $("#connection-form").onsubmit = async event => {
    event.preventDefault();
    const output = $("#connection-status");
    try {
      const input = new FormData(event.target).get("endpoint").trim();
      const next = input ? apiRoot(input) : "";
      if (state.endpoint !== next) {
        state.token = "";
        state.account = null;
        state.plans = staticPlans;
        state.adCache.clear();
        state.adSeen.clear();
      }
      state.endpoint = next;
      await Workspace.set("endpoint", state.endpoint);
      if (next) await api("/v1/plans");
      await refreshAccount();
      if (state.route === "settings") settingsPage();
      notice(next ? "Server connected." : "Server connection removed.");
    } catch (error) { output.textContent = errorMessage(error); output.classList.add("error"); updateAccount(); }
  };
}

function applyTheme() {
  const explicit = state.theme === "system" && typeof state.systemDark === "boolean"
    ? (state.systemDark ? "dark" : "light") : state.theme;
  if (explicit === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = explicit;
  if (window.DocsyAndroid?.theme) {
    const dark = explicit === "dark" || explicit === "system" && matchMedia("(prefers-color-scheme: dark)").matches;
    window.DocsyAndroid.theme(dark);
  }
}

window.docsySystemAppearance = dark => {
  state.systemDark = dark;
  if (state.theme === "system") applyTheme();
};

function authDialog(create) {
  if (!state.endpoint) {
    notice("Add a Docsy server URL in Settings first.", true);
    if (state.route !== "settings") setRoute("settings");
    return;
  }
  setupDialog(create ? "Create your Docsy account" : "Sign in to Docsy", '<form class="stack" id="auth-form">' +
    '<label class="label">Email address<input name="email" type="email" autocomplete="email" required maxlength="254"></label>' +
    '<label class="label">Password<input name="password" type="password" autocomplete="' + (create ? "new-password" : "current-password") +
    '" required minlength="' + (create ? "12" : "1") + '" maxlength="128"></label>' +
    '<p id="auth-error" class="form-message error" role="alert" hidden></p><button type="submit" class="btn primary">' +
    (create ? "Create account" : "Sign in") + '</button></form>');
  $("#auth-form").onsubmit = async event => {
    event.preventDefault();
    const form = event.target;
    const output = $("#auth-error", form);
    const submit = $("button[type=submit]", form);
    submit.disabled = true;
    try {
      const result = await api(create ? "/v1/accounts" : "/v1/session",
        { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      state.token = result.token;
      state.account = result.account;
      state.adSeen.clear();
      state.adCache.clear();
      await refreshAccount();
      closePopup();
      if (state.route === "settings") settingsPage();
      if (state.route === "ai") aiPage();
      notice(create ? "Account created." : "Signed in.");
    } catch (error) { output.textContent = errorMessage(error); output.hidden = false; }
    finally { submit.disabled = false; }
  };
}

async function creditHistory() {
  const result = await api("/v1/credits/history");
  setupDialog("Credit history", result.items.length ? '<ul class="selection">' + result.items.map(item => '<li><span>' +
    escapeHtml(item.operation.replaceAll("_", " ")) + ' · ' + escapeHtml(item.status) + '</span><span>' +
    item.cost + ' credits</span></li>').join("") + '</ul>' : '<p class="status-note">AI operations will appear here.</p>');
}

async function placeAd(placement) {
  const holder = $('[data-placement="' + placement + '"]');
  if (!holder || !updateAccount().ads || state.running || state.route === "reader") return;
  const now = Date.now();
  let campaign = state.adCache.get(placement);
  if (!campaign && state.token && state.endpoint) {
    try {
      campaign = (await api("/v1/sponsor?placement=" + encodeURIComponent(placement))).campaign;
      if (campaign) state.adCache.set(placement, campaign);
    } catch { /* Empty ad slots remain hidden. */ }
  }
  if (!campaign && state.localAd) campaign = {
    id: "local-test", brand: "XASRI", headline: "Try a reusable scan workflow",
    description: "Save a workflow preset for your next batch.", cta: "View presets", test: true
  };
  const previous = state.adSeen.get(placement);
  if (!campaign || !holder.isConnected || !updateAccount().ads || state.running || holder.firstChild ||
      previous && now - previous < 90_000) return;
  state.adSeen.set(placement, now);
  holder.innerHTML = '<aside class="ad" aria-label="Sponsored content">' + tile("sparkle") + '<div class="ad-copy"><small>Sponsored' +
    (campaign.test ? " · Test" : "") + ' · ' + escapeHtml(campaign.brand) + '</small><strong>' + escapeHtml(campaign.headline) + '</strong>' +
    (campaign.description ? '<span>' + escapeHtml(campaign.description) + '</span>' : "") + '</div>' +
    btn(campaign.cta || "Learn more", 'data-action="sponsor-open"', "secondary") +
    iconButton("Advertisement information", "more", 'data-action="sponsor-info"') + '</aside>';
  holder.campaign = campaign;
}

function chooseAiSources() {
  chooseWorkspace(["pdf", "text"], 5, files => {
    state.aiSources = files;
    aiPage();
  });
}

function aiPage() {
  const loggedIn = Boolean(state.endpoint && state.account && state.aiConfigured);
  const sources = state.aiSources || [];
  main.innerHTML = heading("AI", "Work with the contents of your documents.") +
    '<div class="tool-page"><div class="stack"><section class="panel stack"><div class="inline">' + tile("sparkle") +
    '<div><h2 style="margin:0">XASRI AI</h2><p>' + (loggedIn ? state.account.remaining + " credits available" : "Connect your Docsy server to use XASRI AI.") +
    '</p></div></div><form class="stack" id="ai-form"><div class="inline between">' +
    btn("Choose documents", 'data-action="ai-docs"', "secondary", "folder") +
    '<span class="status-note">' + sources.length + ' selected</span></div>' +
    (sources.length ? '<ul class="selection">' + sources.map(file => '<li><span>' + escapeHtml(file.name) + '</span></li>').join("") + '</ul>' : "") +
    '<label class="label">Action<select name="operation" id="ai-operation"><option value="passages">Find passages on device</option>' +
    '<option value="question"' + (loggedIn ? "" : " disabled") + '>Ask XASRI AI</option><option value="summary"' +
    (loggedIn ? "" : " disabled") + '>Summarize with XASRI AI</option><option value="translate"' +
    (loggedIn ? "" : " disabled") + '>Translate to Hindi with XASRI AI</option></select></label>' +
    '<label class="label">Question or keywords<textarea name="query" maxlength="2000" placeholder="Example: payment due date"></textarea></label>' +
    '<p class="status-note" id="ai-cost"></p><div class="inline"><button type="submit" class="btn primary" id="ai-run">Find passages</button>' +
    btn("Cancel", 'data-action="cancel-processing" id="ai-cancel" hidden') + '</div>' +
    '<p id="ai-status" class="form-message" role="status"></p></form></section><section class="panel stack" id="ai-output" hidden></section></div>' +
    '<div class="stack"><section class="panel stack"><div><h2>Document access</h2><p>Passage search runs on this device. XASRI AI uses excerpts after you approve sending them.</p></div>' +
    (!loggedIn ? btn("Connect account", 'data-route="settings"', "secondary") : btn("Credit history", 'data-action="credit-history"', "secondary")) +
    '</section><section class="panel stack"><div><h2>Document workflows</h2><p>Run sequential tools on a copy of your files.</p></div>' +
    btn("Open local workflows", 'data-action="agent"', "secondary", "play") + '</section></div></div>';
  const action = $("#ai-operation");
  const refresh = () => {
    const operation = action.value;
    const estimated = (state.aiCosts || { question: 1, summary: 3, translate: 5 })[operation];
    $("#ai-cost").textContent = estimated ? "Estimated " + estimated + " " + (estimated === 1 ? "credit" : "credits") + "." : "Runs offline · 0 credits.";
    $("#ai-run").textContent = operation === "passages" ? "Find passages" : "Continue";
  };
  action.onchange = refresh;
  refresh();
  $("#ai-form").onsubmit = event => { event.preventDefault(); void runAI(new FormData(event.target)); };
}

function localPassages(documents, query) {
  const tokenize = value => [...new Set(value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])];
  const terms = tokenize(query).filter(term => term.length > 1).slice(0, 18);
  if (!terms.length) throw new Error("Enter a word or phrase to find.");
  const candidates = [];
  for (const [document, item] of documents.entries()) {
    for (const page of item.pages) {
      for (const paragraph of page.text.split(/\n+|(?<=[.!?])\s+/)) {
        const quote = paragraph.trim();
        if (!quote) continue;
        const tokens = tokenize(quote);
        const score = terms.reduce((total, term) => total + (tokens.includes(term) ? 2 : 0), 0) +
          (quote.toLowerCase().includes(query.toLowerCase().trim()) ? 6 : 0);
        if (score) candidates.push({ document, page: page.page, quote: quote.slice(0, 550), score });
      }
    }
  }
  return candidates.sort((a, b) => b.score - a.score).slice(0, 8);
}

async function runAI(values) {
  if (state.running) return;
  const operation = values.get("operation");
  const query = values.get("query").trim();
  const sources = state.aiSources || [];
  const formStatus = $("#ai-status");
  const token = viewToken;
  const remote = operation !== "passages";
  const verb = operation === "summary" ? "summarization" : operation === "translate" ? "translation to Hindi" : "the question";
  if (!sources.length) { formStatus.textContent = "Choose at least one PDF or text file."; return; }
  if (["passages", "question"].includes(operation) && !query) { formStatus.textContent = "Enter a question or keyword."; return; }
  const active = new AbortController();
  state.running = active;
  formStatus.classList.remove("error");
  $("#ai-run").disabled = true;
  $("#ai-cancel").hidden = false;
  $("#ai-output").hidden = true;
  try {
    const documents = [];
    const ctx = { signal: active.signal, password: askPassword, progress: (_, text) => { formStatus.textContent = text; } };
    let remaining = 50_000;
    for (const [index, file] of sources.entries()) {
      Engine.failIfCancelled(active.signal);
      const pages = Engine.fileKind(file) === "pdf" ? await Engine.extractText(file, ctx, 24) :
        [{ page: 1, text: await file.slice(0, 50000).text() }];
      const selection = [];
      for (const page of pages) {
        const text = page.text.slice(0, remaining);
        if (!text.trim()) continue;
        selection.push({ page: page.page, text });
        remaining -= text.length;
      }
      documents.push({ label: "Document " + (index + 1), pages: selection });
    }
    if (!documents.some(document => document.pages.length)) throw new Error("These files have no selectable text in the scanned range. Run Recognize text first.");
    let answer = "", citations;
    if (remote) {
      const approved = await promptField("Send excerpts to XASRI AI?",
        "Up to 24 pages per PDF and 50,000 total characters will be sent to your configured server for " + verb +
        ". The service receives the extracted text, page numbers and your question.",
        { confirm: true, button: "Send excerpts" });
      if (!approved) return;
      Engine.failIfCancelled(active.signal);
      formStatus.textContent = "Waiting for XASRI AI…";
      const result = await api("/v1/ai", { method: "POST", signal: AbortSignal.any([active.signal, AbortSignal.timeout(75_000)]),
        headers: { "Idempotency-Key": Workspace.id() }, body: JSON.stringify({ operation, query, consent: true, documents }) });
      answer = result.answer;
      citations = result.citations;
      state.account.remaining = result.remaining;
    } else citations = localPassages(documents, query);
    if (viewToken !== token) return;
    const output = $("#ai-output");
    output.hidden = false;
    output.innerHTML = '<h2>' + (remote ? "XASRI AI response" : "Matching passages") + '</h2>' +
      (answer ? '<div class="reader-text">' + escapeHtml(answer) + '</div>' : "") +
      (citations?.length ? citations.map(item => '<div class="notice"><strong>' + escapeHtml(sources[item.document]?.name || "Document") +
        ' · Page ' + item.page + '</strong><p>' + escapeHtml(item.quote) + '</p></div>').join("") :
        '<p>' + (remote ? "No verified source passages were returned." : "No matching passages found.") + '</p>');
    formStatus.textContent = remote ? state.account.remaining + " credits remaining." : "Searched " + sources.length + " selected files on device.";
  } catch (error) {
    if (viewToken === token) { formStatus.textContent = errorMessage(error); formStatus.classList.add("error"); }
  } finally {
    if (viewToken === token) {
      state.running = null;
      $("#ai-run").disabled = false;
      $("#ai-cancel").hidden = true;
    }
  }
}

function agentPage() {
  main.innerHTML = '<button class="back" data-route="ai">' + icon("left") + 'AI</button>' +
    heading("Document workflows", "Combine offline operations into one new PDF.") +
    '<div class="tool-page"><div class="stack"><section class="panel stack"><h2>Workflow input</h2>' +
    '<div class="inline">' + btn("Choose files", 'data-action="agent-pick"', "primary", "upload") +
    btn("From workspace", 'data-action="agent-files"', "secondary", "folder") + '</div>' +
    '<ul class="selection" id="agent-selection"></ul></section><section class="panel stack" id="tool-result" hidden></section></div>' +
    '<form class="panel stack" id="agent-form"><h2>Workflow steps</h2>' +
    '<label class="label">Start with<select name="mode"><option value="images">Images to A4 PDF</option>' +
    '<option value="pdfs">Merge PDFs</option></select></label><label class="label"><input type="checkbox" name="sort" checked>Sort files by name</label>' +
    '<label class="label" id="agent-blank" hidden><input type="checkbox" name="blank">Remove visually blank pages</label>' +
    '<label class="label"><input type="checkbox" name="number" checked>Add page numbers</label>' +
    '<label class="label">Target size (KB), optional<input name="target" type="number" min="10" max="102400"></label>' +
    '<label class="label">Output filename<input name="name" value="Workflow result" maxlength="125"></label>' +
    '<div class="inline"><button class="btn primary" id="agent-run" type="submit">Review workflow</button>' +
    btn("Cancel", 'data-action="cancel-processing" id="agent-cancel" hidden') + '</div><progress id="agent-progress" max="1" value="0" hidden></progress>' +
    '<p id="agent-status" class="status-note" role="status"></p></form></div>';
  state.workflowFiles = [];
  const form = $("#agent-form");
  form.elements.mode.onchange = () => {
    $("#agent-blank").hidden = form.elements.mode.value !== "pdfs";
    state.workflowFiles = [];
    drawAgentFiles();
  };
  form.onsubmit = event => { event.preventDefault(); void executeWorkflow(new FormData(form)); };
}

function workflowKind() { return $("#agent-form").elements.mode.value === "images" ? "image" : "pdf"; }

function appendAgentFiles(files) {
  if (state.running || state.route !== "workflow") return;
  const kind = workflowKind();
  const valid = files.filter(file => Engine.fileKind(file) === kind && file.size > 0 && file.size <= 100 * 1024 * 1024);
  const combined = [...state.workflowFiles, ...valid];
  const limit = Math.min(20, updateAccount().file_limit);
  if (combined.length > limit || combined.reduce((sum, file) => sum + file.size, 0) > 160 * 1024 * 1024) {
    notice("Choose up to " + limit + " files totaling 160 MB.", true);
    return;
  }
  state.workflowFiles = combined;
  if (files.length !== valid.length) notice("Choose " + (kind === "pdf" ? "PDFs" : "images") + " up to 100 MB each.", true);
  drawAgentFiles();
}

function drawAgentFiles() {
  $("#agent-selection").innerHTML = state.workflowFiles.map((file, index) => '<li><span>' + escapeHtml(file.name) +
    '</span>' + iconButton("Remove from workflow", "x", 'data-action="agent-remove" data-index="' + index + '"') + '</li>').join("");
}

async function executeWorkflow(form) {
  if (state.running) return;
  const token = viewToken;
  const files = [...state.workflowFiles];
  const status = $("#agent-status");
  status.classList.remove("error");
  const images = form.get("mode") === "images";
  if (files.length < (images ? 1 : 2)) { status.textContent = images ? "Choose at least one image." : "Choose at least two PDFs."; return; }
  const sort = form.has("sort");
  const blank = !images && form.has("blank");
  const number = form.has("number");
  const target = Number(form.get("target") || 0);
  const name = form.get("name");
  const steps = [
    images ? "Create an A4 PDF" : "Merge the selected PDFs",
    ...(blank ? ["Remove visually blank pages"] : []),
    ...(number ? ["Add page numbers"] : []),
    ...(target ? ["Try a " + target + " KB output limit"] : [])
  ];
  const yes = await promptField("Run workflow", (sort ? "Sort by filename. " : "") + steps.join(" → ") + ". Save the result as a new PDF.",
    { confirm: true, button: "Run workflow" });
  if (!yes || token !== viewToken) return;
  const controller = new AbortController();
  state.running = controller;
  $("#agent-run").disabled = true;
  $("#agent-cancel").hidden = false;
  $("#tool-result").hidden = true;
  $("#agent-progress").hidden = false;
  const wrap = step => ({ signal: controller.signal, password: askPassword, progress: (part, label) => {
    if (token !== viewToken) return;
    $("#agent-progress").value = (step + part) / steps.length;
    status.textContent = label;
  } });
  let finished = 0;
  try {
    if (sort) files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    status.textContent = steps[0] + "…";
    let result = images ? await Engine.imagesToPdf(files, { quality: 86, name }, wrap(finished++)) :
      await Engine.mergePdf(files, { name }, wrap(finished++));
    function intermediate() { return new File([result.blob], result.name, { type: result.blob.type }); }
    if (blank) result = await Engine.organizePdf(intermediate(), { mode: "blank", name }, wrap(finished++));
    if (number) result = await Engine.decoratePdf(intermediate(), { mode: "number", size: 10, name }, wrap(finished++));
    if (target && result.blob.size > target * 1024) {
      const candidate = await Engine.compressPdf(intermediate(), { mode: "target", target, name }, wrap(finished++));
      if (candidate.blob.size < result.blob.size) result = candidate;
      else result.notice = "The target could not be reached. This version has the smaller file size.";
    } else if (target) result.notice = "Target reached with the original page content.";
    Engine.failIfCancelled(controller.signal);
    if (viewToken !== token) return;
    state.result = result;
    state.history = [{ title: "Document workflow", at: Date.now(), file: result.name }, ...state.history].slice(0, 20);
    await Workspace.set("history", state.history);
    if (viewToken === token) {
      status.textContent = "Workflow completed.";
      await showResult(result);
    }
  } catch (error) {
    if (viewToken === token) { status.textContent = errorMessage(error); status.classList.add("error"); }
  } finally {
    if (viewToken === token) {
      state.running = null;
      $("#agent-run").disabled = false;
      $("#agent-cancel").hidden = true;
      $("#agent-progress").hidden = true;
    }
  }
}

function closePopup() {
  if (!dialog.open) return;
  const callback = closeDialog;
  closeDialog = null;
  dialog.close();
  callback?.();
}

async function handleClick(button) {
  const { route, action, tool, id, value, index } = button.dataset;
  if (route) { setRoute(route); return; }
  if (tool) { setRoute("tool", { key: tool }); return; }
  const row = id ? byId(id) : undefined;
  switch (action) {
    case "search": searchDialog(); break;
    case "licenses":
      setupDialog("Open-source notices", '<pre class="reader-text">' + escapeHtml(Engine.resourceText("notices")) + '</pre>');
      break;
    case "close-dialog": closePopup(); break;
    case "sample": await sampleDocument(); break;
    case "import": pick("", true, files => importFiles(files, false)); break;
    case "import-open": pick("application/pdf,image/*,.txt,.md,.zip", false, files => importFiles(files, true)); break;
    case "file-filter": state.fileFilter = value; filesPage(); break;
    case "tool-filter": state.toolsFilter = value; toolsPage(); break;
    case "open-file": if (row) setRoute("reader", row); break;
    case "file-menu": await fileMenu(row); break;
    case "favorite":
      await Workspace.change(id, { favorite: !row.favorite }); await refreshDocs(); rerender(); break;
    case "trash-file":
      await Workspace.change(id, { deleted: Date.now() }); closePopup(); await refreshDocs(); rerender(); notice("Moved to bin."); break;
    case "restore-file":
      await Workspace.change(id, { deleted: null }); closePopup(); await refreshDocs(); rerender(); notice("Restored."); break;
    case "erase-file": {
      const approved = await promptField("Delete this workspace copy?", "Permanently delete " + row.name + " from Docsy.",
        { confirm: true, button: "Delete permanently" });
      if (approved) { await Workspace.remove(id); await refreshDocs(); rerender(); notice("Workspace copy deleted."); }
      break;
    }
    case "export-file": if (row) saveFile(row.blob, row.name); break;
    case "share-file": if (row) await shareFile(row.blob, row.name); break;
    case "tool-pick": if (!state.running) pick(state.tool.accept, selectionCap(state.tool) > 1, addInputs); break;
    case "camera": if (!state.running) $("#camera-input").click(); break;
    case "tool-workspace":
      if (!state.running) chooseWorkspace(state.tool.kinds, selectionCap(state.tool), addInputs);
      break;
    case "move-input": reorder(Number(index), Number(index) + Number(value)); break;
    case "remove-input":
      if (!state.running) { state.files.splice(Number(index), 1); $("#region-image").replaceChildren(); drawSelection(); syncFields(); }
      break;
    case "clear-signature": {
      const canvas = $("#signature");
      if (!state.running && canvas) { canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height); delete canvas.dataset.marked; }
      break;
    }
    case "input-preview": await renderInputArea(); break;
    case "cancel-processing":
      state.running?.abort();
      if (dialog.open) closePopup();
      break;
    case "save-result": if (state.result?.blob) saveFile(state.result.blob, state.result.name); break;
    case "keep-result": if (state.result?.blob) await keepOutput(state.result); break;
    case "share-result": if (state.result?.blob) await shareFile(state.result.blob, state.result.name); break;
    case "export-item": {
      const item = state.result?.items?.[Number(index)];
      if (item) saveFile(item.blob, item.name);
      break;
    }
    case "keep-all": {
      const items = state.result?.items || [];
      let count = 0, failure = 0;
      for (const item of items) {
        try { await Workspace.add(item.blob, item.name); count += 1; } catch { failure += 1; }
      }
      await refreshDocs();
      notice(count + " stored in workspace." + (failure ? " " + failure + " failed." : ""), failure > 0);
      break;
    }
    case "save-preset": await savePreset(); break;
    case "preset": {
      const preset = [...Tools.presets, ...state.presets].find(item => item.id === id);
      if (preset) setRoute("tool", { key: preset.tool, options: preset.options });
      break;
    }
    case "export-reader": if (state.reader) saveFile(state.reader.file, state.reader.file.name); break;
    case "share-reader": if (state.reader) await shareFile(state.reader.file, state.reader.file.name); break;
    case "reader-prev": if (state.reader) await setPage(state.reader.index - 1); break;
    case "reader-next": if (state.reader) await setPage(state.reader.index + 1); break;
    case "reader-jump": closePopup(); await setPage(Number(index)); break;
    case "reader-night":
      if (state.reader) { state.reader.night = !state.reader.night; syncReaderBar(); }
      break;
    case "reader-zoom-in":
    case "reader-zoom-out":
      if (state.reader) {
        state.reader.zoom = Math.max(.5, Math.min(3, state.reader.zoom + (action === "reader-zoom-in" ? .25 : -.25)));
        syncReaderBar();
        await paintReader(true);
      }
      break;
    case "reader-bookmark":
      if (state.reader) {
        const reader = state.reader;
        const page = reader.row.bookmark === reader.index + 1 ? 0 : reader.index + 1;
        reader.row = { ...reader.row, bookmark: page };
        if (byId(reader.row.id)) { await Workspace.change(reader.row.id, { bookmark: page }); await refreshDocs(); }
        if (state.reader === reader) readerControls();
        notice(page ? "Page bookmarked." : "Bookmark cleared.");
      }
      break;
    case "reader-goto-bookmark": if (state.reader) await setPage(state.reader.row.bookmark - 1); break;
    case "reader-find": {
      const form = $("#reader-search");
      form.hidden = !form.hidden;
      if (!form.hidden) $("#reader-query").focus();
      break;
    }
    case "reader-thumbs": await readerThumbs(); break;
    case "reader-toc": await readerToc(); break;
    case "reader-print": await printReader(); break;
    case "sign-in": authDialog(false); break;
    case "sign-up": authDialog(true); break;
    case "logout":
      try { if (state.token) await api("/v1/session", { method: "DELETE" }); }
      finally {
        state.token = ""; state.account = null; state.adSeen.clear(); state.adCache.clear();
        updateAccount(); if (state.route === "settings") settingsPage();
      }
      break;
    case "credit-history": await creditHistory(); break;
    case "ai-docs": if (!state.running) chooseAiSources(); break;
    case "agent": setRoute("workflow"); break;
    case "agent-pick": if (!state.running) pick(workflowKind() === "image" ? "image/*" : "application/pdf,.pdf", true, appendAgentFiles); break;
    case "agent-files": if (!state.running) chooseWorkspace([workflowKind()], Math.min(20, updateAccount().file_limit), appendAgentFiles); break;
    case "agent-remove": if (!state.running) { state.workflowFiles.splice(Number(index), 1); drawAgentFiles(); } break;
    case "sponsor-open": {
      const campaign = button.closest("[data-placement]").campaign;
      if (campaign.test) { state.toolsFilter = "Workflows"; setRoute("tools"); }
      else {
        const destination = new URL(campaign.url);
        if (destination.protocol !== "https:" || destination.username || destination.password) throw new Error("The sponsored link is unavailable.");
        if (window.DocsyAndroid?.openExternal) window.DocsyAndroid.openExternal(destination.href);
        else window.open(destination.href, "_blank", "noopener,noreferrer");
      }
      break;
    }
    case "sponsor-info": {
      const campaign = button.closest("[data-placement]").campaign;
      setupDialog("About this sponsorship", '<p class="status-note">Advertiser ' + escapeHtml(campaign.brand) +
        ' · ' + (campaign.test ? 'Local test campaign.' : 'Sponsored placement for the Free plan.') + '</p>' +
        '<p class="status-note" style="margin-top:8px">Documents and file names stay on this device.</p>');
      break;
    }
  }
}

document.addEventListener("click", event => {
  const button = event.target.closest("button[data-action], button[data-route], button[data-tool]");
  if (button) void handleClick(button).catch(error => notice(errorMessage(error), true));
});

document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !state.running) {
    event.preventDefault();
    searchDialog();
  }
});

window.docsyBack = () => {
  if (dialog.open) { closePopup(); return true; }
  if (state.route === "home") return false;
  setRoute(state.route === "reader" ? "files" : state.route === "tool" ? "tools" : state.route === "workflow" ? "ai" : "home");
  return true;
};

window.docsyReceiveFiles = async entries => {
  const files = [];
  try {
    for (const value of entries.slice(0, 25)) {
      const url = new URL(value.url);
      if (url.origin !== location.origin || !url.pathname.startsWith("/incoming/")) continue;
      const response = await fetch(url, { credentials: "omit", cache: "no-store" });
      if (!response.ok) throw new Error("Android could not read the selected file.");
      const size = Number(response.headers.get("Content-Length"));
      if (size > 100 * 1024 * 1024) throw new Error("Choose a file under 100 MB.");
      const blob = await response.blob();
      files.push(new File([blob], value.name, { type: value.type || blob.type }));
    }
    if (files.length) await importFiles(files, files.length === 1);
  } catch (error) { notice(errorMessage(error), true); }
};

async function start() {
  await Workspace.ready();
  const [theme, lastTools, presets, history, endpoint, localAd] = await Promise.all(
    ["theme", "lastTools", "presets", "history", "endpoint", "testSponsored"].map(Workspace.setting));
  state.theme = theme || "system";
  state.lastTools = lastTools || [];
  state.presets = presets || [];
  state.history = history || [];
  state.endpoint = endpoint || "";
  state.localAd = localAd || false;
  applyTheme();
  await refreshDocs();
  setRoute("home");
  if (!Workspace.persistent()) notice("Files in this window are kept until it closes. Export results to save them.", true);
}

void start().catch(error => {
  notice(errorMessage(error), true);
  setRoute("home");
});
