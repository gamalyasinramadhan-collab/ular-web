let videoStream = null;
let inferTimer = null;
let drawRafId = null;
let lastPredictions = [];
let leafletMap = null;
let isInferring = false;
let currentFacingMode = "environment";

document.addEventListener("DOMContentLoaded", () => {
  renderEmergencyList();
  renderMedicalTable();
  populateAiSpeciesSelect();
  renderReleaseSites();
  updateActiveNav("home");
});

function navigateTo(viewName) {
  const views = ["home", "user", "medical", "firefighter"];
  views.forEach((v) => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.classList.toggle("hidden", v !== viewName);
  });

  if (viewName !== "user") {
    stopCameraDetection();
  }

  if (viewName === "firefighter") {
    setTimeout(initReleaseMap, 120);
  }

  updateActiveNav(viewName);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateActiveNav(activeView) {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    const isActive = btn.dataset.nav === activeView;
    btn.className = isActive
      ? "nav-btn px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold text-slate-950 bg-emerald-500 shadow transition shrink-0 cursor-pointer"
      : "nav-btn px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition shrink-0 cursor-pointer";
  });
}

// ================= MODUL DETEKSI KAMERA & MODEL ROBOFLOW =================
async function startCameraDetection() {
  const video = document.getElementById("video-feed");
  const canvas = document.getElementById("canvas-overlay");
  const placeholder = document.getElementById("cam-placeholder");
  const statusEl = document.getElementById("cam-status");

  if (videoStream) return;

  try {
    statusEl.textContent = "Status: Meminta izin akses kamera...";
    videoStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: currentFacingMode } },
      audio: false
    });

    video.srcObject = videoStream;
    await video.play();

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    placeholder.classList.add("hidden");
    statusEl.textContent = `Status: Kamera Aktif (${currentFacingMode === "environment" ? "Belakang" : "Depan"}) • Model Terhubung`;

    drawLoop(video, canvas);

    inferTimer = setInterval(() => {
      runFrameInference(video);
    }, 650);
  } catch (err) {
    statusEl.textContent = `Status: Gagal mengakses kamera (${err.message})`;
  }
}

async function switchCameraFacing() {
  currentFacingMode = currentFacingMode === "environment" ? "user" : "environment";
  if (videoStream) {
    stopCameraDetection();
    await startCameraDetection();
  }
}

function stopCameraDetection() {
  if (inferTimer) {
    clearInterval(inferTimer);
    inferTimer = null;
  }
  if (drawRafId) {
    cancelAnimationFrame(drawRafId);
    drawRafId = null;
  }
  if (videoStream) {
    videoStream.getTracks().forEach((t) => t.stop());
    videoStream = null;
  }
  lastPredictions = [];

  const canvas = document.getElementById("canvas-overlay");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  const placeholder = document.getElementById("cam-placeholder");
  const statusEl = document.getElementById("cam-status");
  if (placeholder) placeholder.classList.remove("hidden");
  if (statusEl) statusEl.textContent = "Status: Siaga";
}

function drawLoop(video, canvas) {
  const ctx = canvas.getContext("2d");

  const render = () => {
    if (!videoStream) return;
    if (video.videoWidth && (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    lastPredictions.forEach((pred) => {
      const x = pred.x - pred.width / 2;
      const y = pred.y - pred.height / 2;

      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, pred.width, pred.height);

      const label = `${pred.class} (${Math.round(pred.confidence * 100)}%)`;
      ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
      const textWidth = ctx.measureText(label).width;

      ctx.fillStyle = "#10b981";
      ctx.fillRect(x, Math.max(0, y - 24), textWidth + 14, 24);

      ctx.fillStyle = "#062016";
      ctx.fillText(label, x + 7, Math.max(16, y - 7));
    });

    drawRafId = requestAnimationFrame(render);
  };

  drawRafId = requestAnimationFrame(render);
}

async function runFrameInference(video) {
  if (isInferring || !videoStream || video.readyState < 2) return;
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

    renderDetectionChips(lastPredictions);
  } catch (_) {
    // Abaikan gangguan jaringan sesaat agar pemindaian terus berjalan
  } finally {
    isInferring = false;
  }
}

function renderDetectionChips(preds) {
  const container = document.getElementById("detection-results");
  if (!preds.length) {
    container.innerHTML = `<span class="text-xs text-slate-400">Tidak ada objek ular terdeteksi pada tampilan kamera saat ini.</span>`;
    return;
  }

  container.innerHTML = preds
    .map(
      (p) => `
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
        <span>Terdeteksi: ${p.class}</span>
        <span class="text-emerald-400">${Math.round(p.confidence * 100)}%</span>
      </span>`
    )
    .join("");
}

function renderEmergencyList() {
  const ul = document.getElementById("emergency-list");
  ul.innerHTML = EMERGENCY_CONTACTS.map(
    (c) => `
      <li class="flex items-center justify-between gap-2 py-1.5 border-b border-white/5 last:border-none">
        <span class="text-slate-300 text-xs sm:text-sm">${c.name}</span>
        <a href="tel:${c.phone.replace(/[^0-9+]/g, "")}" class="font-mono font-semibold text-emerald-400 hover:underline text-xs sm:text-sm shrink-0">${c.phone}</a>
      </li>`
  ).join("");
}

// ================= MODUL LAYANAN MEDIS =================
function switchMedicalTab(tab) {
  const isDb = tab === "db";
  document.getElementById("med-tab-db").classList.toggle("hidden", !isDb);
  document.getElementById("med-tab-ai").classList.toggle("hidden", isDb);

  document.getElementById("tab-btn-db").className = isDb
    ? "px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-sky-500 text-slate-950 transition cursor-pointer"
    : "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white/5 hover:bg-white/10 text-slate-300 transition cursor-pointer";

  document.getElementById("tab-btn-ai").className = !isDb
    ? "px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-sky-500 text-slate-950 transition cursor-pointer"
    : "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white/5 hover:bg-white/10 text-slate-300 transition cursor-pointer";
}

function renderMedicalTable() {
  const query = (document.getElementById("med-search")?.value || "").toLowerCase().trim();
  const tbody = document.getElementById("med-tbody");
  const countEl = document.getElementById("med-count");

  const filtered = MEDICAL_DATABASE.filter((item) =>
    Object.values(item).some((val) => String(val).toLowerCase().includes(query))
  );

  countEl.textContent = `Menampilkan ${filtered.length} dari ${MEDICAL_DATABASE.length} spesies`;

  tbody.innerHTML = filtered
    .map(
      (item) => `
      <tr class="hover:bg-white/[0.03] transition">
        <td class="p-3.5 font-bold text-white">${item.species}</td>
        <td class="p-3.5"><span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300">${item.category}</span></td>
        <td class="p-3.5 text-slate-300">${item.venom}</td>
        <td class="p-3.5 text-emerald-300 font-semibold">${item.antidote}</td>
        <td class="p-3.5 text-slate-300">${item.dose}</td>
        <td class="p-3.5 text-slate-400 text-xs">${item.stock}</td>
      </tr>`
    )
    .join("");
}

function populateAiSpeciesSelect() {
  const select = document.getElementById("ai-species");
  select.innerHTML =
    `<option value="">-- Pilih Spesies Ular --</option>` +
    MEDICAL_DATABASE.map((m) => `<option value="${m.species}">${m.species}</option>`).join("");
}

function generateMedicalAdvice() {
  const species = document.getElementById("ai-species").value;
  const checkedSymptoms = Array.from(document.querySelectorAll(".sym-cb:checked")).map((cb) => cb.value);
  const out = document.getElementById("ai-output");

  if (!species) {
    out.classList.remove("hidden");
    out.innerHTML = `<p class="text-amber-300 font-medium">Silakan pilih spesies ular terlebih dahulu.</p>`;
    return;
  }

  const info = MEDICAL_DATABASE.find((m) => m.species === species);
  out.classList.remove("hidden");
  out.innerHTML = `
    <div class="font-bold text-white text-base">${info.species}</div>
    <p><span class="text-slate-400">Tingkat Bahaya:</span> <strong class="text-sky-300">${info.category}</strong></p>
    <p><span class="text-slate-400">Jenis Bisa:</span> ${info.venom}</p>
    <p><span class="text-slate-400">Antivenom / Terapi:</span> <strong class="text-emerald-300">${info.antidote}</strong></p>
    <p><span class="text-slate-400">Protokol Awal:</span> ${info.dose}</p>
    <p><span class="text-slate-400">Rujukan Rumah Sakit:</span> ${info.stock}</p>
    <p><span class="text-slate-400">Gejala Terpilih:</span> ${checkedSymptoms.length ? checkedSymptoms.join(", ") : "Belum ada gejala dipilih"}</p>
    <p class="text-xs text-slate-400 pt-2 border-t border-white/10">Catatan: Keputusan terapi akhir dan pemantauan reaksi alergi tetap mengikuti protokol dokter jaga IGD.</p>
  `;
}

// ================= MODUL TIM EVAKUASI & PEMADAM KEBAKARAN =================
function initReleaseMap() {
  const mapContainer = document.getElementById("release-map");
  if (!mapContainer) return;

  if (!leafletMap) {
    leafletMap = L.map("release-map").setView([-6.9175, 107.6191], 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; Kontributor OpenStreetMap • Bandung",
      maxZoom: 19
    }).addTo(leafletMap);

    RELEASE_SITES.forEach((site) => {
      L.marker([site.lat, site.lon])
        .addTo(leafletMap)
        .bindPopup(`<strong>${site.name}</strong><br>${site.suitableFor}<br>${site.distance}`);
    });
  } else {
    leafletMap.invalidateSize();
  }
}

function focusSiteOnMap(lat, lon, name) {
  initReleaseMap();
  leafletMap.setView([lat, lon], 14, { animate: true });
  L.popup().setLatLng([lat, lon]).setContent(`<strong>${name}</strong>`).openOn(leafletMap);
}

function renderReleaseSites() {
  const container = document.getElementById("site-list");
  container.innerHTML = RELEASE_SITES.map((site) => {
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lon}`;
    return `
      <div class="glass-card rounded-2xl p-4 space-y-2 hover:border-amber-500/30 transition">
        <div class="flex items-start justify-between gap-2">
          <h3 class="font-bold text-white text-sm">${site.name}</h3>
          <span class="text-xs text-amber-300 font-semibold shrink-0">${site.distance}</span>
        </div>
        <p class="text-xs text-slate-300"><span class="text-slate-400">Fungsi:</span> ${site.suitableFor}</p>
        <p class="text-xs text-slate-400">${site.zoneStatus}</p>
        <div class="flex items-center gap-2 pt-2">
          <button onclick="focusSiteOnMap(${site.lat}, ${site.lon}, '${site.name.replace(/'/g, "\\'")}')"
            class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 transition cursor-pointer">
            Fokus di Peta
          </button>
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer"
            class="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-xs font-bold text-amber-300 transition">
            Buka Google Maps
          </a>
        </div>
      </div>`;
  }).join("");
}

function updateSopProgress() {
  const checkboxes = Array.from(document.querySelectorAll(".sop-item"));
  const checkedCount = checkboxes.filter((cb) => cb.checked).length;
  document.getElementById("sop-progress").textContent = `${checkedCount} / ${checkboxes.length} Selesai`;
}
