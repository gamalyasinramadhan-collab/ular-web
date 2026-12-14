const ROBOFLOW_CONFIG = {
  apiKey: "K7ce7ZVzoLF5O0URWUWF",
  modelEndpoint: "https://detect.roboflow.com/gamals-workspace-j10lj/ularlah-2-yolo11s-t1"
};

const EMERGENCY_CONTACTS = [
  { name: "Bandung Siaga (Darurat Terpadu)", phone: "112" },
  { name: "Mako Diskar PB Kota Bandung", phone: "(022) 7207113" },
  { name: "RSUP Dr. Hasan Sadikin (RSHS)", phone: "(022) 2034953" },
  { name: "RSUD Bandung Kiwari", phone: "(022) 86037777" }
];

const MEDICAL_DATABASE = [
  {
    species: "Ular Kobra Jawa (Naja sputatrix)",
    category: "Berbisa Tinggi",
    venom: "Neurotoksin & Sitotoksik",
    antidote: "SABU Polivalen (Bio Farma) / Antivenom Naja",
    dose: "Sesuai protokol klinis & evaluasi dokter IGD",
    stock: "Rujukan RSHS Bandung / RSUD Bandung Kiwari"
  },
  {
    species: "Ular Weling (Bungarus candidus)",
    category: "Berbisa Sangat Tinggi",
    venom: "Neurotoksin Pre/Post-sinaptik",
    antidote: "SABU Polivalen + Pemantauan Napas / ICU",
    dose: "Sesuai protokol klinis & evaluasi dokter IGD",
    stock: "Rujukan RSHS Bandung (Fasilitas ICU)"
  },
  {
    species: "Ular Welang (Bungarus fasciatus)",
    category: "Berbisa Tinggi",
    venom: "Neurotoksin",
    antidote: "SABU Polivalen (Bio Farma)",
    dose: "Sesuai protokol klinis & evaluasi dokter IGD",
    stock: "Rujukan Rumah Sakit Bandung Raya"
  },
  {
    species: "Ular Tanah (Calloselasma rhodostoma)",
    category: "Berbisa Tinggi",
    venom: "Hemotoksin & Nekrotik Lokal",
    antidote: "SABU Polivalen (Bio Farma)",
    dose: "Sesuai protokol klinis & evaluasi pembekuan darah",
    stock: "Rujukan RSHS Bandung / RSUD Al Ihsan"
  },
  {
    species: "Ular Hijau Ekor Merah (Trimeresurus albolabris)",
    category: "Berbisa Menengah–Tinggi",
    venom: "Hemotoksin",
    antidote: "Observasi Klinis & Terapi Suportif / SABU sesuai indikasi",
    dose: "Observasi & evaluasi koagulasi dokter jaga",
    stock: "RS Santo Borromeus / RSHS Bandung"
  },
  {
    species: "Ular Sanca Kembang (Malayopython reticulatus)",
    category: "Tidak Berbisa",
    venom: "Tidak Berbisa (Risiko Lilitan & Infeksi Luka)",
    antidote: "Perawatan Luka & Profilaksis Tetanus",
    dose: "Irigasi luka + Tetanus sesuai indikasi",
    stock: "Tersedia di Seluruh IGD Rumah Sakit"
  },
  {
    species: "Ular Pucuk (Ahaetulla prasina)",
    category: "Berbisa Ringan",
    venom: "Neurotoksin / Sitotoksin Ringan",
    antidote: "Simptomatik / Observasi",
    dose: "Observasi klinis sesuai gejala pasien",
    stock: "Tersedia di Seluruh IGD Rumah Sakit"
  }
];

const RELEASE_SITES = [
  {
    name: "Mako Diskar PB Kota Bandung (Jl. Sukabumi)",
    suitableFor: "Posko Utama Penyelamatan & Koordinasi Translokasi",
    zoneStatus: "Kantor pusat Diskar PB (Koordinasi pelepasan habitat aman)",
    distance: "Pusat Kota Bandung",
    lat: -6.9168,
    lon: 107.6322
  },
  {
    name: "UPT Diskar PB Wilayah Timur (Ujungberung)",
    suitableFor: "Posko Evakuasi Satwa Bandung Timur",
    zoneStatus: "Posko wilayah timur (Serah terima & koordinasi pelepasan)",
    distance: "Bandung Timur",
    lat: -6.9135,
    lon: 107.7024
  },
  {
    name: "UPT Diskar PB Wilayah Selatan (Tegallega)",
    suitableFor: "Posko Evakuasi Satwa Bandung Selatan",
    zoneStatus: "Posko wilayah selatan (Serah terima & koordinasi pelepasan)",
    distance: "Bandung Selatan",
    lat: -6.9355,
    lon: 107.6039
  },
  {
    name: "RSUP Dr. Hasan Sadikin (RSHS) Bandung",
    suitableFor: "Rujukan Medis Korban Gigitan & Layanan SABU",
    zoneStatus: "IGD 24 Jam (Rujukan utama Jawa Barat)",
    distance: "Bandung Utara–Tengah",
    lat: -6.8979,
    lon: 107.5989
  }
];
