const navigation = document.querySelector(".navigation");
const narrowNavigation = matchMedia("(max-width: 900px)");
if (navigation) navigation.open = !narrowNavigation.matches;
navigation?.addEventListener("click", event => {
  if (event.target.closest("a") && matchMedia("(max-width: 900px)").matches) navigation.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation?.open) {
    navigation.open = false;
    navigation.querySelector("summary")?.focus();
  }
});
narrowNavigation.addEventListener("change", event => { if (navigation) navigation.open = !event.matches; });

const filters = document.querySelector(".filters");
const rows = [...document.querySelectorAll("tr[data-hardware]")];
const count = document.querySelector(".perf-count");
if (filters && rows.length && count) {
  const apply = value => {
    let shown = 0;
    for (const row of rows) {
      row.hidden = value !== "all" && row.dataset.hardware !== value;
      if (!row.hidden) shown++;
    }
    filters.querySelectorAll("button").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === value)));
    count.textContent = shown + (shown === 1 ? " measurement" : " measurements");
  };
  filters.addEventListener("click", event => {
    const button = event.target.closest("button[data-filter]");
    if (button && filters.contains(button)) apply(button.dataset.filter);
  });
  filters.hidden = false;
  count.hidden = false;
  apply("all");
}
const copy = document.querySelector("[data-copy-command]");
copy?.addEventListener("click", async () => {
  const command = document.querySelector(".release-code code");
  const state = document.querySelector(".release-code [role=status]");
  if (!command || !state) return;
  try {
    await navigator.clipboard.writeText(command.textContent);
    state.textContent = "Build command copied.";
  } catch {
    window.getSelection()?.selectAllChildren(command);
    state.textContent = "Command selected. Use Copy to keep it.";
  }
});
document.querySelector('[data-copy-email]')?.addEventListener('click', async () => {
  const address = document.querySelector('[data-contact-email]');
  const status = document.querySelector('#contact [role="status"]');
  if (!address || !status) return;
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    status.textContent = 'Email address copied. Paste it into your email service.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    status.textContent = 'Address selected. Use Copy, then paste it into your email service.';
  }
});
