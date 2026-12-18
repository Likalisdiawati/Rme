const patients = [];
const navigationLinks = document.querySelectorAll("[data-view-link]");
const views = document.querySelectorAll("[data-view]");
const pageTitle = document.querySelector("#page-title");
const patientForm = document.querySelector("#patient-form");
const formMessage = document.querySelector("#form-message");
const toast = document.querySelector("#toast");
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
  .toISOString()
  .slice(0, 10);
let toastTimeout;

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(today);
document.querySelector("#current-year").textContent = String(today.getFullYear());
document.querySelector("#visit-date").value = localDate;
patientForm.elements.birthDate.max = localDate;
patientForm.elements.visitDate.min = localDate;

function showView(name) {
  const titles = { home: "Beranda", dashboard: "Dashboard", patients: "Data pasien" };
  if (!titles[name]) return;

  views.forEach((view) => {
    const isActive = view.dataset.view === name;
    view.hidden = !isActive;
    view.classList.toggle("active", isActive);
  });
  navigationLinks.forEach((link) => {
    const isActive = link.dataset.viewLink === name;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  pageTitle.textContent = titles[name];
  if (location.hash !== `#${name === "patients" ? "pasien" : name}`) {
    history.replaceState(null, "", `#${name === "patients" ? "pasien" : name}`);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.go));
});
navigationLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showView(link.dataset.viewLink);
  });
});
window.addEventListener("hashchange", () => {
  const hash = location.hash.slice(1);
  showView(hash === "pasien" ? "patients" : hash || "home");
});

function formatDate(value) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase("id-ID"))
    .join("");
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  row.append(cell);
}

function renderDashboard() {
  const recentPatients = document.querySelector("#recent-patients");
  const emptyState = document.querySelector("#dashboard-empty");
  recentPatients.replaceChildren();

  document.querySelector("#visit-count").textContent = String(patients.length);
  document.querySelector("#patient-count").textContent = String(
    new Set(patients.map((patient) => patient.name.toLocaleLowerCase("id-ID"))).size,
  );
  document.querySelector("#today-count").textContent = String(
    patients.filter((patient) => patient.visitDate === localDate).length,
  );
  emptyState.hidden = patients.length > 0;

  patients.slice(-5).reverse().forEach((patient) => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const person = document.createElement("span");
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = initials(patient.name);
    person.className = "person-cell";
    person.append(avatar, document.createTextNode(patient.name));
    nameCell.append(person);
    row.append(nameCell);

    addCell(row, formatDate(patient.visitDate));
    addCell(row, patient.service);
    addCell(row, patient.provider);

    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "status-pill";
    status.textContent = "Terdaftar";
    statusCell.append(status);
    row.append(statusCell);
    recentPatients.append(row);
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 3000);
}

patientForm.addEventListener("reset", () => {
  window.setTimeout(() => {
    document.querySelector("#visit-date").value = localDate;
    formMessage.textContent = "";
  }, 0);
});

patientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!patientForm.reportValidity()) return;

  const formData = new FormData(patientForm);
  const patient = {
    name: String(formData.get("name")).trim(),
    birthDate: String(formData.get("birthDate")),
    gender: String(formData.get("gender")),
    phone: String(formData.get("phone")).trim(),
    visitDate: String(formData.get("visitDate")),
    service: String(formData.get("service")),
    provider: String(formData.get("provider")).trim(),
    notes: String(formData.get("notes")).trim(),
  };
  if (!patient.name || !patient.provider) {
    formMessage.textContent = "Nama pasien dan tenaga kesehatan harus diisi.";
    return;
  }
  if (patient.visitDate < localDate) {
    formMessage.textContent = "Tanggal kunjungan tidak boleh sebelum hari ini.";
    patientForm.elements.visitDate.focus();
    return;
  }

  patients.push(patient);
  renderDashboard();
  patientForm.reset();
  formMessage.textContent = "Data demo berhasil ditambahkan untuk sesi ini.";
  showToast("Kunjungan berhasil ditambahkan.");
});

const initialHash = location.hash.slice(1);
showView(initialHash === "pasien" ? "patients" : initialHash || "home");
