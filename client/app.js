// Live Server uses another port, so point it at the Node server
const API_URL = location.port === "3000" ? "/api/games" : "http://localhost:3000/api/games";
const STATUSES = ["Backlog", "Playing", "Completed", "Dropped"];
const $ = (id) => document.getElementById(id);

let currentStatus = "";
let editingId = null;
let latestRequest = 0;
let toastTimer, searchTimer;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function showToast(message) {
  clearTimeout(toastTimer);
  $("toast").textContent = message;
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 4000);
}

async function request(url, options) {
  const res = await fetch(url, options);
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

async function loadGames() {
  const requestId = ++latestRequest;
  const params = new URLSearchParams();
  const search = $("searchInput").value.trim();
  if (search) params.set("search", search);
  if (currentStatus) params.set("status", currentStatus);

  try {
    const [all, shown] = await Promise.all([request(API_URL), request(`${API_URL}?${params}`)]);
    if (requestId !== latestRequest) return;
    renderTabs(all);
    renderGames(shown, all.length);
  } catch {
    $("gamesList").innerHTML = `<div class="empty">Can't reach the server. Run <code>npm run dev</code> in the server folder, then try again.<br><button data-action="retry">Try again</button></div>`;
  }
}

function renderTabs(all) {
  $("tabs").innerHTML = ["", ...STATUSES].map((status) => {
    const count = status ? all.filter((g) => g.status === status).length : all.length;
    return `<button data-status="${status}" aria-pressed="${status === currentStatus}">${status || "All games"}<b>${count}</b></button>`;
  }).join("");
}

// Each title always gets the same cover colour
function coverStyle(title) {
  const hue = [...title].reduce((sum, ch) => sum + ch.codePointAt(0) * 7, 0) % 360;
  return `background:linear-gradient(160deg,hsl(${hue} 60% 46%),hsl(${(hue + 50) % 360} 65% 20%))`;
}

function renderGames(games, total) {
  const sort = $("sortSelect").value;
  games.sort((a, b) =>
    sort === "rating" ? b.rating - a.rating :
    sort === "title" ? a.title.localeCompare(b.title) : b.id - a.id
  );

  if (!games.length) {
    $("gamesList").innerHTML = total
      ? `<div class="empty">No games match. Try another search or status.</div>`
      : `<div class="empty">Your shelf is empty.<br><button data-action="add">Add your first game</button></div>`;
    return;
  }

  $("gamesList").innerHTML = games.map((g) => `
    <article class="game">
      <div class="cover" style="${coverStyle(g.title)}">
        <h3>${escapeHtml(g.title)}</h3>
        <span class="score" aria-label="Rating ${g.rating} out of 10">${g.rating}</span>
      </div>
      <div class="meta">${escapeHtml(g.platform)}, ${escapeHtml(g.genre)}</div>
      <div class="row">
        <span class="badge ${escapeHtml(g.status)}">${escapeHtml(g.status)}</span>
        <span>
          <button data-action="edit" data-id="${g.id}">Edit</button>
          <button data-action="delete" data-id="${g.id}">Delete</button>
        </span>
      </div>
    </article>`).join("");
}

function openForm(game) {
  $("gameForm").reset();
  $("formError").textContent = "";
  editingId = game?.id ?? null;
  $("formTitle").textContent = game ? "Edit game" : "Add game";
  if (game) {
    for (const field of ["title", "platform", "genre", "status", "rating"]) $(field).value = game[field];
  }
  $("gameDialog").showModal();
}

$("gameForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    title: $("title").value.trim(),
    platform: $("platform").value.trim(),
    genre: $("genre").value.trim(),
    status: $("status").value,
    rating: Number($("rating").value)
  };

  try {
    await request(editingId ? `${API_URL}/${editingId}` : API_URL, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    $("gameDialog").close();
    showToast("Game saved");
    loadGames();
  } catch (err) {
    $("formError").textContent = err.message;
  }
});

$("gamesList").addEventListener("click", async (e) => {
  const { action, id } = e.target.dataset;
  try {
    if (action === "add") openForm();
    if (action === "retry") loadGames();
    if (action === "edit") openForm(await request(`${API_URL}/${id}`));
    if (action === "delete" && confirm("Delete this game?")) {
      await request(`${API_URL}/${id}`, { method: "DELETE" });
      showToast("Game deleted");
      loadGames();
    }
  } catch (err) {
    showToast(err.message);
  }
});

$("tabs").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  currentStatus = button.dataset.status;
  loadGames();
});

$("addBtn").addEventListener("click", () => openForm());
$("cancelBtn").addEventListener("click", () => $("gameDialog").close());
$("sortSelect").addEventListener("change", loadGames);
$("searchInput").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadGames, 250);
});

loadGames();
