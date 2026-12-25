const recipe = document.querySelector(".recipe-pad");
if (recipe) {
  const notes = recipe.querySelector("textarea");
  const count = recipe.querySelector('[role="status"]');
  const output = recipe.querySelector("pre");
  const save = recipe.querySelector("a[download$='.json']");
  const list = recipe.querySelector("a[download$='.txt']");
  const modes = recipe.querySelectorAll("input");
  const renderNotes = () => {
    const lines = notes.value.split(/\r?\n/).map(line => line.trim().replace(/\s+/gu, " ")).filter(Boolean);
    const distinct = [...new Set(lines)];
    if (modes[1].checked) {
      const compare = s => s.toLowerCase();
      distinct.sort((a, b) => compare(a) > compare(b) ? 1 : compare(a) < compare(b) ? -1 : 0);
    }
    const repeats = lines.length - distinct.length;
    count.textContent = !lines.length ? "Add a task on each line" : distinct.length
      + (distinct.length === 1 ? " task" : " tasks")
      + (repeats ? " / " + repeats + (repeats === 1 ? " repeat removed" : " repeats removed") : "");
    output.textContent = distinct.map((line, i) => modes[1].checked ? (i + 1) + ". " + line
      : /^- \[[ xX]\] /.test(line) ? line : "- [ ] " + line).join("\n");
    if (list) {
      if (list.href) URL.revokeObjectURL(list.href);
      list.hidden = !distinct.length;
      if (list.hidden) list.removeAttribute("href");
      else list.href = URL.createObjectURL(new Blob([output.textContent + "\n"], { type: "text/plain;charset=utf-8" }));
    }
  };
  const changeVersion = () => {
    const steps = ["single_spaces", "skip_blank", "unique"];
    if (modes[1].checked) steps.push("sort", "number");
    else steps.push("checklist");
    const data = JSON.stringify({ name: "Field notes", steps }, null, 2) + "\n";
    if (save.href) URL.revokeObjectURL(save.href);
    save.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    renderNotes();
  };
  notes.addEventListener("input", renderNotes);
  modes.forEach(mode => mode.addEventListener("change", changeVersion));
  recipe.querySelector("[data-reset]").addEventListener("click", () => {
    notes.value = notes.defaultValue;
    modes[0].checked = true;
    changeVersion();
  });
  recipe.querySelector("[data-clear]").addEventListener("click", () => {
    notes.value = "";
    renderNotes();
    notes.focus();
  });
  changeVersion();
  recipe.hidden = false;
}

const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const menu = document.querySelector("[data-menu]");

function setMenu(open) {
  if (!menu || !menuButton) return;
  menu.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  document.body.classList.toggle("menu-open", open);
}

menuButton?.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});

menu?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) setMenu(false);
});

if (header && menu && menuButton) {
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      setMenu(false);
      menuButton.focus();
    }
  });
  header.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  matchMedia("(max-width: 720px)").addEventListener("change", () => setMenu(false));
  header.classList.add("menu-ready");
}

const workbench = document.querySelector(".callback-workbench");
if (workbench) {
  const form = workbench.querySelector("form");
  const person = form.querySelector("select");
  const time = form.querySelector('input[type="time"]');
  const source = form.querySelector(".callback-source");
  const change = workbench.querySelector(".callback-diff");
  const download = change.querySelector("a");
  const note = change.querySelector("[role=status]");
  const rows = Array.from(person.options);
  const original = () => person.selectedOptions[0];
  const clock = new Intl.DateTimeFormat(navigator.language, { hour: "numeric", minute: "2-digit" });
  const display = value => clock.format(new Date("2000-01-01T" + value));

  function showSource() {
    const row = original();
    time.setCustomValidity("");
    source.textContent = `Message line ${row.dataset.line} \u00b7 ${row.value} \u00b7 Originally ${display(row.dataset.time)}`;
    if (download.href) URL.revokeObjectURL(download.href);
    download.removeAttribute("href");
    change.hidden = true;
    note.textContent = "";
  }

  form.addEventListener("input", showSource);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showSource();
    const ticket = original();
    if (time.value === ticket.dataset.time) {
      time.setCustomValidity("That\u2019s the original time. Choose a different time.");
      time.reportValidity();
      return;
    }
    const values = rows.map(row => [
      row.value, row.text, row === ticket ? time.value : row.dataset.time,
    ].join(","));
    const csv = ["Ticket,Customer,Time", ...values, ""].join("\r\n");
    download.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    change.hidden = false;
    note.textContent = `${ticket.text}: ${display(ticket.dataset.time)} \u2192 ${display(time.value)}. The other ${rows.length - 1} times stay the same.`;
    download.focus({ preventScroll: true });
  });
  change.querySelector("button").addEventListener("click", () => {
    time.value = original().dataset.time;
    showSource();
    time.focus();
  });
  window.addEventListener("pageshow", showSource);
  showSource();
  workbench.hidden = false;
}

const pilot = document.querySelector(".pilot form");
if (pilot) {
  const result = pilot.querySelector("output");
  const fields = pilot.querySelectorAll('input[type="number"]');
  const reviewed = pilot.querySelector("[type=checkbox]");
  const clear = () => { result.textContent = ""; };
  pilot.addEventListener("reset", clear);
  pilot.addEventListener("input", clear);
  pilot.addEventListener("submit", event => {
    event.preventDefault();
    const [jobs, before, after] = Array.from(fields, input => input.valueAsNumber);
    const minutes = Math.abs(before - after) * jobs;
    if (![jobs, Math.ceil(before * jobs), Math.ceil(after * jobs)].every(Number.isSafeInteger)) {
      result.textContent = "Check your numbers and try again.";
      return;
    }
    const delta = minutes < 0.01 ? "About the same staff time." :
      new Intl.NumberFormat(navigator.language, { maximumFractionDigits: 2 }).format(minutes) +
      (minutes === 1 ? " minute" : " minutes") + (before > after ? " less" : " more") + " staff time per week.";
    result.textContent = reviewed.checked
      ? "Based on your test: " + delta
      : "Estimate only: " + delta + " Check the work before relying on it.";
  });
  window.addEventListener("pagehide", () => pilot.reset());
  pilot.hidden = false;
}

const checkPanel = document.querySelector(".engine-check");
if (checkPanel) {
  const input = checkPanel.querySelector("textarea");
  const result = checkPanel.querySelector("[role=status]");
  const table = checkPanel.querySelector("table");
  const body = table.querySelector("tbody");
  const save = checkPanel.querySelector("[download]");
  const rows = [64, 512, 2048, 8192];
  const line = /^rows=(64|512|2048|8192) threads=3 repeats=8 exact=(true|false) serial_mean_us=(\d{1,15}\.\d{3}) parallel_mean_us=(\d{1,15}\.\d{3}) component_only=true$/;

  function clearReport() {
    if (save.href) URL.revokeObjectURL(save.href);
    save.removeAttribute("href");
    save.hidden = table.hidden = true;
    body.replaceChildren();
    result.textContent = "";
  }

  function forgetInput() {
    input.value = "";
    clearReport();
  }

  checkPanel.querySelector("button").addEventListener("click", () => {
    clearReport();
    const lines = input.value.trim().split(/\r?\n/);
    const values = lines.map(item => line.exec(item.trim()));
    if (lines.length !== rows.length || values.some((m, i) =>
      !m || Number(m[1]) !== rows[i] || !(Number(m[3]) > 0 && Number(m[4]) > 0))) {
      result.textContent = "Paste only the four rows= lines, in order, from the command above. Leave out the build log.";
      return;
    }
    if (values.some(m => m[2] !== "true")) {
      result.textContent = "The results differ. Check the build and rerun the example before comparing speeds.";
      return;
    }

    const report = [
      "Lokai CPU attention comparison / user-supplied figures",
      "Three threads, eight repeats. Both calculations reported identical output.",
      "Not a model speed, release verification or certification.",
      "Rows,Serial mean (us),Parallel mean (us),Serial time / parallel time",
    ];
    for (const [, count, , serial, parallel] of values) {
      const ratio = (Number(serial) / Number(parallel)).toFixed(2);
      const tr = body.insertRow();
      for (const value of [count, serial, parallel, ratio]) tr.insertCell().textContent = value;
      report.push([count, serial, parallel, ratio].join(","));
    }
    result.textContent = "All four lines report a match. Compare times in microseconds. A ratio above 1 means the parallel version took less time.";
    save.href = URL.createObjectURL(new Blob([report.join("\r\n") + "\r\n"], { type: "text/plain;charset=utf-8" }));
    table.hidden = save.hidden = false;
  });
  input.addEventListener("input", clearReport);
  checkPanel.querySelector("[data-reset]").addEventListener("click", () => {
    forgetInput();
    input.focus();
  });
  window.addEventListener("pagehide", forgetInput);
  checkPanel.hidden = false;
}

const command = document.querySelector(".engine-command code");
const copy = document.querySelector(".engine-command button");
const message = document.querySelector(".engine-command [role=status]");
if (command && copy && message && navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(command.textContent);
      message.textContent = "Command copied.";
    } catch {
      window.getSelection()?.selectAllChildren(command);
      message.textContent = "Use Copy on the selected command.";
    }
  });
}

window.addEventListener(
  "scroll",
  () => header?.classList.toggle("is-scrolled", window.scrollY > 48),
  { passive: true },
);
