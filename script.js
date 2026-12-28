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

const downloadChooser = document.querySelector("[data-download-chooser]");
const platformSelect = downloadChooser?.querySelector("#download-platform");
if (platformSelect) {
  const panels = [...downloadChooser.querySelectorAll("[data-download-platform]")];
  const field = downloadChooser.querySelector("[data-platform-field]");
  const status = downloadChooser.querySelector(".download-selection");
  const slot = downloadChooser.querySelector("[data-primary-download-slot]");
  // Move the actual release link beside the selector; do not duplicate download targets.
  const downloads = panels.map(panel => {
    const actions = panel.querySelector(".actions");
    const position = document.createComment("Platform download position");
    actions.before(position);
    return { panel, actions, position };
  });
  const browserPlatform = navigator.userAgentData?.platform || navigator.platform || "";
  const suggestedPlatform = /Android/i.test(navigator.userAgent) ? "android_arm64"
    : /Win/i.test(browserPlatform) ? "windows_x86_64"
    : /Linux/i.test(browserPlatform) ? "linux_x86_64" : null;
  if (panels.some(panel => panel.dataset.downloadPlatform === suggestedPlatform)) {
    platformSelect.value = suggestedPlatform;
  }
  const showPlatform = () => {
    if (!panels.some(panel => panel.dataset.downloadPlatform === platformSelect.value)) {
      platformSelect.selectedIndex = 0;
    }
    for (const { panel, actions, position } of downloads) {
      panel.hidden = panel.dataset.downloadPlatform !== platformSelect.value;
      if (panel.hidden) position.after(actions);
      else slot.append(actions);
    }
    status.textContent = platformSelect.value === "offline_fabric_kit"
      ? "Showing the optional offline kit with separate Windows, Linux and Android apps."
      : "Showing the complete app for " + platformSelect.selectedOptions[0].textContent + ".";
  };
  showPlatform();
  field.hidden = false;
  slot.hidden = false;
  status.hidden = false;
  platformSelect.addEventListener("change", showPlatform);
  // Browsers can restore a select value when returning from a download page.
  window.addEventListener("pageshow", showPlatform);
}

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
