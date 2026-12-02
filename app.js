"use strict";
/* Specenstein — deterministic spec generator.
   Pure pipeline: analyzeIdea -> buildRequirements / buildDesign / buildTasks.
   DOM wiring lives at the bottom. See .kiro/specs/spec-breakdown-tool/. */

/* ---------------- Capability table ---------------- */
const CAPABILITIES = [
  {
    id: "auth", name: "Authentication",
    keywords: ["login", "log in", "sign in", "sign up", "account", "auth", "password", "member"],
    requirement: "WHEN a visitor submits valid credentials, THE SYSTEM SHALL create a session and SHALL keep the user signed in across page reloads until they sign out.",
    component: "Identity module — registration, credential verification, session handling",
    task: "Implement sign-up, sign-in, and session persistence"
  },
  {
    id: "payments", name: "Payments",
    keywords: ["payment", "pay", "checkout", "billing", "subscription", "price", "purchase", "buy"],
    requirement: "WHEN a user confirms a purchase, THE SYSTEM SHALL charge the selected payment method exactly once and SHALL record a receipt that the user can view later.",
    component: "Payments module — checkout flow, charge handling, receipt records",
    task: "Integrate checkout with idempotent charge handling and receipts"
  },
  {
    id: "search", name: "Search",
    keywords: ["search", "filter", "find", "browse", "discover"],
    requirement: "WHEN a user submits a search query, THE SYSTEM SHALL return matching results ordered by relevance within one second for catalogs of up to 10,000 items.",
    component: "Search module — query parsing, filtering, relevance ordering",
    task: "Build search with filters and relevance ordering"
  },
  {
    id: "messaging", name: "Messaging",
    keywords: ["chat", "message", "messaging", "dm", "comment", "conversation"],
    requirement: "WHEN a user sends a message, THE SYSTEM SHALL deliver it to the conversation in send order with a visible timestamp and SHALL retain the history for all participants.",
    component: "Messaging module — conversation store, message delivery, history view",
    task: "Implement conversations with ordered, timestamped messages"
  },
  {
    id: "upload", name: "File Upload",
    keywords: ["upload", "photo", "file", "image", "picture", "video"],
    requirement: "WHEN a user uploads a file, THE SYSTEM SHALL validate its type and size before storing it and SHALL reject unsupported files with a specific reason.",
    component: "Media module — upload validation, storage, preview rendering",
    task: "Add validated file upload with previews"
  },
  {
    id: "notifications", name: "Notifications",
    keywords: ["notification", "remind", "reminder", "alert", "email", "notify"],
    requirement: "WHERE a user has opted in to notifications, THE SYSTEM SHALL send the notification through the chosen channel and SHALL fail silently (with a log entry) when the channel is unreachable.",
    component: "Notifications module — channel preferences, dispatch, delivery log",
    task: "Implement opt-in notifications with a delivery log"
  },
  {
    id: "booking", name: "Booking",
    keywords: ["booking", "book", "reservation", "reserve", "schedule", "appointment", "slot", "tour"],
    requirement: "WHEN a user books a time slot, THE SYSTEM SHALL check for overlapping bookings and SHALL reject a conflicting booking with an explanation instead of double-booking.",
    component: "Booking engine — availability calendar, conflict detection, confirmation",
    task: "Build the booking flow with overlap conflict detection"
  },
  {
    id: "dashboard", name: "Dashboard",
    keywords: ["dashboard", "admin", "analytics", "chart", "stats", "report", "track", "tracking", "inventory"],
    requirement: "WHILE an admin is viewing the dashboard, THE SYSTEM SHALL display aggregated metrics that are recomputed from current data on every page load.",
    component: "Dashboard module — metric aggregation, chart rendering",
    task: "Create the dashboard with live aggregated metrics"
  }
];

const PRESETS = [
  "A booking app for haunted house tours. Visitors browse tours, pick a date and time slot, pay online, and receive reminder emails before their visit. An admin dashboard tracks ticket sales and inventory of available slots.",
  "An inventory tracker for a ghost kitchen. Staff log ingredients with photos, get alerts before food expires, and search past orders. The manager views a dashboard with daily stats and waste reports.",
  "An online shop for a pumpkin patch. Customers browse pumpkins, filter by size, upload a photo for a custom carving order, check out with a card payment, and get order notifications by email."
];

/* ---------------- Pure generator pipeline ---------------- */

function analyzeIdea(text) {
  const lower = " " + text.toLowerCase() + " ";
  // Order detected capabilities by first mention in the idea, so the
  // earliest-mentioned capability reads as the product's core workflow.
  // Boundary-aware match: a keyword must start at a word boundary so that
  // e.g. "dm" does not fire inside "admin" (suffixes like -s/-ing still match).
  const hitIndex = k => {
    const m = new RegExp("(^|[^a-z])" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).exec(lower);
    return m ? m.index + m[1].length : -1;
  };
  const found = CAPABILITIES
    .map(c => {
      const hits = c.keywords.map(hitIndex).filter(i => i >= 0);
      return { cap: c, first: hits.length ? Math.min(...hits) : -1 };
    })
    .filter(x => x.first >= 0)
    .sort((a, b) => a.first - b.first)
    .map(x => x.cap);

  // Entities: quoted terms and Capitalized Phrases, deduplicated, max 5.
  const entities = [];
  const push = e => { e = e.trim(); if (e.length > 2 && !entities.includes(e) && entities.length < 5) entities.push(e); };
  (text.match(/"([^"]{3,40})"/g) || []).forEach(q => push(q.replace(/"/g, "")));
  (text.match(/\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)\b/g) || []).forEach(push);
  if (entities.length === 0) {
    entities.push("User");
    found.slice(0, 3).forEach(c => entities.push(c.name + " record"));
    if (entities.length < 3) entities.push("Catalog item");
  }

  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const stop = new Set(["a", "an", "the", "for", "with", "to", "of", "and", "where", "that"]);
  const titleWords = words.slice(0, 6);
  while (titleWords.length > 2 && stop.has(titleWords[titleWords.length - 1].toLowerCase().replace(/[^a-z]/g, ""))) titleWords.pop();
  const derivedTitle = titleWords.join(" ").replace(/[.…]+$/, "")
    .replace(/\b\w/g, ch => ch.toUpperCase());
  return { capabilities: found, entities, derivedTitle };
}

function buildRequirements(analysis, title) {
  const reqs = [];
  const caps = analysis.capabilities;
  const main = caps.length ? caps[0].name.toLowerCase() : "core";

  reqs.push({ pattern: "ubiquitous", text: `THE SYSTEM SHALL let a user complete the core ${main} workflow of the "${title}" project from a single page without installing anything.` });
  caps.forEach(c => reqs.push({ pattern: "capability:" + c.id, text: c.requirement }));
  reqs.push({ pattern: "event-driven", text: "WHEN the user submits the main form with missing or invalid fields, THE SYSTEM SHALL mark each invalid field inline and SHALL NOT discard the values already entered." });
  reqs.push({ pattern: "state-driven", text: "WHILE the system is processing a submission, THE SYSTEM SHALL disable the submit control and SHALL show progress so the action cannot be triggered twice." });
  reqs.push({ pattern: "ubiquitous", text: "THE SYSTEM SHALL persist user-created data so that it survives a page reload and a browser restart." });
  reqs.push({ pattern: "event-driven", text: "WHEN there is nothing to show yet, THE SYSTEM SHALL display an empty state that explains what will appear there and how to create the first item." });
  reqs.push({ pattern: "optional", text: "WHERE the user is on a keyboard only, THE SYSTEM SHALL make every action reachable and operable with a visible focus indicator." });
  reqs.push({ pattern: "ubiquitous", text: "THE SYSTEM SHALL present a confirmation or error message for every action that changes stored data." });
  reqs.push({ pattern: "ubiquitous", text: "THE SYSTEM SHALL render the main view within two seconds on a mid-range mobile device over a 4G connection." });
  reqs.push({ pattern: "event-driven", text: "WHEN an action fails because storage is unavailable, THE SYSTEM SHALL warn the user that changes will not be saved before letting them continue." });
  return reqs;
}

function buildDesign(analysis, title) {
  const components = [
    "Interface layer — pages, forms, and feedback states for the core workflow",
    "Data layer — validated records stored with created/updated timestamps"
  ];
  analysis.capabilities.forEach(c => components.push(c.component));
  components.push("Export/share module — lets users take their data out of the app");

  const overview =
    `${title} is organized as a thin interface layer over a small set of capability modules, ` +
    `each owning one concern detected in the idea (${analysis.capabilities.map(c => c.name).join(", ") || "core workflow"}). ` +
    `Modules communicate through plain data records (${analysis.entities.join(", ")}), never through shared mutable UI state, ` +
    `so any single capability can be rebuilt or removed without disturbing the others. ` +
    `Start with the simplest storage that preserves data across sessions, and put validation at the boundary where data enters the system.`;

  return { components, entities: analysis.entities, overview };
}

function buildTasks(analysis) {
  const tasks = [];
  const add = (phase, text, size) => tasks.push({ id: "t" + (tasks.length + 1), phase, text, size, done: false });

  add("Foundation", "Set up the project skeleton, page layout, and visual theme", "M");
  add("Foundation", "Define the data model for: " + analysis.entities.join(", "), "S");
  add("Foundation", "Implement data persistence with save/restore across sessions", "M");

  if (analysis.capabilities.length === 0) {
    add("Core Features", "Implement the core workflow end to end (input → result)", "L");
    add("Core Features", "Add list/detail views for the main records", "M");
  } else {
    analysis.capabilities.forEach(c => add("Core Features", c.task, c.id === "payments" || c.id === "booking" ? "L" : "M"));
  }
  add("Core Features", "Add empty states and inline validation for every form", "S");

  add("Hardening", "Make every action keyboard-operable with visible focus states", "S");
  add("Hardening", "Verify the layout on a 360px-wide viewport", "S");
  add("Hardening", "Test the unhappy paths: invalid input, double submission, storage unavailable", "M");

  add("Launch", "Write the README with setup and usage instructions", "S");
  add("Launch", "Deploy to a public URL and run a full smoke pass on the live build", "M");
  return tasks;
}

function generatePlan(title, idea) {
  const analysis = analyzeIdea(idea);
  const finalTitle = title || analysis.derivedTitle || "Untitled Specimen";
  return {
    title: finalTitle,
    idea,
    createdAt: new Date().toISOString(),
    requirements: buildRequirements(analysis, finalTitle).map((r, i) => ({ id: "r" + (i + 1), ...r })),
    design: buildDesign(analysis, finalTitle),
    tasks: buildTasks(analysis)
  };
}

/* ---------------- Markdown export ---------------- */

function renderMarkdown(plan) {
  const date = plan.createdAt.slice(0, 10);
  const requirements = [
    `# Requirements — ${plan.title}`, "", `Generated by Specenstein on ${date}.`, "",
    `## Source idea`, "", plan.idea, "", "## Requirements", ""
  ];
  plan.requirements.forEach((r, i) => requirements.push(`${i + 1}. ${r.text}`));
  requirements.push("");

  const design = [
    `# Design — ${plan.title}`, "", `Generated by Specenstein on ${date}.`, "",
    "## Overview", "", plan.design.overview, "",
    "## Components", ""
  ];
  plan.design.components.forEach(c => design.push(`- ${c}`));
  design.push("", "## Data model", "");
  plan.design.entities.forEach(e => design.push(`- ${e}`));
  design.push("");

  const tasks = [`# Tasks — ${plan.title}`, "", `Generated by Specenstein on ${date}.`, ""];
  let currentPhase = "";
  plan.tasks.forEach(t => {
    if (t.phase !== currentPhase) { currentPhase = t.phase; tasks.push("", `## ${currentPhase}`, ""); }
    tasks.push(`- [${t.done ? "x" : " "}] ${t.text} _(size: ${t.size})_`);
  });
  tasks.push("");

  return {
    "requirements.md": requirements.join("\n"),
    "design.md": design.join("\n"),
    "tasks.md": tasks.join("\n")
  };
}

/* ---------------- DOM wiring ---------------- */

const STORE_KEY = "specenstein.plan.v1";
let plan = null;

const $ = id => document.getElementById(id);
const els = {
  name: $("projectName"), idea: $("ideaInput"), warning: $("ideaWarning"),
  output: $("output"), specTitle: $("specTitle"), specMeta: $("specMeta"),
  reqList: $("reqList"), designBody: $("designBody"), taskBody: $("taskBody"),
  lanternFill: $("lanternFill"), lanternLabel: $("lanternLabel"),
  exportNote: $("exportNote")
};

function savePlan() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(plan)); } catch (e) { /* private mode: degrade silently */ }
}
function loadPlan() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function updateLantern() {
  if (!plan || plan.tasks.length === 0) {
    els.lanternFill.style.height = "0%";
    els.lanternLabel.textContent = "The lantern is dark. Stitch a spec and finish its tasks to light it.";
    els.lanternLabel.classList.remove("complete");
    return;
  }
  const done = plan.tasks.filter(t => t.done).length;
  const pct = Math.round((done / plan.tasks.length) * 100);
  els.lanternFill.style.height = pct + "%";
  if (pct === 100) {
    els.lanternLabel.textContent = "🔥 The creature is complete — every task done. The lantern burns at full glow!";
    els.lanternLabel.classList.add("complete");
  } else {
    els.lanternLabel.textContent = `Lantern lit ${pct}% — ${done} of ${plan.tasks.length} tasks stitched in.`;
    els.lanternLabel.classList.remove("complete");
  }
}

function renderPlan() {
  if (!plan) { els.output.hidden = true; updateLantern(); return; }
  els.output.hidden = false;
  els.specTitle.textContent = "🧟 " + plan.title;
  els.specMeta.textContent = `Stitched on ${plan.createdAt.slice(0, 10)} · ${plan.requirements.length} requirements · ${plan.tasks.length} tasks`;

  els.reqList.innerHTML = "";
  plan.requirements.forEach(r => {
    const li = document.createElement("li");
    const tag = document.createElement("span");
    tag.className = "ears";
    tag.textContent = "[" + r.pattern + "] ";
    li.appendChild(tag);
    li.appendChild(document.createTextNode(r.text));
    els.reqList.appendChild(li);
  });

  els.designBody.innerHTML = "";
  const h1 = document.createElement("h4"); h1.textContent = "Components";
  const ul = document.createElement("ul");
  plan.design.components.forEach(c => { const li = document.createElement("li"); li.textContent = c; ul.appendChild(li); });
  const h2 = document.createElement("h4"); h2.textContent = "Data model";
  const ul2 = document.createElement("ul");
  plan.design.entities.forEach(e => { const li = document.createElement("li"); li.textContent = e; ul2.appendChild(li); });
  const h3 = document.createElement("h4"); h3.textContent = "Architecture overview";
  const p = document.createElement("p"); p.textContent = plan.design.overview;
  els.designBody.append(h1, ul, h2, ul2, h3, p);

  els.taskBody.innerHTML = "";
  let currentPhase = "";
  plan.tasks.forEach(t => {
    if (t.phase !== currentPhase) {
      currentPhase = t.phase;
      const wrap = document.createElement("div"); wrap.className = "task-phase";
      const h = document.createElement("h4"); h.textContent = currentPhase;
      wrap.appendChild(h); wrap.id = "phase-" + currentPhase.replace(/\s/g, "-");
      els.taskBody.appendChild(wrap);
    }
    const wrap = $("phase-" + t.phase.replace(/\s/g, "-"));
    const row = document.createElement("label");
    row.className = "task-item" + (t.done ? " done" : "");
    const box = document.createElement("input");
    box.type = "checkbox"; box.checked = t.done;
    box.addEventListener("change", () => { t.done = box.checked; row.classList.toggle("done", t.done); savePlan(); updateLantern(); });
    const chip = document.createElement("span"); chip.className = "size-chip"; chip.textContent = t.size;
    const txt = document.createElement("span"); txt.className = "task-text"; txt.textContent = t.text;
    row.append(box, chip, txt);
    wrap.appendChild(row);
  });

  updateLantern();
}

document.querySelectorAll(".preset").forEach(btn => {
  btn.addEventListener("click", () => {
    els.idea.value = PRESETS[Number(btn.dataset.preset)];
    els.warning.hidden = true;
    els.idea.focus();
  });
});

$("generateBtn").addEventListener("click", () => {
  const idea = els.idea.value.trim();
  if (idea.length < 10) { els.warning.hidden = false; els.idea.focus(); return; }
  els.warning.hidden = true;
  plan = generatePlan(els.name.value.trim(), idea);
  savePlan();
  renderPlan();
  els.output.scrollIntoView({ behavior: "smooth", block: "start" });
});

$("exportBtn").addEventListener("click", () => {
  if (!plan) return;
  const files = renderMarkdown(plan);
  Object.entries(files).forEach(([name, content], i) => {
    setTimeout(() => {
      const url = URL.createObjectURL(new Blob([content], { type: "text/markdown" }));
      const a = document.createElement("a");
      a.href = url; a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, i * 350);
  });
  const combined = Object.entries(files).map(([n, c]) => `<!-- ${n} -->\n${c}`).join("\n\n");
  if (navigator.clipboard) navigator.clipboard.writeText(combined).catch(() => {});
  els.exportNote.hidden = false;
  els.exportNote.textContent = "✅ Three Markdown files released (requirements.md, design.md, tasks.md) — drop them into a .kiro/specs/<feature>/ folder. The combined spec was also copied to your clipboard.";
});

$("clearBtn").addEventListener("click", () => {
  if (!plan) return;
  if (!window.confirm("Clear this specimen and its saved plan?")) return;
  plan = null;
  try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  els.exportNote.hidden = true;
  renderPlan();
});

/* Restore on load (Requirement 5.2) */
plan = loadPlan();
if (plan) { els.name.value = plan.title; els.idea.value = plan.idea; }
renderPlan();
