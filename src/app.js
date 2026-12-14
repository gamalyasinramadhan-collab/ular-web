let mediaStream = null;
let inferTimer = null;
let drawRafId = null;
let lastPredictions = [];
let isInferring = false;
let facingMode = "environment";
let bandungMapInstance = null;
let mapMarkers = [];

const videoEl = document.getElementById("webcamVideo");
const canvasEl = document.getElementById("overlayCanvas");
const placeholderEl = document.getElementById("cameraPlaceholder");
const statusTextEl = document.getElementById("cameraStatusText");
const resultsContainerEl = document.getElementById("detection-results");

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  renderSpeciesCatalog(SNAKE_SPECIES_BANDUNG);
  renderFacilityList();
  bindCameraControls();
  bindImageUpload();
});

// ================= NAVIGASI TAB =================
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

  if (targetTab !== "scanner") {
    stopCamera(false);
  }

  if (targetTab === "gis") {
    setTimeout(initBandungMap, 120);
  }
}

function initTabs() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
}

// ================= KAMERA & DETEKSI ROBOFLOW YOLO =================
function bindCameraControls() {
  document.getElementById("btnStartCam").addEventListener("click", startCamera);
  document.getElementById("btnStopCam").addEventListener("click", () => stopCamera(true));
  document.getElementById("btnSwitchCam").addEventListener("click", async () => {
    facingMode = facingMode === "environment" ? "user" : "environment";
    if (mediaStream) {
      stopCamera(false);
      await startCamera();
    }
  });
}

async function startCamera() {
  if (mediaStream) return;

  try {
    statusTextEl.textContent = "Status: Meminta izin akses kamera...";
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facingMode } },
      audio: false
    });

    videoEl.srcObject = mediaStream;
    await videoEl.play();

    canvasEl.width = videoEl.videoWidth || 640;
    canvasEl.height = videoEl.videoHeight || 480;
    canvasEl.classList.remove("hidden");
    placeholderEl.classList.add("hidden");

    statusTextEl.textContent = `Status: Kamera Aktif (${facingMode === "environment" ? "Belakang" : "Depan"}) • YOLO Aktif`;
    resultsContainerEl.innerHTML = `<span class="text-xs text-slate-400">Memindai frame kamera ke model Roboflow...</span>`;

    drawCameraLoop();
    inferTimer = setInterval(() => {
      runFrameInference(videoEl);
    }, 650);
  } catch (err) {
    statusTextEl.textContent = `Status: Gagal mengakses kamera (${err.message})`;
    resultsContainerEl.innerHTML = `<span class="text-xs text-rose-400">Izin kamera ditolak atau tidak tersedia pada perangkat ini.</span>`;
  }
}

function stopCamera(resetText = true) {
  if (inferTimer) {
    clearInterval(inferTimer);
    inferTimer = null;
  }
  if (drawRafId) {
    cancelAnimationFrame(drawRafId);
    drawRafId = null;
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
  lastPredictions = [];

  const ctx = canvasEl.getContext("2d");
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  videoEl.srcObject = null;
  canvasEl.classList.add("hidden");
  placeholderEl.classList.remove("hidden");

  if (resetText) {
    statusTextEl.textContent = "Status: Siaga • Model Roboflow YOLO";
    resultsContainerEl.innerHTML = `<span class="text-xs text-slate-400">Kamera dihentikan.</span>`;
  }
}

function drawCameraLoop() {
  const ctx = canvasEl.getContext("2d");

  const render = () => {
    if (!mediaStream) return;

    if (videoEl.videoWidth && (canvasEl.width !== videoEl.videoWidth || canvasEl.height !== videoEl.videoHeight)) {
      canvasEl.width = videoEl.videoWidth;
      canvasEl.height = videoEl.videoHeight;
    }

    ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);

    lastPredictions.forEach((pred) => {
      const matched = findMatchingSpecies(pred.class);
      const boxColor = matched?.dangerColor === "rose" ? "#f43f5e" : "#10b981";
      const x = pred.x - pred.width / 2;
      const y = pred.y - pred.height / 2;

      ctx.strokeStyle = boxColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, pred.width, pred.height);

      const label = `${matched ? matched.commonName : pred.class} (${Math.round(pred.confidence * 100)}%)`;
      ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
      const textWidth = ctx.measureText(label).width;

      ctx.fillStyle = boxColor;
      ctx.fillRect(x, Math.max(0, y - 24), textWidth + 14, 24);

      ctx.fillStyle = "#090d16";
      ctx.fillText(label, x + 7, Math.max(16, y - 7));
    });

    drawRafId = requestAnimationFrame(render);
  };

  drawRafId = requestAnimationFrame(render);
}

async function runFrameInference(video) {
  if (isInferring || !mediaStream || video.readyState < 2) return;
  isInferring = true;

  try {
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = 416;
    tempCanvas.height = 416;
    const tCtx = tempCanvas.getContext("2d");
    tCtx.drawImage(video, 0, 0, 416, 416);

    const base64Image = tempCanvas.toDataURL("image/jpeg", 0.75).split(",")[1];
    const scaleX = (video.videoWidth || 640) / 416;
    const scaleY = (video.videoHeight || 480) / 416;

    const url = `${ROBOFLOW_CONFIG.modelEndpoint}?api_key=${ROBOFLOW_CONFIG.apiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: base64Image
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    lastPredictions = (data.predictions || []).map((p) => ({
      ...p,
      x: p.x * scaleX,
      y: p.y * scaleY,
      width: p.width * scaleX,
      height: p.height * scaleY
    }));

    handlePredictions(lastPredictions);
  } catch (_) {
    // Abaikan gangguan jaringan sementara agar loop deteksi tetap berjalan
  } finally {
    isInferring = false;
  }
}

// Unggah Foto & Kirim ke Model Roboflow
function bindImageUpload() {
  const uploadInput = document.getElementById("imageUploadInput");
  const searchInput = document.getElementById("speciesSearchInput");

  uploadInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    stopCamera(false);
    const img = new Image();
    img.onload = async () => {
      canvasEl.width = img.width;
      canvasEl.height = img.height;
      canvasEl.classList.remove("hidden");
      placeholderEl.classList.add("hidden");

      const ctx = canvasEl.getContext("2d");
      ctx.drawImage(img, 0, 0, canvasEl.width, canvasEl.height);
      statusTextEl.textContent = `Status: Menganalisis gambar "${file.name}"...`;

      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = 416;
      tempCanvas.height = 416;
      tempCanvas.getContext("2d").drawImage(img, 0, 0, 416, 416);
      const base64Image = tempCanvas.toDataURL("image/jpeg", 0.85).split(",")[1];

      try {
        const url = `${ROBOFLOW_CONFIG.modelEndpoint}?api_key=${ROBOFLOW_CONFIG.apiKey}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: base64Image
        });
        const data = await res.json();
        const scaleX = img.width / 416;
        const scaleY = img.height / 416;

        const preds = (data.predictions || []).map((p) => ({
          ...p,
          x: p.x * scaleX,
          y: p.y * scaleY,
          width: p.width * scaleX,
          height: p.height * scaleY
        }));

        preds.forEach((pred) => {
          const matched = findMatchingSpecies(pred.class);
          const color = matched?.dangerColor === "rose" ? "#f43f5e" : "#10b981";
          const x = pred.x - pred.width / 2;
          const y = pred.y - pred.height / 2;
          ctx.strokeStyle = color;
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, pred.width, pred.height);

          const label = `${matched ? matched.commonName : pred.class} (${Math.round(pred.confidence * 100)}%)`;
          ctx.font = "bold 15px 'Plus Jakarta Sans', sans-serif";
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = color;
          ctx.fillRect(x, Math.max(0, y - 26), tw + 14, 26);
          ctx.fillStyle = "#090d16";
          ctx.fillText(label, x + 7, Math.max(17, y - 8));
        });

        handlePredictions(preds);
        statusTextEl.textContent = `Status: Selesai menganalisis "${file.name}"`;
      } catch (err) {
        statusTextEl.textContent = `Status: Gagal analisis gambar (${err.message})`;
      }
    };
    img.src = URL.createObjectURL(file);
  });

  if (searchInput) {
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
  }
}

function findMatchingSpecies(rawClass) {
  const lower = String(rawClass || "").toLowerCase();
  return SNAKE_SPECIES_BANDUNG.find((sp) => sp.keywords.some((kw) => lower.includes(kw))) || null;
}

function handlePredictions(preds) {
  if (!preds.length) {
    resultsContainerEl.innerHTML = `<span class="text-xs text-slate-400">Belum ada objek ular terdeteksi pada frame ini.</span>`;
    return;
  }

  resultsContainerEl.innerHTML = preds
    .map((p) => {
      const matched = findMatchingSpecies(p.class);
      const title = matched ? matched.commonName : p.class;
      return `
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <span>${title}</span>
          <span class="text-emerald-400">${Math.round(p.confidence * 100)}%</span>
        </span>`;
    })
    .join("");

  const topPred = [...preds].sort((a, b) => b.confidence - a.confidence)[0];
  const matchedSpecies = findMatchingSpecies(topPred.class);
  const confPct = (topPred.confidence * 100).toFixed(1);

  if (matchedSpecies) {
    updateDiagnosisCard(matchedSpecies, confPct);
  } else {
    document.getElementById("resCommonName").textContent = topPred.class;
    document.getElementById("resScientificName").textContent = `Label Model YOLO • Akurasi: ${confPct}%`;
    document.getElementById("resVenomType").textContent = "Perlu verifikasi visual / klinis";
    document.getElementById("resAntivenom").textContent = "Rujuk ke IGD RS Bandung (SABU)";
  }
}

function updateDiagnosisCard(species, confidence) {
  document.getElementById("resCommonName").textContent = species.commonName;
  document.getElementById("resScientificName").textContent = `${species.scientificName} • Akurasi YOLO: ${confidence}%`;
  document.getElementById("resVenomType").textContent = species.venomType;
  document.getElementById("resAntivenom").textContent = species.antivenom;

  const badge = document.getElementById("resDangerBadge");
  badge.textContent = species.dangerLevel;
  badge.className = "px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border shrink-0 ";
  if (species.dangerColor === "rose") {
    badge.className += "bg-rose-500/20 text-rose-300 border-rose-500/40";
  } else if (species.dangerColor === "amber") {
    badge.className += "bg-amber-500/20 text-amber-300 border-amber-500/40";
  } else {
    badge.className += "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
  }

  const listEl = document.getElementById("resFirstAidList");
  listEl.innerHTML = species.firstAid.map((step) => `<li>${step}</li>`).join("");
}

// ================= TAB 2: KATALOG MEDIS & SABU =================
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
        <article class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col justify-between gap-3">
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

// ================= TAB 3: PETA EVAKUASI BANDUNG =================
function initBandungMap() {
  if (bandungMapInstance) {
    setTimeout(() => bandungMapInstance.invalidateSize(), 150);
    return;
  }

  bandungMapInstance = L.map("bandungMap").setView([-6.9175, 107.6191], 12);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors • Wilayah Bandung, Indonesia",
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
      fillOpacity: 0.92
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
      <div onclick="focusFacility(${idx})" class="cursor-pointer p-3 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-emerald-500/40 transition">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
            fac.type === "hospital"
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-amber-500/15 text-amber-400"
          }">${fac.type === "hospital" ? "RUMAH SAKIT" : "POSKO DISKAR PB"}</span>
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
  if (!fac) return;
  if (!bandungMapInstance) {
    initBandungMap();
  }
  bandungMapInstance.setView([fac.lat, fac.lng], 15);
  if (mapMarkers[index]) {
    mapMarkers[index].openPopup();
  }
}
