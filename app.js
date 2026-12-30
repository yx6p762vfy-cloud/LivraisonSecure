import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const form = document.querySelector("#reservationForm");
const steps = [...document.querySelectorAll(".form-step")];
const continueBtn = document.querySelector("#continueBtn");
const backBtn = document.querySelector("#backBtn");
const submitBtn = document.querySelector("#submitBtn");
const message = document.querySelector("#formMessage");
const stepCounter = document.querySelector("#stepCounter");
const progressBar = document.querySelector("#progressBar");
const deliveryDate = document.querySelector("#deliveryDate");

const supabaseReady =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("TON-PROJET") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("TA_CLE");

const supabase = supabaseReady
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

deliveryDate.min = new Date().toISOString().split("T")[0];

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `form-message ${type}`;
}

function showStep(number) {
  steps.forEach((step) => step.classList.toggle("active", Number(step.dataset.step) === number));
  stepCounter.innerHTML = number === 1 ? '01 <span>/ 02</span>' : '02 <span>/ 02</span>';
  progressBar.style.width = number === 1 ? "50%" : "100%";
  message.textContent = "";
  message.className = "form-message";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function validateStep(stepNumber) {
  const currentStep = steps.find((step) => Number(step.dataset.step) === stepNumber);
  const fields = [...currentStep.querySelectorAll("input, select")];
  for (const field of fields) {
    if (!field.checkValidity()) {
      field.reportValidity();
      field.focus();
      return false;
    }
    if (field.type === "number" && Number(field.value) < 1) {
      field.setCustomValidity("La quantité doit être au minimum de 1.");
      field.reportValidity();
      field.focus();
      field.setCustomValidity("");
      return false;
    }
  }
  return true;
}

continueBtn.addEventListener("click", () => {
  if (validateStep(1)){ showStep(2);}
});

backBtn.addEventListener("click", () => showStep(1));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateStep(2)) return;

  if (!supabase) {
    showMessage("La connexion Supabase n'est pas configurée. Complète supabase-config.js puis réessaie.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = "Enregistrement…";

  const values = Object.fromEntries(new FormData(form).entries());
  // Les valeurs sont enregistrées telles que saisies, sans transformation métier.
  // La date d'enregistrement est ajoutée par la base de données.
  const { data, error } = await supabase
    .from("reservations")
    .insert([values]);

if (error) {
    console.error("Erreur Supabase :", error);
    throw error;
}

  if (error) {
    console.error("Erreur Supabase :", error);
    showMessage("Impossible d'enregistrer la réservation. Vérifie la configuration Supabase et les règles SQL. Détail : " + error.message);
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Sécuriser la livraison <span>↗</span>';
    return;
  }

  window.location.href = `confirmation.html?ref=${encodeURIComponent(data.id)}`;
});
