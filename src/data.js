const ROBOFLOW_CONFIG = {
  apiKey: "K7ce7ZVzoLF5O0URWUWF", // disarankan dipindah ke env / proxy saat produksi
  modelEndpoint: "https://detect.roboflow.com/gamals-workspace-j10lj/ularlah-2-yolo11s-t1"
};

const EMERGENCY_CONTACTS = [
  { name: "JBPM HQ Penang", phone: "04-261 4444" },
  { name: "BBP George Town", phone: "04-224 4444" },
  { name: "BBP Bayan Lepas", phone: "04-643 4444" },
  { name: "BBP Butterworth", phone: "04-331 4444" }
];

const MEDICAL_DATABASE = [
  {
    species: "Naja kaouthia (Monocled Cobra)",
    category: "Berbisa Tinggi",
    venom: "Neurotoksin",
    antidote: "Monovalent Cobra Antivenom / SABU",
    dose: "10 Vial (IV Infusion)",
    stock: "RS Penang (15 Vial), RS Seberang Jaya (8 Vial)"
  },
  {
    species: "Ophiophagus hannah (King Cobra)",
    category: "Berbisa Sangat Tinggi",
    venom: "Neurotoksin & Cardiotoksin",
    antidote: "King Cobra Antivenom",
    dose: "10 - 15 Vial (IV Infusion)",
    stock: "RS Penang (6 Vial)"
  },
  {
    species: "Trimeresurus purpureomaculatus (Shore Pit Viper)",
    category: "Berbisa Tinggi",
    venom: "Hemotoksin",
    antidote: "Green Pit Viper Antivenom",
    dose: "5 Vial (IV Infusion)",
    stock: "RS Seberang Jaya (10 Vial), RS Kepala Batas (5 Vial)"
  },
  {
    species: "Calloselasma rhodostoma (Malayan Pit Viper)",
    category: "Berbisa Tinggi",
    venom: "Hemotoksin & Nekrotik",
    antidote: "Malayan Pit Viper Antivenom",
    dose: "5 Vial (IV Infusion)",
    stock: "RS Kepala Batas (8 Vial), RS Penang (5 Vial)"
  },
  {
    species: "Bungarus candidus (Malayan Krait)",
    category: "Berbisa Tinggi",
    venom: "Neurotoksin Pre-sinaptik",
    antidote: "Malayan Krait Antivenom / Polyvalent Elapid",
    dose: "10 Vial (IV Infusion)",
    stock: "RS Penang (4 Vial)"
  },
  {
    species: "Malayopython reticulatus (Reticulated Python)",
    category: "Tidak Berbisa",
    venom: "Tidak Berbisa (Risiko Infeksi Luka)",
    antidote: "Perawatan Luka & Tetanus Toxoid",
    dose: "Irigrasi Luka + Tetanus sesuai indikasi",
    stock: "Tersedia di Semua Rumah Sakit"
  },
  {
    species: "Ahaetulla prasina (Oriental Whip Snake)",
    category: "Berbisa Ringan",
    venom: "Neurotoksin / Sitotoksin Ringan",
    antidote: "Simptomatik / Observasi",
    dose: "Observasi Klinis 4 - 6 Jam",
    stock: "Tersedia di Semua Rumah Sakit"
  }
];

const RELEASE_SITES = [
  {
    name: "Taman Negara Pulau Pinang (Teluk Bahang)",
    suitableFor: "Sawa Batik, Tedung, Ular Pucuk",
    zoneStatus: "Jauh dari permukiman (Direkomendasikan)",
    distance: "22 km dari George Town",
    lat: 5.4600,
    lon: 100.1983
  },
  {
    name: "Hutan Simpan Cherok Tokun (Bukit Mertajam)",
    suitableFor: "Ular Kapak, Katam, Sawa",
    zoneStatus: "Hutan kawasan Seberang Perai",
    distance: "28 km dari George Town",
    lat: 5.3621,
    lon: 100.4908
  },
  {
    name: "Hutan Lipur Bukit Panchor (Nibong Tebal)",
    suitableFor: "Sawa, Ular Air, Bisa Sedang",
    zoneStatus: "Kawasan selatan",
    distance: "45 km dari George Town",
    lat: 5.1581,
    lon: 100.4870
  },
  {
    name: "Hutan Simpan Pantai Acheh (Balik Pulau)",
    suitableFor: "Tedung Selar / Kapak Bakau",
    zoneStatus: "Zona konservasi terpencil",
    distance: "30 km dari George Town",
    lat: 5.4200,
    lon: 100.1800
  }
];