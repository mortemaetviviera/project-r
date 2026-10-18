/**
 * leadershipData.js
 * Centralized data models, operational playbooks, and readiness checklists
 * for Wakanit (Wakil Ketua Unit) coordinating Divisi Media, Divisi Informasi, and Divisi Humas.
 */

export const divisionsOverview = [
  {
    id: 'media',
    name: 'Divisi Media',
    tagline: 'Visual, Desain & Dokumentasi',
    color: '#EDB4C7',
    icon: '🎨',
    desc: 'Ujung tombak visual unit: pembuatan poster, feed/story Instagram, teaser video, filter, dan dokumentasi foto/video hari-H.',
    responsibilities: [
      'Membuat master design guideline (warna, font, aset visual unit).',
      'Memproduksi konten feed, reels, story, dan motion grafis.',
      'Menyusun tim liputan dan juru kamera dokumentasi di lapangan.',
      'Manajemen arsip foto/video di Google Drive pasca-acara.'
    ],
    bottlenecks: 'Rentan revisi molor dan laptop lemot saat render. Butuh kejelasan materi teks dari Divisi Informasi sejak H-3.'
  },
  {
    id: 'informasi',
    name: 'Divisi Informasi',
    tagline: 'Kurasi Data, Naskah & Siaran Resmi',
    color: '#A47DAB',
    icon: '📰',
    desc: 'Otak narasi dan data unit: perumusan konten copywriting, rilis berita, materi pengumuman resmi, dan kurasi data peserta/internal.',
    responsibilities: [
      'Menyusun naskah caption, teks broadcast, dan panduan materi.',
      'Memvalidasi akurasi tanggal, link, dan isi pengumuman sebelum naik cetak/publish.',
      'Mengelola broadcast channel resmi, mading digital, atau web info unit.',
      'Mendokumentasikan FAQ (pertanyaan sering diajukan) untuk dioper ke Humas.'
    ],
    bottlenecks: 'Rentan salah ketik (typo) atau revisi data mendadak. Harus selesai duluan sebelum Divisi Media mulai mendesain.'
  },
  {
    id: 'humas',
    name: 'Divisi Humas',
    tagline: 'Diplomasi, Sounding & Relasi Eksternal',
    color: '#C084FC',
    icon: '📢',
    desc: 'Wajah dan jembatan eksternal unit: penyebaran siaran informasi ke grup luar/peserta, relasi ke stakeholder/tamu, dan penanganan pertanyaan.',
    responsibilities: [
      'Menjalin komunikasi dan sounding konten ke grup-grup angkatan & stakeholder.',
      'Menyambut dan mendampingi tamu, pembicara, atau pihak eksternal.',
      'Customer service / narahubung utama bagi peserta yang bingung.',
      'Memonitor respon publik terhadap informasi yang disebarkan.'
    ],
    bottlenecks: 'Sering kewalahan membalas chat bertubi-tubi di jam sibuk dan bergantung pada bahan materi resmi dari Divisi Informasi.'
  }
];

export const workflowPipeline = [
  {
    step: '1. Drafting & Verifikasi',
    owner: 'Divisi Informasi',
    desc: 'Menyusun materi teks, copywriting caption, dan memverifikasi data jadwal/lokasi ke Wakanit.'
  },
  {
    step: '2. Produksi Visual',
    owner: 'Divisi Media',
    desc: 'Menerima teks final dari Informasi, membuat poster/video sesuai pedoman visual, dan preview ke Wakanit.'
  },
  {
    step: '3. Sounding & Relasi',
    owner: 'Divisi Humas',
    desc: 'Menerima flyer + caption siap rilis, melakukan broadcast terpadu, dan membuka hotline narahubung.'
  },
  {
    step: '4. Monitoring & Lapor',
    owner: 'Wakanit → Kanit',
    desc: 'Wakanit memantau kelancaran ketiga divisi dan melaporkan rekapitulasi progres harian ke Ketua Unit.'
  }
];

export const leadershipPillars = [
  {
    id: 'pillar-1',
    number: '01',
    title: 'Posisi Wakanit: Jembatan Kanit & 3 Divisi',
    badge: 'Peran Utama',
    subtitle: 'Fokus Internal & Perlindungan Tim',
    desc: 'Sebagai Wakil Ketua Unit, peran utamamu adalah menjaga stabilitas dapur internal (Media, Informasi, Humas) dan menjadi penyaring beban sebelum naik ke Ketua Unit (Kanit).',
    bullets: [
      'Kanit fokus ke strategi makro, koordinasi dengan dosen/pembina, dan arah kebijakan.',
      'Wakanit fokus memastikan 3 divisi bergerak sinkron tanpa saling tunggu atau salah paham.',
      'Saring masalah teknis kecil di tingkat internal; bawa ke Kanit hanya saat butuh keputusan prinsipil.'
    ]
  },
  {
    id: 'pillar-2',
    number: '02',
    title: 'Rantai Sinergi 3 Divisi (No Saling Tunggu)',
    badge: 'Pipeline Alur Kerja',
    subtitle: 'Informasi ➔ Media ➔ Humas',
    desc: 'Masalah paling sering di kepanitiaan adalah "Media belum bikin desain karena Informasi belum ngasih caption, dan Humas bengong nungguin flyer".',
    bullets: [
      'Buat aturan SLA (Service Level Agreement): Informasi setor materi H-4, Media eksekusi H-2, Humas sounding H-1.',
      'Jangan biarkan Media menebak-nebak teks apa yang harus dimasukkan ke poster.',
      'Pastikan Humas punya template jawaban FAQ resmi agar tidak bolak-balik nanya di grup internal.'
    ]
  },
  {
    id: 'pillar-3',
    number: '03',
    title: 'Memimpin 20+ Orang Tanpa Bikin Pusing',
    badge: 'Manajemen Tim',
    subtitle: 'Struktur Koordinasi Sehat',
    desc: 'Memimpin 20+ orang tidak berarti kamu harus chat 20 orang itu setiap pagi. Energi pemimpin harus dialokasikan secara proporsional.',
    bullets: [
      'Bagi kanal komunikasi: 1 Grup Koordinasi Inti 3 Divisi (khusus progress & kendala) dan 1 Grup Besar Tim (khusus pengumuman final & bonding).',
      'Rapat gabungan maksimal 45–60 menit. Jangan rapat jika bisa diselesaikan lewat update bullet-point di chat.',
      'Terapkan format update singkat: [Nama Divisi] - Selesai Hari Ini / Sedang Dikerjakan / Kendala Utama.'
    ]
  },
  {
    id: 'pillar-4',
    number: '04',
    title: 'Problem Solving & Mengatasi Anggota Pasif',
    badge: 'People Dynamics',
    subtitle: 'Sentuhan Humanis tapi Tegas',
    desc: 'Dalam tim 20+ orang, wajar ada yang slow-response, burnout, atau merasa terasing. Kuncinya adalah pendekatan personal tanpa mempermalukan.',
    bullets: [
      'Jangan pernah menegur anggota di grup umum; gunakan pendekatan 1-on-1 private chat dengan empati ("Ada kendala di kuliah/tugas kah?").',
      'Jika ada divisi yang macet (misal Media overload), ajak barter beban kerja ringan dengan divisi lain.',
      'Berikan apresiasi kecil yang konsisten: terima kasih atas kerja keras mereka sangat berharga menjaga semangat tim.'
    ]
  },
  {
    id: 'pillar-5',
    number: '05',
    title: 'Komando Hari-H: Tetap Tenang & Siaga',
    badge: 'Eksekusi Lapangan',
    subtitle: 'Composure & Quick Decisions',
    desc: 'Di hari pelaksanaan, ketenangan Wakanit adalah jangkar bagi 20+ orang. Saat ada hal yang berjalan di luar rencana, fokus pada solusi cepat.',
    bullets: [
      'Siapkan Plan B untuk media (baterai cadangan, kuota internet backup, template visual darurat jika ada perubahan mendadak).',
      'Pastikan Humas memegang rundown real-time jika ada molor acara agar peserta/tamu tetap tenang.',
      'Di akhir hari, kumpulkan tim sebentar (5 menit) hanya untuk apresiasi sebelum evaluasi resmi.'
    ]
  }
];

export const GDU_DRIVE_URL = 'https://drive.google.com/drive/folders/1aiVZX6op2cnAHl8Mh9FU7tpgOqGy8s1G?usp=sharing';

export const gduArchiveFiles = [
  {
    year: '2026',
    title: 'GDU INFOKOM 2026',
    kabinet: 'Kabinet Eskalasi Karya',
    leaders: 'Jesse Timothy H. D. (Ketua) & Amirah Rahmah W. (Wakanit)',
    focus: 'Ekspansi TikTok/Reels, SOP Konten CEDC, Kemitraan Eksternal & Studi Banding.',
    badge: 'Aktif / Berjalan'
  },
  {
    year: '2025',
    title: 'GDU INFOKOM 2025',
    kabinet: 'Sinergi Pradipa',
    leaders: 'Muhammad Baihaqi (Ketua) & Muhammad Hafiizh P. (Wakanit)',
    focus: 'Peletakan pondasi struktur komunikasi, Podcast 5 episode, Roadshow ormawa, Company Profile.',
    badge: 'Arsip Referensi'
  }
];

export const cabinetComparison = [
  {
    role: 'Ketua Unit',
    y2025: 'Muhammad Baihaqi',
    y2026: 'Jesse Timothy H. D.'
  },
  {
    role: 'Wakil Ketua Unit (Wakanit)',
    y2025: 'Muhammad Hafiizh P.',
    y2026: 'Amirah Rahmah W.'
  },
  {
    role: 'Bendahara',
    y2025: 'Aufa Ika Paramesti',
    y2026: 'Amanda Lalita Triguna'
  },
  {
    role: 'Sekretaris',
    y2025: 'Aisyah Aulia A. P.',
    y2026: 'Oktavia Damayanti'
  }
];

export const valuesCulture2026 = [
  {
    title: 'PROAKTIF',
    desc: 'Inisiatif mencari solusi sebelum diminta dan jemput bola kebutuhan publikasi.'
  },
  {
    title: 'KOLABORATIF',
    desc: 'Sinergi erat lintas Divisi Informasi, Media, dan Humas tanpa sekat silo.'
  },
  {
    title: 'PRESISI',
    desc: 'Kualitas visual, ketepatan redaksi, dan disiplin timeline publikasi teruji.'
  },
  {
    title: 'BERKELANJUTAN',
    desc: 'Dokumentasi rapi, standarisasi aset cloud, dan transfer pengetahuan antar staf.'
  }
];

export const workPrograms2025 = [
  {
    name: 'MEDITEKKOM',
    scale: 'KECIL',
    pj: 'Farhan Fahrezi',
    budget: 'Rp 0',
    target: 'Publik',
    tujuan: 'Memberikan informasi menarik tentang teknologi, baik hal viral maupun yang sudah ada kepada civitas Teknik Komputer dan publik.'
  },
  {
    name: 'TELNET',
    scale: 'KECIL',
    pj: 'informasi (1)',
    budget: 'Rp 0',
    target: 'Publik dan civitas Teknik',
    tujuan: 'Menjadikan sarana bagi HIMASKOM untuk menyebarkan informasi melalui media sosial di Instagram HIMASKOM.'
  },
  {
    name: 'INFOGRAFIS',
    scale: 'KECIL',
    pj: 'Amanda Lalita Tri Gunawan',
    budget: 'Rp 0',
    target: 'Publik',
    tujuan: 'Tersampaikan ucapan peringatan hari besar melalui Instagram HIMASKOM.'
  },
  {
    name: 'CEDC',
    scale: 'SEDANG',
    pj: 'Haidar Rafi Apta Priatama',
    budget: 'Rp 0',
    target: 'Publik',
    tujuan: 'Pengurus HIMASKOM mampu mendesain post sesuai dengan SOP desain yang telah ditetapkan.'
  },
  {
    name: 'DIGITAL & COMPANY PROFILE',
    scale: 'SEDANG',
    pj: 'Jesse Timothy Halomoan Damanik',
    budget: 'Rp 0',
    target: 'Publik',
    tujuan: 'HIMASKOM memiliki profil digital dari setiap anggota dan pengurusnya, kemudian memiliki video company profile mengenai identitas HIMASKOM.'
  },
  {
    name: 'DATABASE MEDIA',
    scale: 'SEDANG',
    pj: 'Muhammad Daffa Ryan Fausta',
    budget: 'Rp 300.000',
    target: 'Acara yang diselenggarakan',
    tujuan: 'Menyimpan data foto dan video acara HIMASKOM yang mungkin akan dibutuhkan di masa depan.'
  },
  {
    name: 'TIKTOK',
    scale: 'SEDANG',
    pj: 'Trinity Octavio Channa Pakpahan (Media) yunita informasi (1)',
    budget: 'Rp 0',
    target: 'Publik dan civitas Teknik',
    tujuan: 'Mendokumentasikan kegiatan-kegiatan, program kerja, dan konten-konten yang menarik oleh anggota HIMASKOM pada aplikasi Tiktok.'
  },
  {
    name: 'PODCAST',
    scale: 'SEDANG',
    pj: 'Muhammad Afiffatin Hariz Isya (informasi) (1)',
    budget: 'Rp 300.000',
    target: 'Publik dan civitas Teknik',
    tujuan: 'Mendapatkan ilmu, informasi, dan pengalaman baru dengan setiap individu yang berprestasi dan meningkatkan value HIMASKOM.'
  },
  {
    name: 'PARTNERSHIP',
    scale: 'SEDANG',
    pj: 'Hening Wijaya Imanda',
    budget: 'Rp 0',
    target: 'Setiap anggota HIMASKOM dan tempat-tempat usaha.',
    tujuan: 'Membangun kerjasama dan relasi dengan pihak eksternal untuk mendukung kegiatan HIMASKOM.'
  },
  {
    name: 'ROADSHOW',
    scale: 'BESAR',
    pj: 'reda',
    budget: 'Rp 2.000.000',
    target: 'HIMASKOM dan satu organisasi lain',
    tujuan: 'Menjalin hubungan baik, bertukar ilmu, informasi, dan pengalaman dengan organisasi luar HIMASKOM.'
  },
  {
    name: 'UCAPAN ULTAH',
    scale: 'SEDANG',
    pj: 'akt 23',
    budget: 'Rp 0',
    target: 'Seluruh anggota HIMASKOM aktif.',
    tujuan: 'Untuk mempererat hubungan antaranggota serta menciptakan lingkungan organisasi yang hangat dan penuh empati.'
  },
  {
    name: 'IDCT',
    scale: 'SEDANG',
    pj: 'akt 23',
    budget: 'Rp 0',
    target: 'Staff Muda INFOKOM',
    tujuan: 'Memberikan pembelajaran mengenai desain, fotografi, dan videografi bagi staff muda INFOKOM.'
  }
];

export const workPrograms2026 = [
  {
    name: 'INFOGRAFIS',
    scale: 'KECIL',
    pj: 'AMANDA LALITA TRI G.',
    budget: 'Rp 0',
    target: 'Publik',
    tujuan: 'Tersampaikan ucapan peringatan hari besar melalui Instagram HIMASKOM.'
  },
  {
    name: 'MEDITEKKOM',
    scale: 'KECIL',
    pj: 'HAIDAR RAFI',
    budget: 'Rp 0',
    target: 'Publik dan civitas Teknik Komputer',
    tujuan: 'Memberikan informasi menarik tentang kegiatan yang berlangsung di HIMASKOM dan seputar Teknik Komputer.'
  },
  {
    name: 'TELNET',
    scale: 'KECIL',
    pj: 'RAFI BYZAN, YUNITA DWI ARDILASARI',
    budget: 'Rp 0',
    target: 'Publik dan civitas Teknik Komputer',
    tujuan: 'Menjadikan sarana bagi HIMASKOM untuk menyebarkan informasi melalui media sosial di Instagram HIMASKOM.'
  },
  {
    name: 'CEDC',
    scale: 'KECIL',
    pj: 'HAIDAR RAFI, INFORMASI',
    budget: 'Rp 0',
    target: 'Publik',
    tujuan: 'Pengurus HIMASKOM mampu mendesain post sesuai dengan SOP desain yang telah ditetapkan.'
  },
  {
    name: 'DIGITAL & COMPANY PROFILE',
    scale: 'BESAR',
    pj: 'AFFIATIN, DAFFA RYAN',
    budget: 'Rp 0',
    target: 'Publik mengetahui tentang profil kepengurusan di HIMASKOM.',
    tujuan: 'HIMASKOM memiliki profil digital dari setiap anggota dan pengurusnya, kemudian memiliki video company profile mengenai identitas HIMASKOM.'
  },
  {
    name: 'DATABASE MEDIA',
    scale: 'SEDANG',
    pj: 'DAFFA RYAN',
    budget: 'Rp 300.000',
    target: 'Media hasil acara dapat disimpan dan tertata baik melalui drive.',
    tujuan: 'Menyimpan data foto dan video acara HIMASKOM yang mungkin akan dibutuhkan di masa depan.'
  },
  {
    name: 'TIKTOK',
    scale: 'KECIL',
    pj: 'AMANDA, TRINITY, INFORMASI',
    budget: 'Rp 0',
    target: 'Publik mendapatkan konten menarik terkait kegiatan-kegiatan yang dilakukan oleh HIMASKOM dan Teknik Komputer melalui aplikasi Tiktok.',
    tujuan: 'Mendokumentasikan kegiatan-kegiatan, program kerja, dan konten menarik oleh anggota HIMASKOM pada aplikasi Tiktok.'
  },
  {
    name: 'PODCAST',
    scale: 'SEDANG',
    pj: 'INFORMASI',
    budget: 'Rp 300.000',
    target: 'Mendapatkan Target audiens atau pendengar diatas 100 orang.',
    tujuan: 'Menjadikan sarana untuk menyebarkan informasi dan diskusi seputar topik relevan dan menarik melalui obrolan santai bagi civitas Teknik Komputer.'
  },
  {
    name: 'PARTNERSHIP',
    scale: 'SEDANG',
    pj: 'FARHAN FAHREZI',
    budget: 'Rp 0',
    target: 'Setiap anggota HIMASKOM dan tempat-tempat usaha.',
    tujuan: 'Membangun kerjasama dan relasi dengan pihak eksternal untuk mendukung kegiatan HIMASKOM.'
  },
  {
    name: 'MEDIA PARTNER',
    scale: 'SEDANG',
    pj: 'FARRAS',
    budget: 'Rp 0',
    target: 'Setiap anggota HIMASKOM dan tempat-tempat usaha.',
    tujuan: 'Membangun kerjasama publikasi dengan pihak eksternal untuk memperluas jangkauan informasi kegiatan HIMASKOM.'
  },
  {
    name: 'STUDI BANDING',
    scale: 'BESAR',
    pj: 'MARIO, MIRAH',
    budget: 'Rp 4.000.000',
    target: 'HIMASKOM dan organisasi lain',
    tujuan: 'Menjalin hubungan baik, bertukar ilmu, informasi, dan pengalaman dengan organisasi luar HIMASKOM.'
  }
];
