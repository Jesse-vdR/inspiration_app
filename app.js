const API = location.hostname === "localhost" || location.hostname === "127.0.0.1"
  ? "http://localhost:8000"
  : "https://api.jesselab.space";

document.getElementById("year").textContent = new Date().getFullYear();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}

const auth = document.getElementById("auth");
if (auth) renderAuth();

const projectsSection = document.getElementById("projects");
if (projectsSection) renderProjects();

async function renderAuth() {
  try {
    const res = await fetch(`${API}/v1/me`, { credentials: "include" });
    if (res.ok) {
      const u = await res.json();
      const label = u.name || u.display_name || u.email;
      auth.innerHTML = `
        ${u.avatar_url ? `<img src="${u.avatar_url}" alt="">` : ""}
        <span>${label}</span>
        <button id="logout">sign out</button>`;
      document.getElementById("logout").onclick = signOut;
    } else {
      const next = encodeURIComponent(location.origin + "/");
      auth.innerHTML = `<a href="${API}/v1/auth/google/login?next=${next}">sign in with Google</a>`;
    }
  } catch {
    auth.innerHTML = `<span class="dim">api unreachable</span>`;
  }
}

async function renderProjects() {
  let projects;
  try {
    const res = await fetch(`${API}/v1/projects`, { credentials: "include" });
    if (!res.ok) return;
    projects = await res.json();
  } catch {
    return;
  }

  const ul = projectsSection.querySelector("ul");
  if (projects.length === 0) {
    ul.innerHTML = `<li class="empty">no projects yet — send a Telegram message to start one</li>`;
  } else {
    ul.innerHTML = projects.map(p => `
      <li>
        <a href="/${p.slug}">${p.slug}</a>
        <span class="meta">${p.entry_count} ${p.entry_count === 1 ? "entry" : "entries"} · ${relTime(p.last_intake_at)}</span>
      </li>`).join("");
  }
  document.querySelector(".about").hidden = true;
  projectsSection.hidden = false;
}

function relTime(iso) {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso)) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 2592000) return `${Math.floor(s / 86400)}d ago`;
  if (s < 31536000) return `${Math.floor(s / 2592000)}mo ago`;
  return `${Math.floor(s / 31536000)}y ago`;
}

async function signOut() {
  await fetch(`${API}/v1/auth/logout`, { method: "POST", credentials: "include" });
  location.reload();
}
