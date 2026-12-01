"use strict";

const Workspace = (() => {
  const db = new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error("Local database access is unavailable.")); return; }
    const request = indexedDB.open("docsy-workspace", 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      const documents = database.createObjectStore("documents", { keyPath: "id" });
      documents.createIndex("digest", "digest", { unique: true });
      database.createObjectStore("settings");
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  db.catch(() => {});
  const sessionDocs = new Map();
  const sessionSettings = new Map();
  let persistent = true;
  db.catch(() => { persistent = false; });

  function id() {
    return crypto.randomUUID ? crypto.randomUUID() :
      Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function transact(name, mode, call) {
    const database = await db;
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(name, mode);
      const request = call(transaction.objectStore(name));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(request.error || transaction.error);
      transaction.onabort = () => reject(transaction.error || new Error("The workspace operation was interrupted."));
    });
  }

  async function list() {
    if (persistent) return transact("documents", "readonly", store => store.getAll());
    return [...sessionDocs.values()];
  }

  async function setting(key) {
    if (persistent) return transact("settings", "readonly", store => store.get(key));
    return sessionSettings.get(key);
  }

  async function set(key, value) {
    if (persistent) return transact("settings", "readwrite", store => store.put(value, key));
    sessionSettings.set(key, value);
  }

  async function update(row) {
    if (persistent) await transact("documents", "readwrite", store => store.put(row));
    else sessionDocs.set(row.id, row);
    return row;
  }

  async function change(key, edits) {
    if (!persistent) {
      const row = sessionDocs.get(key);
      if (!row) throw new Error("That document is unavailable.");
      return update({ ...row, ...edits });
    }
    const database = await db;
    return new Promise((resolve, reject) => {
      const transaction = database.transaction("documents", "readwrite");
      const store = transaction.objectStore("documents");
      const request = store.get(key);
      let updated;
      request.onsuccess = () => {
        if (!request.result) { transaction.abort(); return; }
        updated = { ...request.result, ...edits };
        store.put(updated);
      };
      transaction.oncomplete = () => resolve(updated);
      transaction.onabort = () => reject(transaction.error || new Error("That document is unavailable."));
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async function remove(key) {
    if (persistent) await transact("documents", "readwrite", store => store.delete(key));
    else sessionDocs.delete(key);
  }

  async function digest(blob) {
    if (!crypto.subtle) return undefined;
    return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer())),
      byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function add(blob, name) {
    Engine.checkFile(blob);
    const hash = await digest(blob);
    const duplicate = hash && (await list()).find(row => row.digest === hash);
    if (duplicate) return {
      row: duplicate.deleted ? await change(duplicate.id, { deleted: null }) : duplicate,
      duplicate: !duplicate.deleted
    };
    const now = Date.now();
    const row = {
      id: id(), name: name.replace(/[\x00-\x1f\\/]/g, "_").slice(0, 145),
      blob, digest: hash, type: blob.type || Engine.mime[name.split(".").at(-1).toLowerCase()] || "", size: blob.size, created: now, opened: 0, favorite: false,
      folder: "", tags: [], position: 1, bookmark: 0, deleted: null
    };
    try { return { row: await update(row), duplicate: false }; }
    catch (error) {
      if (error.name === "ConstraintError" && hash) {
        const existing = (await list()).find(item => item.digest === hash);
        if (existing) return { row: existing, duplicate: true };
      }
      throw error;
    }
  }

  function file(row) { return new File([row.blob], row.name, { type: row.type }); }
  return { id, list, setting, set, add, change, remove, file, ready: () => db.catch(() => null), persistent: () => persistent };
})();
