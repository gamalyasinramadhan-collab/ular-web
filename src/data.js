const ROBOFLOW_CONFIG = {
  apiKey: "K7ce7ZVzoLF5O0URWUWF", // disarankan dipindah ke env / proxy saat produksi
  modelEndpoint: "https://detect.roboflow.com/gamals-workspace-j10lj/ularlah-2-yolo11s-t1"
};

const EMERGENCY_CONTACTS = [
  { name: "Bandung Siaga (Darurat Terpadu)", phone: "112" },
  { name: "Mako Diskar PB Kota Bandung (Jl. Sukabumi)", phone: "(022) 7207113" },
  { name: "RSUP Dr. Hasan Sadikin (RSHS) Bandung", phone: "(022) 2034953" },
  { name: "RSUD Bandung Kiwari", phone: "(022) 86037777" }
];

const MEDICAL_DATABASE = [
  {
    species: "Naja sputatrix (Kobra Jawa)",
    category: "Berbisa Tinggi",
    venom: "Neurotoksin & Sitotoksin",
    antidote: "SABU Polivalen (Bio Farma) / Antivenom Naja",
    dose: "Sesuai protokol klinis & evaluasi dokter IGD",
    stock: "Rujukan RSHS Bandung / RSUD Bandung Kiwari"
  },
  {
    species: "Bungarus candidus (Weling)",
    category: "Berbisa Sangat Tinggi",
    venom: "Neurotoksin Pre/Post-sinaptik",
    antidote: "SABU Polivalen + Pemantauan Napas/ICU",
    dose: "Sesuai protokol klinis & evaluasi dokter IGD",
    stock: "Rujukan RSHS Bandung (Fasilitas ICU)"
  },
  {
    species: "Bungarus fasciatus (Welang)",
    category: "Berbisa Tinggi",
    venom: "Neurotoksin",
    antidote: "SABU Polivalen (Bio Farma)",
    dose: "Sesuai protokol klinis & evaluasi dokter IGD",
    stock: "Rujukan RS Rujukan Bandung Raya"
  },
  {
    species: "Calloselasma rhodostoma (Ular Tanah)",
    category: "Berbisa Tinggi",
    venom: "Hemotoksin & Nekrotik Lokal",
    antidote: "SABU Polivalen (Bio Farma)",
    dose: "Sesuai protokol klinis & evaluasi WBCT dokter IGD",
    stock: "Rujukan RSHS Bandung / RSUD Al Ihsan"
  },
  {
    species: "Trimeresurus albolabris (Ular Hijau Ekor Merah)",
    category: "Berbisa Menengah–Tinggi",
    venom: "Hemotoksin",
    antidote: "Observasi Klinis & Terapi Suportif / SABU sesuai indikasi",
    dose: "Observasi & evaluasi koagulasi dokter jaga",
    stock: "RS Santo Borromeus / RSHS Bandung"
  },
  {
    species: "Malayopython reticulatus (Sanca Kembang)",
    category: "Tidak Berbisa",
    venom: "Tidak Berbisa (Risiko Lilitan & Infeksi Luka)",
    antidote: "Perawatan Luka & Profilaksis Tetanus",
    dose: "Irigrasi luka + Tetanus sesuai indikasi",
    stock: "Tersedia di IGD / Fasilitas Kesehatan"
  },
  {
    species: "Ahaetulla prasina (Ular Pucuk)",
    category: "Berbisa Ringan",
    venom: "Neurotoksin / Sitotoksin Ringan",
    antidote: "Simptomatik / Observasi",
    dose: "Observasi klinis sesuai gejala",
    stock: "Tersedia di IGD / Fasilitas Kesehatan"
  }
];

const RELEASE_SITES = [
  {
    name: "Mako Diskar PB Kota Bandung (Jl. Sukabumi)",
    suitableFor: "Koordinasi Rescue & Penanganan Awal Satwa",
    zoneStatus: "Posko utama Diskar PB (Bukan hutan lepas bebas)",
    distance: "Pusat Kota Bandung",
    lat: -6.9168,
    lon: 107.6322
  },
  {
    name: "UPT Diskar PB Wilayah Timur (Ujungberung)",
    suitableFor: "Koordinasi Evakuasi & Translokasi Bandung Timur",
    zoneStatus: "Posko wilayah timur (Koordinasi habitat aman)",
    distance: "Bandung Timur",
    lat: -6.9135,
    lon: 107.7024
  },
  {
    name: "UPT Diskar PB Wilayah Selatan (Tegallega)",
    suitableFor: "Koordinasi Evakuasi & Translokasi Bandung Selatan",
    zoneStatus: "Posko wilayah selatan (Koordinasi habitat aman)",
    distance: "Bandung Selatan",
    lat: -6.9355,
    lon: 107.6039
  },
  {
    name: "RSUP Dr. Hasan Sadikin (RSHS) — Rujukan Medis",
    suitableFor: "Penanganan Klinis Korban Gigitan & SABU",
    zoneStatus: "IGD 24 Jam (Rujukan utama)",
    distance: "Bandung Utara-Tengah",
    lat: -6.8979,
    lon: 107.5989
  }
];
