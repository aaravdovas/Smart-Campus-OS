import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Link2,
  Pencil,
  Plus,
  Presentation,
  Search,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

// Browser-only presentation data. Files are stored as Blobs in IndexedDB.
// This component does NOT upload materials to the SQLite backend.
const DB_NAME = "smart_campus_faculty_materials_v1";
const STORE = "materials";
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ["pdf", "ppt", "pptx", "doc", "docx"];
const PANEL =
  "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/90";
const FIELD =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50";

function openMaterialsDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Browser file storage is unavailable."));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("scope", "scope", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open local storage."));
    request.onblocked = () => reject(new Error("Close other tabs and try again."));
  });
}

async function storageOperation(mode, operation) {
  const db = await openMaterialsDB();
  return new Promise((resolve, reject) => {
    let result;
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      db.close();
      if (error) reject(error);
      else resolve(result);
    };
    try {
      const tx = db.transaction(STORE, mode);
      const request = operation(tx.objectStore(STORE));
      if (request) request.onsuccess = () => { result = request.result; };
      tx.oncomplete = () => finish();
      tx.onerror = () => finish(tx.error || new Error("Storage operation failed."));
      tx.onabort = () => finish(tx.error || new Error("Storage operation cancelled."));
    } catch (error) {
      finish(error);
    }
  });
}

const getForCourse = (scope) =>
  storageOperation("readonly", (store) => store.index("scope").getAll(scope));

const saveItem = (item) =>
  storageOperation("readwrite", (store) => store.put(item));

const removeItem = (id) =>
  storageOperation("readwrite", (store) => store.delete(id));

function newId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function fileCategory(name) {
  const extension = name.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "PDF Notes";
  if (extension === "ppt" || extension === "pptx") return "Presentation";
  return "Document";
}

function FileIcon({ item }) {
  const Icon = item.kind === "link"
    ? Link2
    : item.category === "Presentation"
      ? Presentation
      : FileText;
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
      <Icon size={22} />
    </span>
  );
}

function formatSize(size) {
  return typeof size === "number" ? `${(size / 1024 / 1024).toFixed(2)} MB` : "Link";
}

export default function StudyMaterials({ courseId, courseName = "Assigned Course" }) {
  const { user } = useAuth();
  const scope = `faculty:${user?.id ?? "guest"}:course:${courseId ?? "unknown"}`;
  const fileInput = useRef(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setItems([]);
    setFeedback(null);
    getForCourse(scope)
      .then((list) => { if (active) setItems(list); })
      .catch((error) => {
        if (active) setFeedback({ error: true, text: error.message });
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [scope]);

  async function refresh() {
    const list = await getForCourse(scope);
    setItems(list);
  }

  async function handleUpload(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length || busy) return;

    const invalid = files.find((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase();
      return !ALLOWED_EXTENSIONS.includes(ext) || file.size > MAX_FILE_BYTES;
    });
    if (invalid) {
      setFeedback({
        error: true,
        text: "Only PDF, PPT, PPTX, DOC and DOCX files up to 15 MB each are supported.",
      });
      return;
    }

    setBusy(true);
    try {
      for (const file of files) {
        await saveItem({
          id: newId(), scope,
          kind: "file", title: file.name,
          category: fileCategory(file.name),
          fileName: file.name, size: file.size,
          blob: file, createdAt: Date.now(),
        });
      }
      await refresh();
      setFeedback({ error: false, text: `${files.length} file(s) saved to this browser.` });
    } catch (error) {
      setFeedback({ error: true, text: error.message || "File could not be saved." });
    } finally {
      setBusy(false);
    }
  }

  async function handleAddLink(event) {
    event.preventDefault();
    let validUrl;
    try {
      validUrl = new URL(linkUrl.trim());
      if (!["https:", "http:"].includes(validUrl.protocol)) throw new Error("Invalid URL protocol");
    } catch {
      setFeedback({ error: true, text: "Enter a valid https:// or http:// URL." });
      return;
    }
    if (!linkTitle.trim()) return;
    setBusy(true);
    try {
      await saveItem({
        id: newId(), scope,
        kind: "link", title: linkTitle.trim().slice(0, 150),
        category: "Reference Link", url: validUrl.href,
        createdAt: Date.now(),
      });
      await refresh();
      setLinkTitle("");
      setLinkUrl("");
      setShowLinkForm(false);
      setFeedback({ error: false, text: "Reference link saved." });
    } catch (error) {
      setFeedback({ error: true, text: error.message || "Could not save link." });
    } finally {
      setBusy(false);
    }
  }

  function downloadFile(item) {
    if (!(item.blob instanceof Blob)) {
      setFeedback({ error: true, text: "Stored file is unavailable." });
      return;
    }
    const url = URL.createObjectURL(item.blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = item.fileName || item.title;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  function previewPdf(item) {
    if (!(item.blob instanceof Blob)) return;
    const url = URL.createObjectURL(item.blob);
    const tab = window.open(url, "_blank");
    if (tab) tab.opener = null;
    if (!tab) {
      setFeedback({ error: true, text: "Preview was blocked. Use Download instead." });
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  async function rename(item) {
    const result = window.prompt("Resource title", item.title);
    if (result === null) return;
    const title = result.trim();
    if (!title || title.length > 150) {
      setFeedback({ error: true, text: "Title must be 1–150 characters." });
      return;
    }
    setBusy(true);
    try {
      await saveItem({ ...item, title });
      await refresh();
      setFeedback({ error: false, text: "Resource renamed." });
    } catch (error) {
      setFeedback({ error: true, text: error.message || "Could not rename resource." });
    } finally { setBusy(false); }
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.title}" from this browser?`)) return;
    setBusy(true);
    try {
      await removeItem(item.id);
      await refresh();
      setFeedback({ error: false, text: "Resource deleted." });
    } catch (error) {
      setFeedback({ error: true, text: error.message || "Could not delete resource." });
    } finally { setBusy(false); }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return items
      .filter(item => (filter === "All" || (filter === "Files" ? item.kind === "file" : item.kind === "link")))
      .filter(item => `${item.title} ${item.category}`.toLowerCase().includes(q))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [items, search, filter]);

  const filesCount = items.filter(item => item.kind === "file").length;
  const linksCount = items.filter(item => item.kind === "link").length;

  return (
    <section className="space-y-5 text-slate-900 dark:text-white">
      <div className={`${PANEL} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-500">Teaching Resources</p>
            <h2 className="mt-2 text-xl font-extrabold">Study Materials Library</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {courseName} · Store files and reference links for this subject.
            </p>
          </div>
          <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
            Local Demo Storage
          </span>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            { label: "Resources", value: items.length, icon: FolderOpen },
            { label: "Files", value: filesCount, icon: FileText },
            { label: "Links", value: linksCount, icon: Link2 },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
              <Icon size={18} className="mb-2 text-emerald-500" />
              <div className="text-xl font-extrabold">{value}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <input
            ref={fileInput}
            type="file"
            multiple
            accept=".pdf,.ppt,.pptx,.doc,.docx"
            onChange={handleUpload}
            className="hidden"
            aria-label="Upload teaching files"
          />
          <button className={PRIMARY} type="button" disabled={busy} onClick={() => fileInput.current?.click()}>
            <UploadCloud size={17} /> Upload PDF / PPT / DOC
          </button>
          <button type="button" onClick={() => setShowLinkForm(v => !v)} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:border-emerald-500 dark:border-slate-700">
            <Plus size={17} /> Add Reference Link
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Up to 15 MB per file. Files remain in this browser; no SQLite upload or student sharing yet.</p>
      </div>

      {showLinkForm && (
        <form className={`${PANEL} grid gap-3 p-5`} onSubmit={handleAddLink}>
          <h3 className="font-bold">New Reference Link</h3>
          <input className={FIELD} required maxLength={150} placeholder="Title (e.g. Circuit Analysis Notes)" value={linkTitle} onChange={e => setLinkTitle(e.target.value)} />
          <input className={FIELD} required type="url" placeholder="https://example.com/resource" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} />
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={PRIMARY}>Save Link</button>
            <button type="button" onClick={() => setShowLinkForm(false)} className="text-sm text-slate-500">Cancel</button>
          </div>
        </form>
      )}

      {feedback && (
        <div role={feedback.error ? "alert" : "status"} className={`rounded-xl border p-3 text-sm ${feedback.error ? "border-rose-500/30 text-rose-500" : "border-emerald-500/30 text-emerald-500"}`}>
          {feedback.text}
        </div>
      )}

      <div className={`${PANEL} p-5`}>
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[180px] flex-1">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input type="search" className={`${FIELD} pl-10`} placeholder="Search teaching resources..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className={`${FIELD} w-auto`} value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter resources">
            <option>All</option><option>Files</option><option>Links</option>
          </select>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading materials...</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <BookOpen size={35} className="mb-3 text-emerald-500" />
            <h3 className="font-bold">No materials found</h3>
            <p className="mt-2 max-w-sm text-sm text-slate-500">Upload a PDF or presentation, or add a useful reference link to this course.</p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3">
            {filtered.map(item => (
              <article key={item.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
                <FileIcon item={item} />
                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-sm font-bold">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {item.category} · {formatSize(item.size)} · {new Date(item.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.kind === "link" ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className={PRIMARY}><ExternalLink size={15} /> Open</a>
                  ) : (
                    <>
                      {item.category === "PDF Notes" && (
                        <button type="button" onClick={() => previewPdf(item)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold dark:border-slate-700">Preview</button>
                      )}
                      <button type="button" onClick={() => downloadFile(item)} className={PRIMARY}><Download size={15} /> Download</button>
                    </>
                  )}
                  <button type="button" disabled={busy} onClick={() => rename(item)} title="Rename resource" aria-label={`Rename ${item.title}`} className="rounded-lg border border-slate-300 p-2 hover:text-emerald-500 disabled:opacity-50 dark:border-slate-700"><Pencil size={16} /></button>
                  <button type="button" disabled={busy} onClick={() => remove(item)} title="Delete resource" aria-label={`Delete ${item.title}`} className="rounded-lg border border-slate-300 p-2 text-rose-500 disabled:opacity-50 dark:border-slate-700"><Trash2 size={16} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
