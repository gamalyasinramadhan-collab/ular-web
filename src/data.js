// Konfigurasi Model Roboflow YOLO Milikmu
const ROBOFLOW_CONFIG = {
  apiKey: "K7ce7ZVzoLF5O0URWUWF",
  modelEndpoint: "https://detect.roboflow.com/gamals-workspace-j10lj/ularlah-2-yolo11s-t1"
};

// Database Spesies Ular Jawa Barat & Bandung (Referensi SABU Bio Farma Indonesia)
const SNAKE_SPECIES_BANDUNG = [
  {
    id: "naja-sputatrix",
    keywords: ["naja", "sputatrix", "cobra", "kobra", "sendok"],
    commonName: "Ular Kobra Jawa (Sendok)",
    scientificName: "Naja sputatrix",
    dangerLevel: "BERBISA TINGGI (MEMATIKAN)",
    dangerColor: "rose",
    venomType: "Neurotoksik & Sitotoksik",
    antivenom: "SABU Polivalen (Bio Farma) / Antivenom Naja",
    habitat: "Pemukiman pinggiran Bandung, persawahan, kebun, selokan",
    description: "Mampu mengembangkan tudung leher dan menyemburkan bisa ke arah mata saat terancam. Sering ditemukan di sekitar rumah warga di Bandung Timur & Selatan.",
    firstAid: [
      "Imobilisasi anggota tubuh yang tergigit menggunakan bidai kayu/kardus agar tidak banyak bergerak.",
      "Jika bisa mengenai mata, segera bilas dengan air bersih mengalir selama minimal 15 menit.",
      "Segera bawa ke IGD RSUP Dr. Hasan Sadikin (RSHS) atau RSUD Bandung Kiwari untuk pemberian SABU."
    ]
  },
  {
    id: "bungarus-candidus",
    keywords: ["bungarus", "candidus", "krait", "weling"],
    commonName: "Ular Weling",
    scientificName: "Bungarus candidus",
    dangerLevel: "BERBISA TINGGI (MEMATIKAN)",
    dangerColor: "rose",
    venomType: "Neurotoksik Kuat (Presinaptik & Postsinaptik)",
    antivenom: "SABU Polivalen (Bio Farma) + Dukungan Ventilator ICU",
    habitat: "Area lembap, dekat aliran sungai Cikapundung/Citarum, sawah",
    description: "Memiliki pola belang hitam-putih kontras. Aktif pada malam hari (nokturnal) dan gigitannya sering kali tidak terasa nyeri pada awalnya namun memicu kelumpuhan pernapasan.",
    firstAid: [
      "Jangan menunggu munculnya rasa sakit; gejala kelumpuhan otot mata dan napas dapat muncul tertunda.",
      "Lakukan pembidaian (pressure immobilization) dan segera rujuk ke RS dengan fasilitas ICU seperti RSHS Bandung.",
      "Pantau kesadaran serta frekuensi napas korban selama perjalanan menuju IGD."
    ]
  },
  {
    id: "bungarus-fasciatus",
    keywords: ["fasciatus", "welang", "banded"],
    commonName: "Ular Welang",
    scientificName: "Bungarus fasciatus",
    dangerLevel: "BERBISA TINGGI (MEMATIKAN)",
    dangerColor: "rose",
    venomType: "Neurotoksik",
    antivenom: "SABU Polivalen (Bio Farma)",
    habitat: "Rawa, kebun, area perbukitan Bandung Utara & Selatan",
    description: "Tubuh berpenampang segitiga dengan belang kuning-hitam melingkar penuh hingga ke perut. Umumnya pemalu pada siang hari namun sangat berbahaya jika terinjak.",
    firstAid: [
      "Tenangkan korban agar detak jantung tidak memacu penyebaran bisa melalui aliran limfatik.",
      "Pasang bidai pada ekstremitas yang tergigit dan posisikan sejajar jantung.",
      "Segera hubungi Bandung Siaga 112 atau langsung menuju IGD RS rujukan terdekat."
    ]
  },
  {
    id: "calloselasma-rhodostoma",
    keywords: ["calloselasma", "rhodostoma", "viper", "tanah", "bandotan"],
    commonName: "Ular Tanah (Bandotan Puspa)",
    scientificName: "Calloselasma rhodostoma",
    dangerLevel: "BERBISA TINGGI",
    dangerColor: "rose",
    venomType: "Hemotoksik (Gangguan Pembekuan Darah)",
    antivenom: "SABU Polivalen (Bio Farma Bandung)",
    habitat: "Serasah daun kering, kebun teh/kopi, hutan pinus Lembang & Ciwidey",
    description: "Berkamuflase sangat baik di atas daun kering dengan pola segitiga cokelat gelap. Salah satu penyebab utama kasus gigitan ular di perkebunan Jawa Barat.",
    firstAid: [
      "Jaga bagian tubuh yang tergigit tetap diam dan jangan ditekan atau disayat.",
      "Lepaskan cincin/gelang karena gigitan memicu pembengkakan hebat dan perdarahan lokal.",
      "Bawa segera ke IGD rumah sakit rujukan untuk pemeriksaan pembekuan darah (WBCT) dan pemberian SABU."
    ]
  },
  {
    id: "trimeresurus-albolabris",
    keywords: ["trimeresurus", "albolabris", "purpureomaculatus", "pit viper", "hijau", "ekor merah"],
    commonName: "Ular Hijau Ekor Merah (Bangkai Laut)",
    scientificName: "Trimeresurus albolabris",
    dangerLevel: "BERBISA MENENGAH–TINGGI",
    dangerColor: "amber",
    venomType: "Hemotoksik",
    antivenom: "Observasi Medis & Terapi Suportif / SABU Sesuai Indikasi Dokter",
    habitat: "Pepohonan, semak belukar, taman rumah di kawasan Dago, Lembang, Ciumbuleuit",
    description: "Berwarna hijau cerah dengan ujung ekor kemerahan. Sering bertengger di dahan rendah sehingga berisiko menggigit tangan atau wajah saat berkebun.",
    firstAid: [
      "Cuci lembut area sekitar luka dengan air mengalir tanpa digosok keras.",
      "Imobilisasi bagian tubuh yang tergigit dan hindari konsumsi obat pereda nyeri pengencer darah (aspirin/ibuprofen).",
      "Periksakan segera ke IGD rumah sakit untuk pemantauan pembengkakan dan profil koagulasi."
    ]
  },
  {
    id: "malayopython-reticulatus",
    keywords: ["malayopython", "reticulatus", "python", "sanca", "piton"],
    commonName: "Ular Sanca Kembang (Piton)",
    scientificName: "Malayopython reticulatus",
    dangerLevel: "TIDAK BERBISA (LILITAN KUAT)",
    dangerColor: "emerald",
    venomType: "Non-Venomous (Tidak Berbisa)",
    antivenom: "Tidak Memerlukan Antivenom (Perawatan Luka & Anti-Tetanus)",
    habitat: "Gorong-gorong perkotaan Bandung, sungai, plafon rumah, kandang ternak",
    description: "Tidak memiliki bisa, namun ukuran besarnya memiliki kekuatan lilitan dan gigitan gigi melengkung ke dalam yang dapat menyebabkan robekan jaringan.",
    firstAid: [
      "Jika terjadi lilitan, lepaskan mulai dari bagian ujung ekor ular terlebih dahulu, jangan menarik bagian kepala.",
      "Bersihkan luka gigitan dengan antiseptik dan periksakan ke fasilitas kesehatan untuk pencegahan infeksi/tetanus.",
      "Hubungi Diskar PB Kota Bandung (022) 7207113 untuk evakuasi ular berukuran besar."
    ]
  }
];

const BANDUNG_FACILITIES = [
  {
    name: "RSUP Dr. Hasan Sadikin (RSHS) Bandung",
    type: "hospital",
    category: "RS Rujukan Utama Provinsi (SABU Lengkap)",
    address: "Jl. Pasteur No. 38, Pasteur, Kec. Sukajadi, Kota Bandung",
    phone: "(022) 2034953",
    lat: -6.8979,
    lng: 107.5989,
    status: "IGD 24 Jam • Stok SABU Polivalen Prioritas"
  },
  {
    name: "RSUD Bandung Kiwari",
    type: "hospital",
    category: "RSUD Kota Bandung",
    address: "Jl. KH. Wahid Hasyim No. 311, Situsaeur, Kec. Bojongloa Kidul, Kota Bandung",
    phone: "(022) 86037777",
    lat: -6.9392,
    lng: 107.5964,
    status: "IGD 24 Jam • Layanan Kegawatdaruratan"
  },
  {
    name: "RS Santo Borromeus",
    type: "hospital",
    category: "RS Rujukan Bandung Utara",
    address: "Jl. Ir. H. Juanda No. 100, Lebakgede, Kec. Coblong, Kota Bandung",
    phone: "(022) 2552000",
    lat: -6.8942,
    lng: 107.6138,
    status: "IGD 24 Jam • Penanganan Trauma & Gigitan"
  },
  {
    name: "RS Al Islam Bandung",
    type: "hospital",
    category: "RS Rujukan Bandung Timur",
    address: "Jl. Soekarno-Hatta No. 644, Manjahlega, Kec. Rancasari, Kota Bandung",
    phone: "(022) 7562046",
    lat: -6.9428,
    lng: 107.6695,
    status: "IGD 24 Jam • Layanan Darurat Bandung Timur"
  },
  {
    name: "RSUD Al Ihsan Provinsi Jawa Barat",
    type: "hospital",
    category: "RS Rujukan Kabupaten Bandung",
    address: "Jl. Ki Astramanggala, Baleendah, Kab. Bandung",
    phone: "(022) 5940872",
    lat: -7.0046,
    lng: 107.6258,
    status: "IGD 24 Jam • Rujukan Bandung Selatan"
  },
  {
    name: "Mako Diskar PB Kota Bandung (Damkar Pusat)",
    type: "rescue",
    category: "Posko Utama Rescue & Koordinasi Pelepasan/Translokasi",
    address: "Jl. Sukabumi No. 17, Kacapiring, Kec. Batununggal, Kota Bandung",
    phone: "(022) 7207113",
    lat: -6.9168,
    lng: 107.6322,
    status: "Siaga 24 Jam • Penanganan Satwa & Koordinasi Pelepasan Aman"
  },
  {
    name: "UPT Diskar PB Wilayah Timur (Ujungberung)",
    type: "rescue",
    category: "Posko Damkar Bandung Timur • Koordinasi Pelepasan",
    address: "Jl. A.H. Nasution, Cigending, Kec. Ujungberung, Kota Bandung",
    phone: "112",
    lat: -6.9135,
    lng: 107.7024,
    status: "Siaga 24 Jam • Posko Wilayah Timur"
  },
  {
    name: "UPT Diskar PB Wilayah Selatan (Tegallega)",
    type: "rescue",
    category: "Posko Damkar Bandung Selatan • Koordinasi Pelepasan",
    address: "Jl. Astana Anyar / Kawasan Tegallega, Kota Bandung",
    phone: "112",
    lat: -6.9355,
    lng: 107.6039,
    status: "Siaga 24 Jam • Posko Wilayah Selatan"
  }
];
