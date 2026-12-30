import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const ready = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("TON-PROJET")
  && SUPABASE_ANON_KEY.length > 20 && !SUPABASE_ANON_KEY.includes("TA_CLE");
const supabase = ready ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const loginPanel = document.querySelector("#loginPanel");
const dashboard = document.querySelector("#dashboard");
const loginForm = document.querySelector("#loginForm");
const message = document.querySelector("#adminMessage");
const rows = document.querySelector("#reservationRows");
const count = document.querySelector("#reservationCount");

function say(text, type = "error") {
  message.textContent = text;
  message.className = `form-message ${type}`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function showDashboard(isLoggedIn) {
  loginPanel.classList.toggle("hidden", isLoggedIn);
  dashboard.classList.toggle("hidden", !isLoggedIn);
}

async function loadReservations() {
  count.textContent = "Chargement…";
  const { data, error } = await supabase
    .from("reservations")
    .select("id, created_at, nom, prenoms, rue, numero_rue, ville, code_postal, pays, telephone, date_livraison, quantite, nom_produit")
    .order("created_at", { ascending: false });

  if (error) {
    count.textContent = "Erreur de lecture : " + error.message;
    rows.innerHTML = "";
    return;
  }

  count.textContent = `${data.length} réservation(s)`;
  if (!data.length) {
    rows.innerHTML = '<tr><td colspan="6">Aucune réservation pour le moment.</td></tr>';
    return;
  }

  rows.innerHTML = data.map((item) => `
    <tr>
      <td>${escapeHTML(new Date(item.created_at).toLocaleString("fr-FR"))}</td>
      <td>${escapeHTML(item.prenoms)} ${escapeHTML(item.nom)}</td>
      <td>${escapeHTML(item.numero_rue)} ${escapeHTML(item.rue)}, ${escapeHTML(item.ville)} ${escapeHTML(item.code_postal)}, ${escapeHTML(item.pays)}</td>
      <td>${escapeHTML(item.telephone)}</td>
      <td>${escapeHTML(item.date_livraison)}</td>
      <td>${escapeHTML(item.quantite)} × ${escapeHTML(item.nom_produit)}</td>
    </tr>`).join("");
}

async function refreshSession() {
  if (!supabase) {
    say("Configure d'abord supabase-config.js avec l'URL et la clé publique de ton projet.");
    return;
  }
  const { data } = await supabase.auth.getSession();
  showDashboard(Boolean(data.session));
  if (data.session) await loadReservations();
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabase) return say("Configure d'abord supabase-config.js.");
  const button = document.querySelector("#loginBtn");
  button.disabled = true;
  const { error } = await supabase.auth.signInWithPassword({
    email: document.querySelector("#adminEmail").value,
    password: document.querySelector("#adminPassword").value
  });
  button.disabled = false;
  if (error) return say("Connexion impossible : " + error.message);
  say("");
  await refreshSession();
});

document.querySelector("#logoutBtn").addEventListener("click", async () => {
  await supabase.auth.signOut();
  showDashboard(false);
});

refreshSession();
