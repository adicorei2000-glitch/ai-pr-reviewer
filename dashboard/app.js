const $ = id => document.getElementById(id);
const titles = {overview:"Umumiy ko‘rinish", repos:"Repolar", history:"Review tarixi", models:"AI modellari"};
let state = {repos:[], reviews:[], connections:{}, models:{}, provider:"Gemini", model:""};
let currentRepo = "";
let currentPull = "";
let pullParts = 1;
let displayedReview = null;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function message(text, error = false) {
  const box = $("message");
  box.textContent = text;
  box.className = error ? "error" : "success";
  box.hidden = !text;
}
async function api(route, data) {
  const response = await fetch("/api/" + route, data === undefined ? {} : {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "So‘rov bajarilmadi.");
  return result;
}
async function busy(button, operation) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = "Kuting…";
  message("");
  try { await operation(); }
  catch (error) { message(error.message || "Amal bajarilmadi.", true); }
  finally { button.disabled = false; button.textContent = label; }
}
function page(name) {
  document.querySelectorAll(".page").forEach(node => node.hidden = node.id !== name);
  document.querySelectorAll(".nav").forEach(node => node.classList.toggle("active", node.dataset.page === name));
  $("crumb").textContent = titles[name];
  message("");
}
document.querySelectorAll("[data-page], [data-go]").forEach(button => {
  button.addEventListener("click", () => page(button.dataset.page || button.dataset.go));
});
function shortName(path) { return path.split("/").filter(Boolean).pop() || path; }
function approveParts(parts) {
  return parts <= 1 || window.confirm("Bu review " + parts + " ta API so‘rovini yuboradi. Davom etilsinmi?");
}
function empty(container, text) {
  container.replaceChildren(element("div", "empty", text));
}
function showDetail(review) {
  displayedReview = review;
  $("dialog-message").textContent = "";
  $("publish").hidden = review.selection !== "Pull request";
  $("detail-body").textContent = shortName(review.repo) + " · " + review.selection + "\n" +
    review.provider + " / " + review.model + "\n" + new Date(review.date).toLocaleString() +
    (review.truncated ? "\nMatn hajmi cheklangan edi." : "") + "\n\n" + review.result;
  $("detail").showModal();
}
$("close-detail").addEventListener("click", () => $("detail").close());
$("publish").addEventListener("click", () => {
  if (!window.confirm("Review natijasini shu GitHub PR’iga izoh sifatida yuborasizmi?")) return;
  const button = $("publish");
  button.disabled = true;
  $("dialog-message").textContent = "Yuborilmoqda…";
  api("publish", {date:displayedReview.date}).then(() => {
    $("detail").close();
    message("Izoh GitHub’ga yuborildi.");
  }).catch(error => $("dialog-message").textContent = error.message)
    .finally(() => button.disabled = false);
});
function renderReviews(container, reviews) {
  if (!reviews.length) return empty(container, "Hali review yo‘q. Repo ochib, tekshiruvni boshlang.");
  container.replaceChildren();
  reviews.forEach(review => {
    const row = element("div", "review-row");
    const copy = element("div", "row-copy");
    copy.append(element("b", "", shortName(review.repo)), element("small", "",
      review.selection + " · " + review.model + " · " + new Date(review.date).toLocaleString()));
    const button = element("button", "outline", "Ochish");
    button.addEventListener("click", () => showDetail(review));
    row.append(element("span", "row-icon", "◫"), copy, button);
    container.append(row);
  });
}
function renderRepos() {
  const list = $("repo-list");
  if (!state.repos.length) return empty(list, "Hali repo qo‘shilmagan.");
  list.replaceChildren();
  state.repos.forEach(path => {
    const row = element("div", "repo-row");
    const copy = element("div", "row-copy");
    copy.append(element("b", "", shortName(path)), element("small", "", path));
    const button = element("button", "outline", "Ochish");
    button.addEventListener("click", () => busy(button, () => openWorkspace(path)));
    row.append(element("span", "row-icon", "▱"), copy, button);
    list.append(row);
  });
}
async function openWorkspace(path) {
  const result = await api("files", {path});
  currentRepo = path;
  $("workspace-name").textContent = shortName(path);
  $("workspace-path").textContent = path;
  const select = $("file-select");
  select.replaceChildren();
  [["changes", "Mahalliy o‘zgarishlar (Git diff)"], ["commit", "Oxirgi commit"],
    ...result.files.map(name => [name, name])].forEach(([value, label]) => {
      const option = element("option", "", label);
      option.value = value;
      select.append(option);
    });
  $("file-view").hidden = true;
  $("workspace").hidden = false;
  $("workspace").scrollIntoView({behavior:"smooth", block:"nearest"});
}
async function refresh() {
  state = await api("state");
  $("repo-count").textContent = state.repos.length;
  $("review-count").textContent = state.reviews.length;
  $("provider-count").textContent = Object.values(state.connections).filter(Boolean).length;
  renderReviews($("recent"), state.reviews.slice(0, 5));
  renderReviews($("history-list"), state.reviews);
  renderRepos();
  renderConnections();
}
function renderConnections() {
  const box = $("connections");
  box.replaceChildren();
  ["Gemini", "Claude", "OpenAI"].forEach(provider => {
    const row = element("div", "pref-row");
    const copy = element("div", "row-copy");
    copy.append(element("b", "", provider), element("small", "",
      state.provider === provider && state.model ? "Tanlangan model · " + state.model : "AI provayder"));
    row.append(copy, element("span", "pill", state.connections[provider] ? "Ulangan" : "Ulanmagan"));
    box.append(row);
  });
}
function modelOptions() {
  const provider = $("provider").value;
  $("model-options").replaceChildren();
  (state.models[provider] || []).forEach(name => {
    const option = element("option");
    option.value = name;
    $("model-options").append(option);
  });
  $("model-name").value = state.provider === provider ? state.model : "";
}
function suggestedModel(provider, models) {
  const preferred = {
    Gemini:["gemini-3.5-flash", "gemini-3.5-flash-lite"],
    Claude:[],
    OpenAI:["gpt-4.1", "gpt-4.1-mini"]
  };
  return (preferred[provider] || []).find(name => models.includes(name)) || models[0] || "";
}
$("provider").addEventListener("change", () => { $("api-key").value = ""; modelOptions(); });
$("connect").addEventListener("click", () => busy($("connect"), async () => {
  const provider = $("provider").value;
  const key = $("api-key").value.trim();
  if (!key) throw new Error("API kalitini kiriting.");
  const result = await api("connect", {provider, key});
  $("api-key").value = "";
  await refresh();
  modelOptions();
  if (!$("model-name").value) $("model-name").value = suggestedModel(provider, result.models);
  message(provider + " ulandi. Modelni tanlab saqlang.");
}));
$("model-form").addEventListener("submit", event => {
  event.preventDefault();
  busy(event.submitter, async () => {
    await api("model", {provider:$("provider").value, model:$("model-name").value.trim()});
    await refresh();
    message("Faol model saqlandi.");
  });
});
for (const [form, route, field, key] of [
  ["open-form", "open", "repo-path", "path"], ["clone-form", "clone", "repo-url", "url"]
]) {
  $(form).addEventListener("submit", event => {
    event.preventDefault();
    busy(event.submitter, async () => {
      const result = await api(route, {[key]:$(field).value.trim()});
      $(field).value = "";
      await refresh();
      await openWorkspace(result.path);
      message("Repo ochildi.");
    });
  });
}
$("choose-folder").addEventListener("click", () => busy($("choose-folder"), async () => {
  const result = await api("choose-folder", {});
  if (result.path) $("repo-path").value = result.path;
}));
$("file-select").addEventListener("change", () => $("file-view").hidden = true);
$("view-file").addEventListener("click", () => busy($("view-file"), async () => {
  const result = await api("file", {path:currentRepo, selection:$("file-select").value});
  $("file-view").textContent = result.content || "O‘zgarish yo‘q.";
  $("file-view").hidden = false;
}));
$("run-review").addEventListener("click", () => busy($("run-review"), async () => {
  const preview = await api("file", {path:currentRepo, selection:$("file-select").value});
  if (!approveParts(preview.parts)) return;
  const result = await api("review", {path:currentRepo, selection:$("file-select").value});
  await refresh();
  showDetail(result.review);
}));
$("pr-form").addEventListener("submit", event => {
  event.preventDefault();
  busy(event.submitter, async () => {
    const url = $("pr-url").value.trim().replace(/\/+$/, "");
    const pull = await api("pull", {url});
    currentPull = url;
    pullParts = pull.parts;
    $("pr-title").textContent = url;
    $("pr-view").hidden = true;
    $("pr-workspace").hidden = false;
    message("PR ochildi.");
  });
});
$("view-pr").addEventListener("click", () => busy($("view-pr"), async () => {
  const result = await api("pull", {url:currentPull});
  $("pr-view").textContent = result.content + (result.truncated ? "\n… Matn hajmi cheklangan." : "");
  $("pr-view").hidden = false;
}));
$("review-pr").addEventListener("click", () => busy($("review-pr"), async () => {
  if (!approveParts(pullParts)) return;
  const result = await api("pull-review", {url:currentPull});
  await refresh();
  showDetail(result.review);
}));
refresh().then(() => {
  $("provider").value = state.provider;
  modelOptions();
}).catch(error => message(error.message, true));
