"use strict";

const get = selector => document.querySelector(selector);
const login = get("#login");
const overview = get("#overview");
const status = get("#status");
const grant = get("#grant-form");
const sponsor = get("#sponsor-form");
const planForm = get("#plan-form");
const moneyFields = ["monthly", "yearly", "credits", "file_limit", "storage_gb"];
let token = "";
let snapshot;

function report(text, bad = false) {
  status.textContent = text;
  status.classList.toggle("error", bad);
}

async function api(path, method = "GET", body) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const reply = await fetch(path, { method, headers, cache: "no-store", redirect: "error",
    credentials: "omit", body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(12000) });
  if (!reply.ok) {
    if (token && reply.status === 401) reset("Your session expired.");
    const failure = await reply.json().catch(() => ({}));
    throw new Error(failure.detail || "The server returned status " + reply.status + ".");
  }
  return reply.status === 204 ? null : reply.json();
}

function formData(form) { return Object.fromEntries(new FormData(form)); }

function updateForm(form, route) {
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector("button:not([type=button])");
    button.disabled = true;
    report("");
    try { await route(formData(form)); }
    catch (error) { report(error.message, true); }
    finally { button.disabled = false; }
  };
}

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function action(text, handler) {
  const button = element("button", text);
  button.type = "button";
  button.onclick = handler;
  return button;
}

function fillRows(selector, rows) {
  const table = get(selector);
  table.replaceChildren();
  for (const values of rows) {
    const row = element("tr");
    for (const value of values) {
      const cell = element("td");
      cell.append(value instanceof Node ? value : String(value));
      row.append(cell);
    }
    table.append(row);
  }
}

function planOptions(select, selected) {
  select.replaceChildren(...snapshot.plans.map(plan => new Option(plan.name, plan.key, false, plan.key === selected)));
}

function view(data) {
  snapshot = data;
  login.hidden = true;
  overview.hidden = false;
  get("#sign-out").hidden = false;
  const labels = { accounts: "Accounts", paid_entitlements: "Premium entitlements", completed_jobs: "Completed AI jobs", active_campaigns: "Active campaigns" };
  get("#metrics").replaceChildren(...Object.entries(labels).map(([key, label]) => {
    const metric = element("div");
    metric.className = "metric";
    metric.append(element("span", label), element("strong", data.counts[key]));
    return metric;
  }));
  fillRows("#accounts", data.users.map(user => [user.email, user.plan, user.extra, action("Grant", () => {
    grant.hidden = false;
    get("#grant-title").textContent = user.email;
    grant.elements.id.value = user.id;
    grant.elements.credits.value = 0;
    planOptions(grant.elements.plan, user.plan);
  })]));
  fillRows("#campaigns", data.campaigns.map(campaign => [campaign.headline, campaign.placement, campaign.enabled ? "Enabled" : "Paused",
    action("Edit", () => editSponsor(campaign))]));
  fillRows("#audit", data.audit.map(record => [record.action, record.subject, new Date(record.created * 1000).toLocaleString()]));
  const selected = planForm.elements.key.value;
  planOptions(planForm.elements.key, selected || "free");
  fillPlan();
  get("#costs").replaceChildren(...Object.entries(data.costs).map(([key, value]) => {
    const label = element("label", key[0].toUpperCase() + key.slice(1));
    const input = element("input");
    Object.assign(input, { name: key, type: "number", min: "1", max: "1000", value, required: true });
    label.append(input);
    return label;
  }));
}

function fillPlan() {
  const plan = snapshot.plans.find(item => item.key === planForm.elements.key.value) || snapshot.plans[0];
  moneyFields.forEach(key => { planForm.elements.namedItem(key).value = plan[key]; });
}

function editSponsor(campaign = {}) {
  sponsor.reset();
  sponsor.hidden = false;
  for (const [key, value] of Object.entries(campaign)) {
    const input = sponsor.elements.namedItem(key);
    if (!input) continue;
    if (input.type === "checkbox") input.checked = Boolean(value);
    else input.value = value;
  }
  sponsor.elements.brand.focus();
}

async function refresh(message = "") {
  view(await api("/v1/admin/overview"));
  report(message);
}

function reset(message) {
  token = "";
  snapshot = null;
  login.hidden = false;
  overview.hidden = true;
  get("#sign-out").hidden = true;
  grant.hidden = true;
  sponsor.hidden = true;
  report(message);
}

updateForm(get("#login-form"), async payload => {
  const auth = await api("/v1/session", "POST", payload);
  token = auth.token;
  if (auth.account.role !== "admin") {
    try { await api("/v1/session", "DELETE"); } finally { reset("An administrator account is required."); }
    return;
  }
  await refresh();
  get("#login-form").reset();
});

updateForm(grant, async values => {
  await api("/v1/admin/accounts/" + encodeURIComponent(values.id) + "/grant", "POST", { plan: values.plan, credits: Number(values.credits) });
  grant.hidden = true;
  await refresh("Account entitlement updated.");
});

planForm.elements.key.onchange = fillPlan;
updateForm(planForm, async values => {
  const { key, monthly, yearly, credits, file_limit, storage_gb } = values;
  await api("/v1/admin/plans/" + encodeURIComponent(key), "PUT", {
    monthly, yearly, credits: Number(credits), file_limit: Number(file_limit), storage_gb: Number(storage_gb)
  });
  await refresh("Plan saved.");
});

updateForm(get("#cost-form"), async values => {
  for (const [key, credits] of Object.entries(values)) {
    if (snapshot.costs[key] === Number(credits)) continue;
    await api("/v1/admin/costs/" + encodeURIComponent(key), "PUT", { credits: Number(credits) });
  }
  await refresh("AI costs saved.");
});

updateForm(sponsor, async values => {
  await api("/v1/admin/sponsors", "PUT", { ...values, id: values.id || null, enabled: values.enabled === "on" });
  sponsor.hidden = true;
  await refresh("Campaign saved.");
});

get("#new-campaign").onclick = () => editSponsor();
get("#reload").onclick = () => void refresh("Overview refreshed.").catch(error => report(error.message, true));
get("#sign-out").onclick = async () => {
  try { await api("/v1/session", "DELETE"); }
  finally { reset("Signed out."); }
};
for (const button of document.querySelectorAll("[data-close]")) {
  button.onclick = () => { document.getElementById(button.dataset.close).hidden = true; };
}
