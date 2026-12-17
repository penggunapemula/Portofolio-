(function() {
    // ========== PRELOADER ==========
    const preloader = document.getElementById('preloader');
    window.addEventListener('load', () => {
        preloader.classList.add('hidden');
        setTimeout(() => { if (preloader.parentNode) preloader.remove(); }, 700);
    });
    setTimeout(() => {
        if (!preloader.classList.contains('hidden')) {
            preloader.classList.add('hidden');
            setTimeout(() => { if (preloader.parentNode) preloader.remove(); }, 700);
        }
    }, 4000);

    // ========== DOM REFERENS ==========
    const body = document.body;
    const html = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle ? themeToggle.querySelector('i') : null;
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');
    const contactForm = document.getElementById('contactForm');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const currentYearSpan = document.getElementById('currentYear');
    const typedElement = document.getElementById('typed-text');
    const scrollProgress = document.getElementById('scrollProgress');
    const toastContainer = document.getElementById('toastContainer');

    // ========== TOAST NOTIFICATIONS (pengganti alert()) ==========
    function showToast(message, type = 'info', duration = 3200) {
        if (!toastContainer) return;
        const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info' };
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.setAttribute('role', 'status');
        toast.innerHTML = `<i class="fas ${icons[type] || icons.info}" aria-hidden="true"></i><span>${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('toast-hide');
            toast.addEventListener('animationend', () => toast.remove(), { once: true });
        }, duration);
    }

    // ========== CURRENT YEAR ==========
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

    // ========== THEME ==========
    const savedTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);
    if (themeIcon) updateThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme');
            const newTheme = current === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
            const metaTheme = document.querySelector('meta[name="theme-color"]');
            if (metaTheme) metaTheme.setAttribute('content', newTheme === 'dark' ? '#0b1120' : '#f8fafc');
        });
    }

    function updateThemeIcon(theme) {
        if (!themeIcon) return;
        themeIcon.classList.replace(theme === 'light' ? 'fa-moon' : 'fa-sun', theme === 'light' ? 'fa-sun' : 'fa-moon');
    }

    // ========== MOBILE NAV ==========
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const isActive = navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', isActive);
            body.style.overflow = isActive ? 'hidden' : '';
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                body.style.overflow = '';
            });
        });
    }

    // ========== NAVBAR SCROLL & BACK TO TOP ==========
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (navbar) navbar.classList.toggle('scrolled', scrollY > 50);
        if (backToTop) backToTop.classList.toggle('visible', scrollY > 600);
        if (scrollProgress) {
            const docHeight = html.scrollHeight - html.clientHeight;
            const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
            scrollProgress.style.width = progress + '%';
        }
        updateActiveNavLink();
    }, { passive: true });

    if (backToTop) {
        backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 150;
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            if (scrollPos >= top && scrollPos < top + height) current = section.getAttribute('id');
        });
        if (navLinks) {
            navLinks.querySelectorAll('a').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + current) link.classList.add('active');
            });
        }
    }

    // ========== TYPING EFFECT ==========
    const words = ['Junior Full-Stack Developer', 'UI/UX Designer'];
    let wordIndex = 0, charIndex = 0, isDeleting = false;
    function type() {
        if (!typedElement) return;
        const currentWord = words[wordIndex];
        typedElement.textContent = currentWord.substring(0, charIndex);
        if (!isDeleting && charIndex < currentWord.length) { charIndex++; setTimeout(type, 90); }
        else if (isDeleting && charIndex > 0) { charIndex--; setTimeout(type, 45); }
        else {
            isDeleting = !isDeleting;
            if (!isDeleting) wordIndex = (wordIndex + 1) % words.length;
            setTimeout(type, isDeleting ? 600 : 1200);
        }
    }
    if (typedElement) type();

    // ========== SCROLL REVEAL ==========
    const revealEls = document.querySelectorAll('.reveal');
    const staggerEls = document.querySelectorAll('.stagger-children');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
    staggerEls.forEach(el => revealObserver.observe(el));

    const certModal = document.getElementById('certModal');
    const certModalImg = document.getElementById('certModalImg');
    const openCertBtns = document.querySelectorAll('.open-cert-btn');
    const closeModalBtn = document.querySelector('.close-modal');

    if (certModal && certModalImg) {
        openCertBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const imgSrc = this.getAttribute('data-cert');
                certModalImg.classList.remove('loaded');
                certModalImg.src = imgSrc;
                certModalImg.onload = () => certModalImg.classList.add('loaded');
                certModalImg.onerror = () => {
                    showToast('Gambar sertifikat tidak ditemukan. Cek kembali nama file/path.', 'error', 4000);
                    closeCertModal();
                };
                certModal.classList.remove('hidden');
                certModal.setAttribute('aria-hidden', 'false');
                body.style.overflow = 'hidden'; 
            });
            
            btn.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') this.click();
            });
        });

        function closeCertModal() {
            certModal.classList.add('hidden');
            certModal.setAttribute('aria-hidden', 'true');
            body.style.overflow = '';
            certModalImg.onerror = null;
            certModalImg.onload = null;
            setTimeout(() => { certModalImg.removeAttribute('src'); }, 400);
        }

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', closeCertModal);
        }

        certModal.addEventListener('click', (e) => {
            if (e.target === certModal) {
                closeCertModal();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !certModal.classList.contains('hidden')) {
                closeCertModal();
            }
        });
    }

    // ========== RIPPLE EFFECT (.btn & .filter-btn) ==========
    function addRipple(e) {
        const el = e.currentTarget;
        const rect = el.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        el.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
    }
    document.querySelectorAll('.btn, .filter-btn').forEach(btn => {
        btn.addEventListener('click', addRipple);
    });

    // ========== CURSOR GLOW (skill-card & ios-glass-card) ==========
    document.querySelectorAll('.skill-card, .ios-glass-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
            card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
        });
    });

    // ========== COPY TO CLIPBOARD (info kontak) ==========
    document.querySelectorAll('.copyable').forEach(item => {
        item.addEventListener('click', async () => {
            const text = item.dataset.copy;
            try {
                await navigator.clipboard.writeText(text);
            } catch (err) {
                const temp = document.createElement('textarea');
                temp.value = text;
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                temp.remove();
            }
            item.classList.add('copied');
            showToast(`Tersalin: ${text}`, 'success', 2000);
            setTimeout(() => item.classList.remove('copied'), 1500);
        });
    });

    // ========== PROJECTS ==========
    const projects = [
        {
            id: 'sivenpus',
            title: 'Sivenpus',
            category: 'uiux',
            categoryLabel: 'UI/UX Design',
            description: 'Desain sistem informasi event kampus untuk admin, panitia, dan peserta publik.',
            longDescription: 'Sivenpus adalah desain UI/UX sistem manajemen event kampus yang mencakup landing page publik, pendaftaran peserta, autentikasi, dashboard panitia, pengelolaan peserta, serta dashboard administrator dalam satu alur yang konsisten.',
            technologies: ['Figma', 'UI/UX', 'Landing Page', 'Dashboard', 'Design System'],
            features: ['Landing page dan informasi event', 'Pendaftaran peserta publik', 'Login dan registrasi pengguna', 'Dashboard administrator', 'Dashboard dan rekap panitia', 'Pengelolaan serta filter data peserta', 'Navigasi berbasis peran', 'Tampilan responsif dan konsisten'],
            role: 'Merancang alur pengguna, struktur halaman, wireframe, dan antarmuka visual untuk seluruh role.',
            github: '', demo: '',
            images: [
                { src: 'assets/projects/sivenpus/landing-page.png', alt: 'Landing page dan informasi event Sivenpus' },
                { src: 'assets/projects/sivenpus/public-pendaftaran.png', alt: 'Formulir pendaftaran peserta publik Sivenpus' },
                { src: 'assets/projects/sivenpus/login-register.png', alt: 'Halaman login dan registrasi Sivenpus' },
                { src: 'assets/projects/sivenpus/panitia-dashboard.png', alt: 'Dashboard panitia Sivenpus' },
                { src: 'assets/projects/sivenpus/panitia-data-peserta.png', alt: 'Halaman data peserta panitia Sivenpus' },
                { src: 'assets/projects/sivenpus/admin-dashboard.png', alt: 'Dashboard administrator Sivenpus' }
            ]
        },
        {
            id: 'sistem-informasi-mahasiswa',
            title: 'Sistem Informasi Mahasiswa',
            category: 'webapp',
            categoryLabel: 'Web Application',
            description: 'Aplikasi sistem informasi akademik terintegrasi untuk mahasiswa, dosen, dan admin.',
            longDescription: 'Platform akademik berbasis web yang menghubungkan kegiatan perkuliahan, administrasi, dan layanan mahasiswa dalam satu sistem berdasarkan role pengguna.',
            technologies: ['React.js', 'Vite', 'Java', 'Spring Boot 3', 'MySQL', 'REST API', 'JWT'],
            features: ['Dashboard berdasarkan role', 'Manajemen KRS dan KHS', 'Jadwal dan presensi', 'Materi dan pengumpulan tugas', 'Nilai dan transkrip', 'Poin SKP', 'Layanan surat dan administrasi', 'Pengumuman, kalender, notifikasi, dan keuangan'],
            role: 'Pengembangan full-stack, integrasi REST API, dan implementasi antarmuka responsif.',
            github: '', demo: '',
            images: [
                { src: 'assets/projects/sistem-informasi-mahasiswa/beranda.png', alt: 'Screenshot halaman beranda Sistem Informasi Mahasiswa' },
                { src: 'assets/projects/sistem-informasi-mahasiswa/dashboard-mahasiswa.png', alt: 'Screenshot dashboard mahasiswa' },
                { src: 'assets/projects/sistem-informasi-mahasiswa/dashboard-dosen.png', alt: 'Screenshot dashboard dosen' },
                { src: 'assets/projects/sistem-informasi-mahasiswa/dashboard-admin.png', alt: 'Screenshot dashboard admin akademik' },
                { src: 'assets/projects/sistem-informasi-mahasiswa/login.png', alt: 'Screenshot halaman login portal mahasiswa' }
            ]
        },
        {
            id: 'parcelku',
            title: 'Parcelku',
            category: 'webapp',
            categoryLabel: 'Web Application',
            description: 'Website pemesanan parcel seserahan dengan katalog produk dan paket yang dapat disesuaikan.',
            longDescription: 'Aplikasi pemesanan parcel yang mendukung kustomisasi isi dan kartu ucapan, keranjang, voucher, pembayaran, pelacakan pesanan, chat pelanggan, ulasan, serta dashboard administrasi.',
            technologies: ['Python', 'Flask', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
            features: ['Katalog produk dan pilihan paket', 'Kustomisasi isi parcel', 'Pengaturan kartu ucapan', 'Keranjang dan pemesanan', 'Voucher dan pembayaran', 'Pelacakan pesanan', 'Chat pelanggan dan ulasan', 'Dashboard administrasi'],
            role: 'Pengembangan fitur web, integrasi alur pemesanan, dan penyusunan antarmuka responsif.',
            github: '', demo: '',
            images: [
                { src: 'assets/projects/parcelku/beranda.png', alt: 'Screenshot halaman beranda Parcelku' },
                { src: 'assets/projects/parcelku/buat-parcel.png', alt: 'Screenshot halaman kustomisasi dan pemesanan parcel' },
                { src: 'assets/projects/parcelku/masuk.png', alt: 'Screenshot halaman masuk Parcelku' },
            ]
        },
        {
            id: 'estimasi-berat-hewan',
            title: 'Estimasi Berat Hewan',
            category: 'ai',
            categoryLabel: 'AI / Machine Learning',
            description: 'Aplikasi kecerdasan buatan untuk memperkirakan berat hewan dari foto kamera atau galeri.',
            longDescription: 'Aplikasi yang membantu menghasilkan perkiraan berat hewan berdasarkan gambar. Hasil ditampilkan beserta informasi ketidakpastian dan dapat diunduh dalam format JSON.',
            technologies: ['Python', 'FastAPI', 'PyTorch', 'Scikit-learn', 'XGBoost', 'HTML', 'CSS', 'JavaScript'],
            features: ['Pemilihan jenis hewan', 'Pengambilan gambar melalui kamera', 'Unggah gambar dari perangkat', 'Panduan pengambilan gambar', 'Proses estimasi berbasis gambar', 'Hasil estimasi dan ketidakpastian', 'Unduhan hasil JSON'],
            role: 'Pengembangan antarmuka, integrasi API estimasi, dan pengalaman alur unggah serta kamera.',
            github: '', demo: '',
            images: [
                { src: 'assets/projects/estimasi-berat-hewan/beranda.png', alt: 'Screenshot antarmuka Estimasi Berat Hewan; status menunjukkan server offline saat gambar diambil' }
            ]
        },
        {
            id: 'sakit-learn',
            title: 'SakitLearn',
            category: 'ai',
            categoryLabel: 'AI / Machine Learning',
            description: 'Aplikasi klasifikasi tingkat obesitas berbasis ensemble machine learning dengan riwayat pengguna.',
            longDescription: 'Aplikasi web Flask yang memprediksi kategori tingkat obesitas menggunakan ensemble LightGBM dan MLP, dilengkapi probabilitas model, autentikasi pengguna, serta penyimpanan riwayat dan feedback prediksi.',
            technologies: ['Python', 'Flask', 'MySQL', 'LightGBM', 'MLP', 'Hugging Face', 'pytest'],
            features: ['Klasifikasi kategori obesitas', 'Probabilitas Ensemble, LightGBM, dan MLP', 'Registrasi dan login pengguna', 'Riwayat prediksi dengan pencarian, filter, dan pengurutan', 'Ekspor CSV dan cetak PDF riwayat', 'Feedback akurasi prediksi', 'Integrasi artefak Hugging Face', 'Pengujian unit dan integrasi'],
            role: 'Mengerjakan frontend aplikasi serta backend riwayat prediksi menggunakan Python Flask.',
            github: '', demo: '',
            images: [
                { src: 'assets/projects/sakit-learn/beranda.png', alt: 'Halaman beranda SakitLearn dengan pengenalan model ensemble dan ringkasan evaluasi' },
                { src: 'assets/projects/sakit-learn/klasifikasi.png', alt: 'Form klasifikasi status obesitas dengan input data individu' },
                { src: 'assets/projects/sakit-learn/riwayat.png', alt: 'Riwayat klasifikasi dengan ringkasan, filter, ekspor, dan daftar hasil' },
                { src: 'assets/projects/sakit-learn/tentang.png', alt: 'Halaman tentang aplikasi SakitLearn dan arsitektur model ensemble' },
                { src: 'assets/projects/sakit-learn/cara-kerja.png', alt: 'Penjelasan cara kerja sistem dan empat kategori hasil klasifikasi' }
            ]
        },
        {
            id: 'camrent',
            title: 'CamRent',
            category: 'webapp',
            categoryLabel: 'Web Application',
            description: 'Marketplace penyewaan kamera, lensa, lighting, audio, tripod, dan gimbal.',
            longDescription: 'Platform marketplace berbasis Laravel yang membantu pengguna menemukan peralatan kreatif, melihat spesifikasi dan harga, melakukan pemesanan, mengelola keranjang, dan mendapatkan bantuan melalui fitur chat.',
            technologies: ['Laravel', 'PHP', 'Blade', 'MySQL', 'Tailwind CSS', 'JavaScript'],
            features: ['Marketplace peralatan kreatif', 'Pencarian dan filter produk', 'Detail produk dan spesifikasi', 'Keranjang dan pemesanan', 'Dashboard mitra dan pelanggan', 'Chat layanan pelanggan', 'Rekomendasi dan metode pembayaran'],
            role: 'Full- stack developer dan mengintegrasikan ai lokal pada live chat.',
            github: '', demo: '',
            images: [
                { src: 'assets/projects/camrent/beranda.png', alt: 'Halaman beranda CamRent dengan rekomendasi alat kreatif yang sedang tren' },
                { src: 'assets/projects/camrent/katalog.png', alt: 'Katalog alat sewa dengan pencarian, filter kategori, dan daftar produk' },
                { src: 'assets/projects/camrent/katalog-lanjutan.png', alt: 'Kartu produk katalog CamRent dengan harga, stok, dan aksi penyewaan' },
                { src: 'assets/projects/camrent/detail-produk.png', alt: 'Detail alat dengan spesifikasi, harga sewa, dan pilihan checkout' },
                { src: 'assets/projects/camrent/keranjang.png', alt: 'Halaman keranjang sewa dan rekomendasi alat' },
                { src: 'assets/projects/camrent/daftar-mitra.png', alt: 'Formulir pendaftaran mitra penyewaan alat CamRent' },
                { src: 'assets/projects/camrent/bantuan.png', alt: 'Halaman pengaduan pelanggan, live chat, dan riwayat tiket bantuan' },
                { src: 'assets/projects/camrent/masuk.png', alt: 'Halaman masuk dan pendaftaran akun pelanggan CamRent' }
            ]
        },
        {
            id: 'work-flow',
            title: 'Work Flow',
            category: 'webapp',
            categoryLabel: 'Web Application',
            description: 'Workspace produktivitas akademik untuk mengelola tugas, jadwal kuliah, kalender, sesi fokus, dan IPK.',
            longDescription: 'Aplikasi produktivitas mahasiswa bernama StudyFlow yang menyatukan tugas, jadwal kuliah, kalender akademik, timer Pomodoro, dan kalkulator IP/IPK dalam satu dashboard. Akun dan data disimpan secara lokal di browser tanpa backend.',
            technologies: ['React 18', 'Vite', 'JavaScript', 'CSS', 'React Router', 'LocalStorage', 'Lucide React', 'Recharts'],
            features: ['Dashboard progres dan produktivitas', 'Manajemen tugas dengan status, prioritas, dan deadline', 'Jadwal kuliah mingguan', 'Kalender akademik dan event', 'Timer fokus Pomodoro dengan durasi kustom', 'Kalkulator IP semester dan simulasi IPK', 'Autentikasi lokal dan profil pengguna', 'Pengingat browser serta ekspor/impor data'],
            role: 'Pengembangan aplikasi frontend, state management, autentikasi lokal, dan fitur produktivitas akademik.',
            github: '', demo: '',
            images: [
                { src: 'assets/projects/work-flow/dashboard.png', alt: 'Dashboard StudyFlow dengan ringkasan tugas dan progres belajar' },
                { src: 'assets/projects/work-flow/tasks.png', alt: 'Daftar tugas dengan filter, status, dan deadline' },
                { src: 'assets/projects/work-flow/calendar.png', alt: 'Kalender akademik berisi deadline, kelas, dan event' },
                { src: 'assets/projects/work-flow/schedule.png', alt: 'Jadwal kuliah mingguan' },
                { src: 'assets/projects/work-flow/focus-timer.png', alt: 'Timer fokus Pomodoro dengan pengaturan durasi' },
                { src: 'assets/projects/work-flow/gpa-calculator.png', alt: 'Kalkulator IP semester dan simulasi IPK' },
                { src: 'assets/projects/work-flow/sign-in.png', alt: 'Halaman masuk StudyFlow' },
                { src: 'assets/projects/work-flow/sign-up.png', alt: 'Halaman pembuatan akun StudyFlow' },
                { src: 'assets/projects/work-flow/new-task.png', alt: 'Form untuk membuat tugas baru' }
            ]
        }
    ];

    const projectsGrid = document.getElementById('projectsGrid');
    const projectModal = document.getElementById('projectModal');

    function carouselMarkup(project, context) {
        return `<div class="project-carousel" data-carousel="${context}-${project.id}" data-index="0">
            <button type="button" class="carousel-nav prev" data-carousel-prev aria-label="Gambar sebelumnya"><i class="fas fa-chevron-left"></i></button>
            <button type="button" class="carousel-nav next" data-carousel-next aria-label="Gambar berikutnya"><i class="fas fa-chevron-right"></i></button>
            <div class="carousel-track">${project.images.map((image, index) => `<figure class="${index === 0 ? 'active' : ''}" data-slide="${index}"><img src="${image.src}" alt="${image.alt}" loading="lazy" draggable="false"><figcaption>${context === 'modal' ? 'Galeri project' : 'Visual project'} ${index + 1}/${project.images.length}</figcaption></figure>`).join('')}</div>
            <div class="carousel-counter" aria-live="polite">1/${project.images.length}</div>
            <div class="carousel-dots">${project.images.map((_, index) => `<button type="button" class="${index === 0 ? 'active' : ''}" data-slide-to="${index}" aria-label="Buka gambar ${index + 1}"></button>`).join('')}</div>
        </div>`;
    }

    function renderProjects() {
        projectsGrid.replaceChildren();
        const uniqueProjects = [...new Map(projects.map(project => [project.id, project])).values()];
        projectsGrid.innerHTML = uniqueProjects.map(project => `<article class="project-card" data-category="${project.category}" data-project-id="${project.id}">
            ${carouselMarkup(project, 'card')}
            <div class="project-info">
                <span class="project-category">${project.categoryLabel}</span>
                <h3>${project.title}</h3>
                <p>${project.description}</p>
                <div class="project-tags">${project.technologies.slice(0, 5).map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
                <div class="project-card-actions">
                    <button type="button" class="project-details-btn" data-view-project="${project.id}"><i class="fas fa-up-right-and-down-left-from-center"></i> View Details</button>
                    ${project.github ? `<a href="${project.github}" target="_blank" rel="noopener" aria-label="GitHub ${project.title}"><i class="fab fa-github"></i></a>` : ''}
                    ${project.demo ? `<a href="${project.demo}" target="_blank" rel="noopener" aria-label="Live demo ${project.title}"><i class="fas fa-external-link-alt"></i></a>` : ''}
                </div>
            </div>
        </article>`).join('');
        bindProjectEvents();
    }

    function setCarouselSlide(carousel, index) {
        const slides = [...carousel.querySelectorAll('[data-slide]')];
        const dots = [...carousel.querySelectorAll('[data-slide-to]')];
        const normalized = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle('active', i === normalized));
        dots.forEach((dot, i) => dot.classList.toggle('active', i === normalized));
        carousel.dataset.index = String(normalized);
        const counter = carousel.querySelector('.carousel-counter');
        if (counter) counter.textContent = `${normalized + 1}/${slides.length}`;
    }

    function bindProjectEvents() {
        projectsGrid.querySelectorAll('.project-carousel').forEach(carousel => {
            carousel.querySelector('[data-carousel-prev]').addEventListener('click', () => setCarouselSlide(carousel, Number(carousel.dataset.index) - 1));
            carousel.querySelector('[data-carousel-next]').addEventListener('click', () => setCarouselSlide(carousel, Number(carousel.dataset.index) + 1));
            carousel.querySelectorAll('[data-slide-to]').forEach(dot => dot.addEventListener('click', () => setCarouselSlide(carousel, Number(dot.dataset.slideTo))));
            let startX = 0;
            carousel.addEventListener('touchstart', event => { startX = event.changedTouches[0].clientX; }, { passive: true });
            carousel.addEventListener('touchend', event => {
                const delta = event.changedTouches[0].clientX - startX;
                if (Math.abs(delta) > 40) setCarouselSlide(carousel, Number(carousel.dataset.index) + (delta < 0 ? 1 : -1));
            }, { passive: true });
        });
        projectsGrid.querySelectorAll('[data-view-project]').forEach(button => {
            button.addEventListener('click', () => openProjectModal(button.dataset.viewProject));
        });
    }

    function openProjectModal(id) {
        const project = projects.find(item => item.id === id);
        if (!project) return;
        document.getElementById('projectModalCategory').textContent = project.categoryLabel;
        document.getElementById('projectModalTitle').textContent = project.title;
        document.getElementById('projectModalDescription').textContent = project.longDescription;
        document.getElementById('projectModalTech').innerHTML = project.technologies.map(tag => `<span class="tag">${tag}</span>`).join('');
        document.getElementById('projectModalFeatures').innerHTML = project.features.map(feature => `<li>${feature}</li>`).join('');
        document.getElementById('projectModalRole').textContent = project.role;
        document.getElementById('projectModalGallery').innerHTML = carouselMarkup(project, 'modal');
        document.getElementById('projectModalActions').innerHTML = `${project.github ? `<a class="btn btn-secondary" href="${project.github}" target="_blank" rel="noopener"><i class="fab fa-github"></i> GitHub</a>` : ''}${project.demo ? `<a class="btn btn-primary" href="${project.demo}" target="_blank" rel="noopener"><i class="fas fa-external-link-alt"></i> Live Demo</a>` : ''}`;
        const modalCarousel = projectModal.querySelector('.project-carousel');
        modalCarousel.querySelector('[data-carousel-prev]').addEventListener('click', () => setCarouselSlide(modalCarousel, Number(modalCarousel.dataset.index) - 1));
        modalCarousel.querySelector('[data-carousel-next]').addEventListener('click', () => setCarouselSlide(modalCarousel, Number(modalCarousel.dataset.index) + 1));
        modalCarousel.querySelectorAll('[data-slide-to]').forEach(dot => dot.addEventListener('click', () => setCarouselSlide(modalCarousel, Number(dot.dataset.slideTo))));
        let startX = 0;
        modalCarousel.addEventListener('touchstart', event => { startX = event.changedTouches[0].clientX; }, { passive: true });
        modalCarousel.addEventListener('touchend', event => {
            const delta = event.changedTouches[0].clientX - startX;
            if (Math.abs(delta) > 40) setCarouselSlide(modalCarousel, Number(modalCarousel.dataset.index) + (delta < 0 ? 1 : -1));
        }, { passive: true });
        projectModal.classList.add('open');
        projectModal.setAttribute('aria-hidden', 'false');
        body.style.overflow = 'hidden';
        projectModal.querySelector('.project-modal-close').focus();
    }

    function closeProjectModal() {
        projectModal.classList.remove('open');
        projectModal.setAttribute('aria-hidden', 'true');
        body.style.overflow = '';
    }

    if (projectModal) {
        projectModal.querySelector('.project-modal-close').addEventListener('click', closeProjectModal);
        projectModal.addEventListener('click', event => { if (event.target === projectModal) closeProjectModal(); });
    }

    renderProjects();

    // ========== PROJECT FILTER ==========
    function updateProjectGridLayout() {
        const visibleCount = [...projectsGrid.querySelectorAll('.project-card')]
            .filter(card => !card.classList.contains('hidden')).length;

        projectsGrid.classList.remove('result-one', 'result-two');
        if (visibleCount === 1) projectsGrid.classList.add('result-one');
        if (visibleCount === 2) projectsGrid.classList.add('result-two');
    }

    updateProjectGridLayout();

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            projectsGrid.querySelectorAll('.project-card').forEach(card => {
                const shouldShow = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('hidden', !shouldShow);
            });
            updateProjectGridLayout();
        });
    });

    // ========== CONTACT FORM ==========
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(contactForm);
            const name = formData.get('name')?.trim();
            const email = formData.get('email')?.trim();
            const message = formData.get('message')?.trim();
            if (!name || !email || !message) { showToast('Mohon lengkapi semua field.', 'error'); return; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('Email tidak valid.', 'error'); return; }
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalHTML = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengirim...';
            submitBtn.disabled = true;
            setTimeout(() => {
                const safeName = name.replace(/[<>&]/g, '');
                showToast(`Pesan berhasil dikirim! Terima kasih, ${safeName}. (Simulasi)`, 'success', 4000);
                contactForm.reset();
                submitBtn.innerHTML = originalHTML;
                submitBtn.disabled = false;
            }, 1200);
        });
    }

    // ========== SMOOTH SCROLL (internal links) ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const navHeight = navbar ? navbar.offsetHeight + 20 : 80;
                const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ========== ESC TO CLOSE NAV ==========
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            if (hamburger) {
                hamburger.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            }
            body.style.overflow = '';
            if (hamburger) hamburger.focus();
        }
        if (e.key === 'Escape' && projectModal && projectModal.classList.contains('open')) {
            closeProjectModal();
        }
    });

    console.log('%c🚀 Portfolio siap! %cDibangun dengan performa & aksesibilitas sebagai prioritas.',
        'color: #38bdf8; font-weight: bold;', 'color: #94a3b8;');
})();