// Tambah project baru cukup di file ini. Gambar: letakkan di assets-src/projects/<id>/ lalu `npm run assets`.
const img = (folder, file, id, en) => ({ src: `/images/projects/${folder}/${file}.webp`, alt: { id, en } })
const both = (text) => ({ id: text, en: text })

export const categories = [
  { id: 'all', label: { id: 'All', en: 'All' } },
  { id: 'webapp', label: both('Web Application') },
  { id: 'ai', label: both('AI/ML') },
  { id: 'uiux', label: both('UI/UX') },
]

export const categoryName = { webapp: 'Web Application', ai: 'AI / Machine Learning', uiux: 'UI/UX Design' }

// Studi kasus (opsional): isi `problem` dan `result` pada sebuah project, bagiannya otomatis muncul di detail.
//   problem: { id: 'Masalah yang diselesaikan', en: 'The problem it solves' },
//   result: { id: 'Hasil atau dampaknya', en: 'The outcome' },
const projects = [
  {
    id: 'sivenpus',
    title: 'Sivenpus',
    category: 'uiux',
    featured: false,
    summary: {
      id: 'Desain sistem informasi event kampus untuk admin, panitia, dan peserta publik.',
      en: 'Campus event information system design for admins, committees, and public participants.',
    },
    description: {
      id: 'Sivenpus adalah desain UI/UX sistem manajemen event kampus yang mencakup landing page publik, pendaftaran peserta, autentikasi, dashboard panitia, pengelolaan peserta, serta dashboard administrator dalam satu alur yang konsisten.',
      en: 'Sivenpus is a UI/UX design for a campus event management system covering a public landing page, participant registration, authentication, a committee dashboard, participant management, and an administrator dashboard in one consistent flow.',
    },
    role: {
      id: 'Merancang alur pengguna, struktur halaman, wireframe, dan antarmuka visual untuk seluruh role.',
      en: 'Designed the user flows, page structure, wireframes, and visual interface for every role.',
    },
    features: {
      id: ['Landing page dan informasi event', 'Pendaftaran peserta publik', 'Login dan registrasi pengguna', 'Dashboard administrator', 'Dashboard dan rekap panitia', 'Pengelolaan serta filter data peserta', 'Navigasi berbasis peran', 'Tampilan responsif dan konsisten'],
      en: ['Event landing page and information', 'Public participant registration', 'User login and sign-up', 'Administrator dashboard', 'Committee dashboard and recap', 'Participant data management and filtering', 'Role-based navigation', 'Responsive, consistent interface'],
    },
    tech: ['Figma', 'UI/UX', 'Landing Page', 'Dashboard', 'Design System'],
    images: [
      img('sivenpus', 'landing-page', 'Landing page dan informasi event Sivenpus', 'Sivenpus event landing page'),
      img('sivenpus', 'public-pendaftaran', 'Formulir pendaftaran peserta publik Sivenpus', 'Sivenpus public registration form'),
      img('sivenpus', 'login-register', 'Halaman login dan registrasi Sivenpus', 'Sivenpus login and sign-up page'),
      img('sivenpus', 'panitia-dashboard', 'Dashboard panitia Sivenpus', 'Sivenpus committee dashboard'),
      img('sivenpus', 'panitia-data-peserta', 'Halaman data peserta panitia Sivenpus', 'Sivenpus participant data page'),
      img('sivenpus', 'admin-dashboard', 'Dashboard administrator Sivenpus', 'Sivenpus administrator dashboard'),
    ],
    github: '',
    demo: '',
  },
  {
    id: 'sistem-informasi-mahasiswa',
    title: 'Sistem Informasi Mahasiswa',
    category: 'webapp',
    featured: true,
    summary: {
      id: 'Aplikasi sistem informasi akademik terintegrasi untuk mahasiswa, dosen, dan admin.',
      en: 'An integrated academic information system for students, lecturers, and admins.',
    },
    description: {
      id: 'Platform akademik berbasis web yang menghubungkan kegiatan perkuliahan, administrasi, dan layanan mahasiswa dalam satu sistem berdasarkan role pengguna.',
      en: 'A web-based academic platform that connects coursework, administration, and student services in one role-based system.',
    },
    role: {
      id: 'Pengembangan full-stack, integrasi REST API, dan implementasi antarmuka responsif.',
      en: 'Full-stack development, REST API integration, and responsive interface implementation.',
    },
    features: {
      id: ['Dashboard berdasarkan role', 'Manajemen KRS dan KHS', 'Jadwal dan presensi', 'Materi dan pengumpulan tugas', 'Nilai dan transkrip', 'Poin SKP', 'Layanan surat dan administrasi', 'Pengumuman, kalender, notifikasi, dan keuangan'],
      en: ['Role-based dashboards', 'Course plan and grade report management', 'Schedules and attendance', 'Course material and assignment submission', 'Grades and transcripts', 'Student activity (SKP) points', 'Letter and administrative services', 'Announcements, calendar, notifications, and finance'],
    },
    tech: ['React.js', 'Vite', 'Java', 'Spring Boot 3', 'MySQL', 'REST API', 'JWT'],
    images: [
      img('sistem-informasi-mahasiswa', 'beranda', 'Halaman beranda Sistem Informasi Mahasiswa', 'Student Information System home page'),
      img('sistem-informasi-mahasiswa', 'dashboard-mahasiswa', 'Dashboard mahasiswa', 'Student dashboard'),
      img('sistem-informasi-mahasiswa', 'dashboard-dosen', 'Dashboard dosen', 'Lecturer dashboard'),
      img('sistem-informasi-mahasiswa', 'dashboard-admin', 'Dashboard admin akademik', 'Academic admin dashboard'),
      img('sistem-informasi-mahasiswa', 'login', 'Halaman login portal mahasiswa', 'Student portal login page'),
    ],
    github: '',
    demo: '',
  },
  {
    id: 'parcelku',
    title: 'Parcelku',
    category: 'webapp',
    featured: false,
    summary: {
      id: 'Website pemesanan parcel seserahan dengan katalog produk dan paket yang dapat disesuaikan.',
      en: 'A gift-parcel ordering website with a product catalog and customizable packages.',
    },
    description: {
      id: 'Aplikasi pemesanan parcel yang mendukung kustomisasi isi dan kartu ucapan, keranjang, voucher, pembayaran, pelacakan pesanan, chat pelanggan, ulasan, serta dashboard administrasi.',
      en: 'A parcel ordering app with customizable contents and greeting cards, a cart, vouchers, payment, order tracking, customer chat, reviews, and an admin dashboard.',
    },
    role: {
      id: 'Pengembangan fitur web, integrasi alur pemesanan, dan penyusunan antarmuka responsif.',
      en: 'Web feature development, ordering flow integration, and responsive interface work.',
    },
    features: {
      id: ['Katalog produk dan pilihan paket', 'Kustomisasi isi parcel', 'Pengaturan kartu ucapan', 'Keranjang dan pemesanan', 'Voucher dan pembayaran', 'Pelacakan pesanan', 'Chat pelanggan dan ulasan', 'Dashboard administrasi'],
      en: ['Product catalog and package options', 'Parcel content customization', 'Greeting card settings', 'Cart and ordering', 'Vouchers and payment', 'Order tracking', 'Customer chat and reviews', 'Admin dashboard'],
    },
    tech: ['Python', 'Flask', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    images: [
      img('parcelku', 'beranda', 'Halaman beranda Parcelku', 'Parcelku home page'),
      img('parcelku', 'buat-parcel', 'Halaman kustomisasi dan pemesanan parcel', 'Parcel customization and ordering page'),
      img('parcelku', 'masuk', 'Halaman masuk Parcelku', 'Parcelku sign-in page'),
    ],
    github: '',
    demo: '',
  },
  {
    id: 'estimasi-berat-hewan',
    title: 'Estimasi Berat Hewan',
    category: 'ai',
    featured: false,
    summary: {
      id: 'Aplikasi kecerdasan buatan untuk memperkirakan berat hewan dari foto kamera atau galeri.',
      en: 'An AI app that estimates animal weight from a camera or gallery photo.',
    },
    description: {
      id: 'Aplikasi yang membantu menghasilkan perkiraan berat hewan berdasarkan gambar. Hasil ditampilkan beserta informasi ketidakpastian dan dapat diunduh dalam format JSON.',
      en: 'An app that produces an animal weight estimate from an image. Results are shown with uncertainty information and can be downloaded as JSON.',
    },
    role: {
      id: 'Pengembangan antarmuka, integrasi API estimasi, dan pengalaman alur unggah serta kamera.',
      en: 'Interface development, estimation API integration, and the upload and camera flow.',
    },
    features: {
      id: ['Pemilihan jenis hewan', 'Pengambilan gambar melalui kamera', 'Unggah gambar dari perangkat', 'Panduan pengambilan gambar', 'Proses estimasi berbasis gambar', 'Hasil estimasi dan ketidakpastian', 'Unduhan hasil JSON'],
      en: ['Animal type selection', 'Camera capture', 'Image upload from device', 'Photo capture guidance', 'Image-based estimation', 'Estimate with uncertainty', 'JSON result download'],
    },
    tech: ['Python', 'FastAPI', 'PyTorch', 'Scikit-learn', 'XGBoost', 'HTML', 'CSS', 'JavaScript'],
    images: [
      img('estimasi-berat-hewan', 'beranda', 'Antarmuka Estimasi Berat Hewan; status menunjukkan server offline saat gambar diambil', 'Animal weight estimator interface; the server showed offline when captured'),
    ],
    github: '',
    demo: '',
  },
  {
    id: 'sakit-learn',
    title: 'SakitLearn',
    category: 'ai',
    featured: false,
    summary: {
      id: 'Aplikasi klasifikasi tingkat obesitas berbasis ensemble machine learning dengan riwayat pengguna.',
      en: 'An obesity level classifier built on ensemble machine learning, with user history.',
    },
    description: {
      id: 'Aplikasi web Flask yang memprediksi kategori tingkat obesitas menggunakan ensemble LightGBM dan MLP, dilengkapi probabilitas model, autentikasi pengguna, serta penyimpanan riwayat dan feedback prediksi.',
      en: 'A Flask web app that predicts obesity level categories with a LightGBM and MLP ensemble, with model probabilities, user authentication, and saved prediction history and feedback.',
    },
    role: {
      id: 'Mengerjakan frontend aplikasi serta backend riwayat prediksi menggunakan Python Flask.',
      en: 'Built the application frontend and the prediction history backend with Python Flask.',
    },
    features: {
      id: ['Klasifikasi kategori obesitas', 'Probabilitas Ensemble, LightGBM, dan MLP', 'Registrasi dan login pengguna', 'Riwayat prediksi dengan pencarian, filter, dan pengurutan', 'Ekspor CSV dan cetak PDF riwayat', 'Feedback akurasi prediksi', 'Integrasi artefak Hugging Face', 'Pengujian unit dan integrasi'],
      en: ['Obesity category classification', 'Ensemble, LightGBM, and MLP probabilities', 'User sign-up and login', 'Prediction history with search, filters, and sorting', 'CSV export and PDF printing of history', 'Prediction accuracy feedback', 'Hugging Face artifact integration', 'Unit and integration tests'],
    },
    tech: ['Python', 'Flask', 'MySQL', 'LightGBM', 'MLP', 'Hugging Face', 'pytest'],
    images: [
      img('sakit-learn', 'beranda', 'Beranda SakitLearn dengan pengenalan model ensemble dan ringkasan evaluasi', 'SakitLearn home page with model introduction and evaluation summary'),
      img('sakit-learn', 'klasifikasi', 'Form klasifikasi status obesitas', 'Obesity classification form'),
      img('sakit-learn', 'riwayat', 'Riwayat klasifikasi dengan ringkasan, filter, dan ekspor', 'Classification history with summary, filters, and export'),
      img('sakit-learn', 'tentang', 'Halaman tentang aplikasi dan arsitektur model ensemble', 'About page and ensemble model architecture'),
      img('sakit-learn', 'cara-kerja', 'Cara kerja sistem dan empat kategori hasil', 'How the system works and the four result categories'),
    ],
    github: '',
    demo: '',
  },
  {
    id: 'camrent',
    title: 'CamRent',
    category: 'webapp',
    featured: false,
    summary: {
      id: 'Marketplace penyewaan kamera, lensa, lighting, audio, tripod, dan gimbal.',
      en: 'A rental marketplace for cameras, lenses, lighting, audio, tripods, and gimbals.',
    },
    description: {
      id: 'Platform marketplace berbasis Laravel yang membantu pengguna menemukan peralatan kreatif, melihat spesifikasi dan harga, melakukan pemesanan, mengelola keranjang, dan mendapatkan bantuan melalui fitur chat.',
      en: 'A Laravel marketplace that helps people find creative gear, check specs and prices, place bookings, manage a cart, and get help through chat.',
    },
    role: {
      id: 'Full-stack developer dan mengintegrasikan AI lokal pada live chat.',
      en: 'Full-stack developer; integrated a local AI into the live chat.',
    },
    features: {
      id: ['Marketplace peralatan kreatif', 'Pencarian dan filter produk', 'Detail produk dan spesifikasi', 'Keranjang dan pemesanan', 'Dashboard mitra dan pelanggan', 'Chat layanan pelanggan', 'Rekomendasi dan metode pembayaran'],
      en: ['Creative gear marketplace', 'Product search and filters', 'Product details and specifications', 'Cart and booking', 'Partner and customer dashboards', 'Customer service chat', 'Recommendations and payment methods'],
    },
    tech: ['Laravel', 'PHP', 'Blade', 'MySQL', 'Tailwind CSS', 'JavaScript'],
    images: [
      img('camrent', 'beranda', 'Beranda CamRent dengan rekomendasi alat yang sedang tren', 'CamRent home page with trending gear'),
      img('camrent', 'katalog', 'Katalog alat sewa dengan pencarian dan filter', 'Rental catalog with search and filters'),
      img('camrent', 'katalog-lanjutan', 'Kartu produk dengan harga, stok, dan aksi penyewaan', 'Product cards with price, stock, and rental actions'),
      img('camrent', 'detail-produk', 'Detail alat dengan spesifikasi dan harga sewa', 'Gear detail with specs and rental price'),
      img('camrent', 'keranjang', 'Keranjang sewa dan rekomendasi alat', 'Rental cart and recommendations'),
      img('camrent', 'daftar-mitra', 'Formulir pendaftaran mitra penyewaan', 'Rental partner registration form'),
      img('camrent', 'bantuan', 'Halaman pengaduan, live chat, dan riwayat tiket', 'Complaints, live chat, and ticket history page'),
      img('camrent', 'masuk', 'Halaman masuk dan pendaftaran akun', 'Sign-in and registration page'),
    ],
    github: '',
    demo: '',
  },
  {
    id: 'work-flow',
    title: 'Work Flow',
    category: 'webapp',
    featured: false,
    summary: {
      id: 'Workspace produktivitas akademik untuk mengelola tugas, jadwal kuliah, kalender, sesi fokus, dan IPK.',
      en: 'An academic productivity workspace for tasks, class schedules, calendar, focus sessions, and GPA.',
    },
    description: {
      id: 'Aplikasi produktivitas mahasiswa bernama StudyFlow yang menyatukan tugas, jadwal kuliah, kalender akademik, timer Pomodoro, dan kalkulator IP/IPK dalam satu dashboard. Akun dan data disimpan secara lokal di browser tanpa backend.',
      en: 'StudyFlow, a student productivity app that brings tasks, class schedules, an academic calendar, a Pomodoro timer, and a GPA calculator into one dashboard. Accounts and data are stored locally in the browser, with no backend.',
    },
    role: {
      id: 'Pengembangan aplikasi frontend, state management, autentikasi lokal, dan fitur produktivitas akademik.',
      en: 'Frontend application development, state management, local authentication, and academic productivity features.',
    },
    features: {
      id: ['Dashboard progres dan produktivitas', 'Manajemen tugas dengan status, prioritas, dan deadline', 'Jadwal kuliah mingguan', 'Kalender akademik dan event', 'Timer fokus Pomodoro dengan durasi kustom', 'Kalkulator IP semester dan simulasi IPK', 'Autentikasi lokal dan profil pengguna', 'Pengingat browser serta ekspor/impor data'],
      en: ['Progress and productivity dashboard', 'Task management with status, priority, and deadlines', 'Weekly class schedule', 'Academic calendar and events', 'Pomodoro focus timer with custom durations', 'Semester GPA calculator and cumulative simulation', 'Local authentication and user profile', 'Browser reminders and data export/import'],
    },
    tech: ['React 18', 'Vite', 'JavaScript', 'CSS', 'React Router', 'LocalStorage', 'Lucide React', 'Recharts'],
    images: [
      img('work-flow', 'dashboard', 'Dashboard StudyFlow dengan ringkasan tugas dan progres belajar', 'StudyFlow dashboard with task summary and study progress'),
      img('work-flow', 'tasks', 'Daftar tugas dengan filter, status, dan deadline', 'Task list with filters, status, and deadlines'),
      img('work-flow', 'calendar', 'Kalender akademik berisi deadline, kelas, dan event', 'Academic calendar with deadlines, classes, and events'),
      img('work-flow', 'schedule', 'Jadwal kuliah mingguan', 'Weekly class schedule'),
      img('work-flow', 'focus-timer', 'Timer fokus Pomodoro dengan pengaturan durasi', 'Pomodoro focus timer with duration settings'),
      img('work-flow', 'gpa-calculator', 'Kalkulator IP semester dan simulasi IPK', 'GPA calculator and simulation'),
      img('work-flow', 'sign-in', 'Halaman masuk StudyFlow', 'StudyFlow sign-in page'),
      img('work-flow', 'sign-up', 'Halaman pembuatan akun StudyFlow', 'StudyFlow sign-up page'),
      img('work-flow', 'new-task', 'Form untuk membuat tugas baru', 'New task form'),
    ],
    github: '',
    demo: '',
  },
]

export default projects
