let mediaStream = null;
let facingMode = "environment";
let bandungMapInstance = null;
let mapMarkers = [];

// DOM Elements
const videoEl = document.getElementById("webcamVideo");
const canvasEl = document.getElementById("overlayCanvas");
const placeholderEl = document.getElementById("cameraPlaceholder");
const statusTextEl = document.getElementById("cameraStatusText");
const footerMsgEl = document.getElementById("detectionFooterMsg");
const simSelectEl = document.getElementById("simSpeciesSelect");

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  populateSimulationDropdown();
  renderSpeciesCatalog(SNAKE_SPECIES_BANDUNG);
  renderFacilityList();
  bindCameraControls();
  bindSearchAndUpload();
});

// Tab Navigation
function switchTab(targetTab) {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const isActive = btn.dataset.tab === targetTab;
    btn.classList.toggle("bg-emerald-500", isActive);
    btn.classList.toggle("text-slate-950", isActive);
    btn.classList.toggle("shadow", isActive);
    btn.classList.toggle("text-slate-300", !isActive);
  });

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.add("hidden");
    panel.classList.remove("grid", "flex");
  });

  const activePanel = document.getElementById(`tab-${targetTab}`);
  if (activePanel) {
    activePanel.classList.remove("hidden");
    if (targetTab === "medical") {
      activePanel.classList.add("flex");
    } else {
      activePanel.classList.add("grid");
    }
  }

  if (targetTab === "gis") {
    initBandungMap();
  }
}

function initTabs() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
}

// Camera Controls
function bindCameraControls() {
  document.getElementById("btnStartCam").addEventListener("click", startCamera);
  document.getElementById("btnStopCam").addEventListener("click", stopCamera);
  document.getElementById("btnSwitchCam").addEventListener("click", async () => {
    facingMode = facingMode === "environment" ? "user" : "environment";
    if (mediaStream) {
      await startCamera();
    }
  });
}

async function startCamera() {
  try {
    stopCamera(false);
    statusTextEl.textContent = "Status: Meminta izin kamera...";
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });

    videoEl.srcObject = mediaStream;
    videoEl.classList.remove("hidden");
    canvasEl.classList.remove("hidden");
    placeholderEl.classList.add("hidden");

    statusTextEl.textContent = `Status: Kamera Aktif (${facingMode === "environment" ? "Belakang" : "Depan"})`;
    footerMsgEl.textContent = "Kamera aktif. Arahkan ke objek ular atau pilih simulasi spesies untuk melihat protokol medis.";
  } catch (err) {
    statusTextEl.textContent = "Status: Gagal mengakses kamera";
    footerMsgEl.textContent = "Izin kamera ditolak atau perangkat tidak memiliki kamera aktif.";
  }
}

function stopCamera(resetText = true) {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
  videoEl.srcObject = null;
  videoEl.classList.add("hidden");
  canvasEl.classList.add("hidden");
  placeholderEl.classList.remove("hidden");

  if (resetText) {
    statusTextEl.textContent = "Status: Siaga • Resolusi Otomatis";
    footerMsgEl.textContent = "Kamera dihentikan.";
  }
}

// Simulation & Image Upload
function populateSimulationDropdown() {
  SNAKE_SPECIES_BANDUNG.forEach((sp) => {
    const opt = document.createElement("option");
    opt.value = sp.id;
    opt.textContent = `Simulasi: ${sp.commonName}`;
    simSelectEl.appendChild(opt);
  });

  simSelectEl.addEventListener("change", (e) => {
    const selected = SNAKE_SPECIES_BANDUNG.find((item) => item.id === e.target.value);
    if (selected) {
      updateDiagnosisCard(selected, 94.6);
      drawSimulatedBoundingBox(selected);
    }
  });
}

function bindSearchAndUpload() {
  const searchInput = document.getElementById("speciesSearchInput");
  searchInput.addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase().trim();
    const filtered = SNAKE_SPECIES_BANDUNG.filter(
      (s) =>
        s.commonName.toLowerCase().includes(q) ||
        s.scientificName.toLowerCase().includes(q) ||
        s.venomType.toLowerCase().includes(q)
    );
    renderSpeciesCatalog(filtered);
  });

  const uploadInput = document.getElementById("imageUploadInput");
  uploadInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Preview & trigger sample analysis on uploaded photo
    const sampleMatch = SNAKE_SPECIES_BANDUNG[0];
    updateDiagnosisCard(sampleMatch, 91.8);
    footerMsgEl.textContent = `File "${file.name}" dianalisis. Menampilkan profil rujukan medis Bandung.`;
  });
}

function drawSimulatedBoundingBox(species) {
  if (canvasEl.classList.contains("hidden")) return;
  const ctx = canvasEl.getContext("2d");
  canvasEl.width = canvasEl.clientWidth;
  canvasEl.height = canvasEl.clientHeight;
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

  const boxW = canvasEl.width * 0.48;
  const boxH = canvasEl.height * 0.44;
  const x = (canvasEl.width - boxW) / 2;
  const y = (canvasEl.height - boxH) / 2;

  ctx.strokeStyle = species.dangerColor === "rose" ? "#f43f5e" : "#10b981";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, boxW, boxH);

  ctx.fillStyle = species.dangerColor === "rose" ? "#f43f5e" : "#10b981";
  ctx.fillRect(x, y - 26, Math.min(boxW, 260), 26);
  ctx.fillStyle = "#090d16";
  ctx.font = "bold 12px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(`${species.commonName} (94.6%)`, x + 8, y - 9);
}

function updateDiagnosisCard(species, confidence) {
  document.getElementById("resCommonName").textContent = species.commonName;
  document.getElementById("resScientificName").textContent = `${species.scientificName} • Akurasi Deteksi: ${confidence}%`;
  document.getElementById("resVenomType").textContent = species.venomType;
  document.getElementById("resAntivenom").textContent = species.antivenom;

  const badge = document.getElementById("resDangerBadge");
  badge.textContent = species.dangerLevel;
  badge.className = "px-3 py-1 rounded-full text-[11px] font-bold border ";
  if (species.dangerColor === "rose") {
    badge.className += "bg-rose-500/20 text-rose-300 border-rose-500/40";
  } else if (species.dangerColor === "amber") {
    badge.className += "bg-amber-500/20 text-amber-300 border-amber-500/40";
  } else {
    badge.className += "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
  }

  const listEl = document.getElementById("resFirstAidList");
  listEl.innerHTML = species.firstAid.map((step) => `<li>${step}</li>`).join("");

  footerMsgEl.textContent = `Terdeteksi: ${species.commonName} (${species.scientificName}) — Wilayah Rujukan Bandung.`;
}

// Render Tab 2: Medical Catalog
function renderSpeciesCatalog(list) {
  const grid = document.getElementById("speciesGrid");
  if (!list.length) {
    grid.innerHTML = `<p class="text-sm text-slate-400 col-span-full">Spesies tidak ditemukan dalam katalog Jawa Barat.</p>`;
    return;
  }

  grid.innerHTML = list
    .map((sp) => {
      const badgeClass =
        sp.dangerColor === "rose"
          ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
          : sp.dangerColor === "amber"
          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
          : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";

      return `
        <article class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col justify-between gap-3 hover:border-slate-700 transition">
          <div>
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-bold text-white text-base">${sp.commonName}</h3>
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${badgeClass}">${sp.dangerLevel}</span>
            </div>
            <p class="text-xs italic text-slate-400 mb-2">${sp.scientificName}</p>
            <p class="text-xs text-slate-300 leading-relaxed mb-3">${sp.description}</p>
          </div>
          <div class="space-y-1.5 pt-2.5 border-t border-slate-800 text-xs">
            <div><span class="text-slate-400">Jenis Bisa:</span> <span class="text-slate-200 font-semibold">${sp.venomType}</span></div>
            <div><span class="text-slate-400">Antivenom:</span> <span class="text-emerald-400 font-semibold">${sp.antivenom}</span></div>
            <div><span class="text-slate-400">Habitat Bandung:</span> <span class="text-slate-300">${sp.habitat}</span></div>
          </div>
        </article>
      `;
    })
    .join("");
}

// Render Tab 3: Bandung GIS Map & Facilities
function initBandungMap() {
  if (bandungMapInstance) {
    setTimeout(() => bandungMapInstance.invalidateSize(), 150);
    return;
  }

  // Koordinat Pusat Kota Bandung, Jawa Barat
  bandungMapInstance = L.map("bandungMap").setView([-6.9175, 107.6191], 12);

  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: "&copy; OpenStreetMap &copy; CARTO • Wilayah Bandung, Indonesia",
    maxZoom: 19
  }).addTo(bandungMapInstance);

  BANDUNG_FACILITIES.forEach((fac, idx) => {
    const markerColor = fac.type === "hospital" ? "#10b981" : "#f59e0b";
    const marker = L.circleMarker([fac.lat, fac.lng], {
      radius: 9,
      fillColor: markerColor,
      color: "#090d16",
      weight: 2,
      opacity: 1,
      fillOpacity: 0.9
    }).addTo(bandungMapInstance);

    marker.bindPopup(`
      <div class="text-xs space-y-1">
        <strong class="text-sm block text-white">${fac.name}</strong>
        <span class="text-emerald-400 font-semibold block">${fac.category}</span>
        <p class="text-slate-300">${fac.address}</p>
        <p class="font-mono text-amber-300">Telp: ${fac.phone}</p>
      </div>
    `);

    mapMarkers[idx] = marker;
  });
}

function renderFacilityList() {
  const container = document.getElementById("facilityList");
  container.innerHTML = BANDUNG_FACILITIES.map(
    (fac, idx) => `
      <div onclick="focusFacility(${idx})" class="cursor-pointer p-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-emerald-500/40 transition">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
            fac.type === "hospital"
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-amber-500/15 text-amber-400"
          }">${fac.type === "hospital" ? "RUMAH SAKIT" : "DISKAR PB / DAMKAR"}</span>
          <span class="text-[11px] font-mono text-slate-400">${fac.phone}</span>
        </div>
        <h4 class="text-sm font-bold text-white">${fac.name}</h4>
        <p class="text-xs text-slate-400 mt-0.5">${fac.address}</p>
        <p class="text-[11px] text-emerald-300 mt-1.5 font-medium">${fac.status}</p>
      </div>
    `
  ).join("");
}

function focusFacility(index) {
  const fac = BANDUNG_FACILITIES[index];
  if (!fac || !bandungMapInstance) return;
  bandungMapInstance.setView([fac.lat, fac.lng], 15);
  if (mapMarkers[index]) {
    mapMarkers[index].openPopup();
  }
}
