// Script JS Utama buat Portofolio Nurul Aini
// Ngatur animasi GSAP, modal detail project, custom cursor, sama background 3D.
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // Helper sederhana buat query selector biar gak kepanjangan nulis document.querySelector
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];
  const isMobile = () => window.innerWidth < 768;
  const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';

  // Animasi reveal element pas di-scroll ke bawah (pake Intersection Observer)
  function initScrollReveal() {
    const elements = $$('.reveal-up');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || 0, 10);
          setTimeout(() => el.classList.add('visible'), delay);
          observer.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  // Efek teks menyala per-karakter pas discroll (split text reveal)
  function initSplitTextReveal() {
    const elements = $$('.split-text-reveal');
    if (!elements.length) return;

    // Build character spans
    elements.forEach((el) => {
      const text = el.textContent;
      el.innerHTML = '';
      el.setAttribute('aria-label', text);

      text.split(' ').forEach((word, wi, words) => {
        const wordSpan = document.createElement('span');
        wordSpan.style.cssText = 'display:inline-block;white-space:nowrap';

        for (const char of word) {
          const charSpan = document.createElement('span');
          charSpan.textContent = char;
          charSpan.className = 'split-char';
          charSpan.style.cssText =
            'display:inline-block;color:rgba(255,255,255,0.15);transition:color 0.1s ease';
          wordSpan.appendChild(charSpan);
        }

        el.appendChild(wordSpan);
        if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
    });

    // Update on scroll
    function update() {
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const wh = window.innerHeight;
        const start = wh * 0.85;
        const end = wh * 0.2;
        const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));

        const chars = el.querySelectorAll('.split-char');
        const total = chars.length;
        const revealed = Math.floor(progress * total);

        chars.forEach((char, i) => {
          if (i < revealed) {
            char.style.color = 'rgba(255,255,255,1)';
          } else if (i === revealed) {
            const cp = progress * total - revealed;
            char.style.color = `rgba(255,255,255,${0.15 + cp * 0.85})`;
          } else {
            char.style.color = 'rgba(255,255,255,0.15)';
          }
        });
      });
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // Animasi hitung angka statistik (stat counter)
  function initCountUp() {
    const elements = $$('.stat-value[data-count]');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const suffix = el.dataset.suffix || '';
          animateValue(el, 0, target, suffix, 2000);
          observer.unobserve(el);
        });
      },
      { threshold: 0.3 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function animateValue(el, start, end, suffix, duration) {
    const startTime = performance.now();

    function easeOutExpo(t) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.floor(start + (end - start) * easeOutExpo(progress));
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = end + suffix;
    }

    requestAnimationFrame(tick);
  }

  // Update dot aktif di navigasi sidebar pas scroll halaman
  function initSidebarNav() {
    const sections = $$('section[id]');
    const dots = $$('.sidebar-nav .nav-dot');
    if (!sections.length || !dots.length) return;
    const intersectingSections = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) intersectingSections.add(entry.target);
          else intersectingSections.delete(entry.target);
        });
        const activeSection = [...intersectingSections].reduce(
          (selected, section) => !selected || selected.contains(section) ? section : selected,
          null
        );
        const activeId = activeSection?.getAttribute('id');
        dots.forEach((dot) => dot.classList.toggle('active', dot.dataset.section === activeId));
      },
      { rootMargin: '-35% 0px -35% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // Accordion buat list service (cadangan, saat ini section service didelete)
  function initAccordion() {
    const headers = $$('.service-header');
    headers.forEach((header) => {
      header.addEventListener('click', () => {
        const accordion = header.parentElement;
        const isOpen = accordion.classList.contains('open');

        // Close all
        $$('.service-accordion').forEach((acc) => {
          acc.classList.remove('open');
          acc.querySelector('.service-header').setAttribute('aria-expanded', 'false');
        });

        // Toggle clicked
        if (!isOpen) {
          accordion.classList.add('open');
          header.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // Smooth scroll buat link jangkar (#about, #experience, dll)
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = $(link.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // Efek parallax halus pada foto hero dan penyesuaian navbar saat scroll
  function initScrollEffects() {
    let ticking = false;

    function onScroll() {
      if (ticking) return;
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;

        // Hero photo parallax
        const heroPhoto = $('.hero-photo-frame');
        if (heroPhoto) {
          heroPhoto.style.transform = `translateY(${scrollY * 0.08}px)`;
        }

        // Header background
        const header = $('.header');
        if (header) {
          header.classList.toggle('header-scrolled', scrollY > 80);
        }

        ticking = false;
      });
      ticking = true;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Efek tarikan magnet pada tombol dan sosmed icon pas di-hover kursor
  function initMagneticHover() {
    $$('.btn-primary, .arrow-circle, .social-circle').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0, 0)';
        el.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
      });

      el.addEventListener('mouseenter', () => {
        el.style.transition = 'transform 0.15s ease-out';
      });
    });
  }

  // Efek card agak miring 3D (tilt) mengikuti posisi mouse/hover
  function initCardTilt() {
    $$('.work-card-inner').forEach((inner) => {
      inner.addEventListener('mousemove', (e) => {
        const rect = inner.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        inner.style.transform = `perspective(1000px) rotateX(${(y - 0.5) * 6}deg) rotateY(${(x - 0.5) * -6}deg) translateY(-4px)`;
      });

      inner.addEventListener('mouseleave', () => {
        inner.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        inner.style.transition = 'transform 0.4s ease';
      });

      inner.addEventListener('mouseenter', () => {
        inner.style.transition = 'none';
      });
    });
  }

  // Custom cursor lingkaran yang ngikutin gerakan mouse dengan inertia
  function initCustomCursor() {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    });

    function animate() {
      cursorX += (mouseX - cursorX) * 0.12;
      cursorY += (mouseY - cursorY) * 0.12;
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;
      requestAnimationFrame(animate);
    }
    animate();

    // Hover state for interactive elements
    $$('a, button, .work-card, .social-circle, .arrow-circle, .nav-dot').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
    });
  }


  // 12. PROJECT DETAIL MODAL
  const projectData = [
    {
      title: 'Sistem Deteksi Cacat Green Bean Kopi Untuk Penentuan Mutu',
      category: 'Computer Vision',
      date: 'June 2026',
      description:
        'Ini merupakan project skripsi / tugas akhir saya, Project ini menggunakan model YOLOv11 berbasis Instance Segmentation untuk mendeteksi cacat pada Green Bean kopi dalam menentukan nilai mutu berdasarkan SNI, disini saya menggunakan backend sebagai API, post-processing dan best.pt model nya, serta menggunakan flutter mobile Android sebagai front-end dalam implementasi hasil, dan tunneling yang digunakan yaitu Ngrok untuk komunikasi antara mobile dan backend local',
      tags: ['Python', 'Computer Vision', 'Deep Learning', "Roboflow", "YOLOv11", "Instance Segmentation"],
      gradient: 'grad-1',
      media: [
        { type: 'video', src: 'https://res.cloudinary.com/poqmro5v/video/upload/v1785115624/N.Aini_qc8efk.mp4', alt: 'Demo Video' },
      ],
      link: 'https://repositori.usu.ac.id/handle/123456789/115276',
      linkLabel: 'Visit Repository'
    },
    {
      title: 'Sistem Deteksi Organ Kelapa Sawit (RF-DETR)',
      category: 'Machine Learning',
      date: 'May 2025',
      description:
        'Model computer vision berbasis Transformer (RF-DETR) yang dilatih menggunakan Google Colab untuk mendeteksi organ kelapa sawit (bunga betina, bunga jantan hidup/mati, serta tandan buah matang/mentah). Model ini berhasil mencapai akurasi deteksi rata-rata (mAP@0.50) sebesar 93.3%.',
      tags: ['Python', 'PyTorch', 'Google Colab', 'RF-DETR', 'Object Detection', 'Roboflow'],
      gradient: 'grad-2',
      media: [
        { type: 'image', src: 'assets/ars.png', alt: 'arsitektur' },
        { type: 'image', src: 'assets/code.png', alt: 'codeTrain' },
      ],
      link: 'https://colab.research.google.com/github/nurulaini7/portfolio-web/blob/main/Train_RF-DETR_With_WeightClass.ipynb',
      linkLabel: 'Open Google Colab'
    },
    {
      title: 'Sistem Deteksi Link Phishing',
      category: 'Machine Learning',
      date: 'November 2024',
      description:
        'Merupakan mini project pada mata kuliah pembelajaran mesin, tim saya mengembangkan model machine learning berbasis Decision Tree untuk memprediksi link/URL phishing. Dataset bersumber dari Kaggle yang dianalisis melalui proses EDA dan diseimbangkan menggunakan teknik SMOTE untuk mengatasi ketidakseimbangan kelas. Model dideploy menggunakan API FastAPI untuk melakukan klasifikasi link/URL phishing dengan tingkat akurasi (F1-Score) sebesar 86.80%.',
      tags: ['Python', 'Machine Learning', 'Decision Tree', 'FastAPI', 'SMOTE', 'EDA'],
      gradient: 'grad-3',
      media: [
        { type: 'image', src: 'assets/train.png', alt: 'Hasil deteksi' }
      ],
      link: '#',
      linkLabel: ''
    },
    {
      title: 'Lab Management System ITLG',
      category: 'Web Application / Project Management',
      date: 'September 2025',
      description:
        'Sistem manajemen laboratorium ITLG dikembangkan untuk pengelolaan laboratorium manual menjadi digital. Project kelompok yang di mana saya berperan sebagai Project Manager (PM) yang memimpin tim, merencanakan timeline & alokasi sumber daya dengan Gantt Chart, melakukan analisis stakeholder, memetakan kebutuhan pengguna (User Needs), serta merumuskan kebutuhan fungsional & non-fungsional sistem. Sistem ini dikembangkan menggunakan ReactJS dan Laravel 11 dengan fitur utama seperti reservasi kelas digital bebas bentrok, scan QR code untuk absensi masuk ruangan secara real time, logbook asisten digital dengan fitur ekspor Excel, kalender asisten terintegrasi, dan dasbor koordinator untuk monitoring aktivitas.',
      tags: ['ReactJS', 'Laravel 11', 'MySQL', 'Project Management', 'Gantt Chart', 'System Analysis', 'Use Case Analysis'],
      gradient: 'grad-4',
      media: [
        { type: 'image', src: 'assets/web.png', alt: 'Dashboard Lab Management System' },
        { type: 'image', src: 'assets/gc.png', alt: 'Dashboard Lab Management System' },
        
      ],
      link: 'https://github.com/welmnlg/lab_management_system',
      linkLabel: 'Visit Repository'
    },
    {
      title: 'NexaPOS – Sistem Kasir & Operasional Toko',
      category: 'Software Engineering',
      date: '2026',
      description:
        'NexaPOS adalah aplikasi Point of Sale berbasis web dan Android untuk mendigitalisasi pencatatan transaksi, pengelolaan persediaan, dan pemantauan arus kas toko. Proyek pribadi ini berangkat dari proses transaksi yang sebelumnya masih manual dan stok gudang serta toko yang belum terintegrasi. Dibangun dengan Laravel 13, React melalui Inertia.js, dan MySQL, NexaPOS menggunakan pendekatan offline-first dengan IndexedDB dan Progressive Web App (PWA), sehingga transaksi tetap dapat dicatat saat koneksi internet tidak tersedia. Integrasi Android Native (Java) menghubungkan aplikasi dengan printer thermal Bluetooth melalui protokol SPP dan ESC/POS. Aplikasi telah berjalan di lingkungan live production dengan antarmuka responsif untuk desktop, tablet, dan mobile. Fitur utamanya mencakup transaksi dan persediaan terintegrasi, rekonsiliasi kas harian, notifikasi real-time, serta penyimpanan data historis untuk pelaporan dan analisis bisnis.',
      tags: [
        'Laravel 13',
        'PHP',
        'React',
        'Inertia.js',
        'MySQL',
        'IndexedDB',
        'PWA',
        'Android Native (Java)',
        'Bluetooth SPP',
        'ESC/POS',
        'Ubuntu VPS',
        'Nginx'
      ],
      gradient: 'grad-4',
      media: [
        { type: 'image', src: 'assets/pos%20%281%29.jpeg', alt: 'Halaman login aplikasi NexaPOS' },
        { type: 'image', src: 'assets/pos%20%282%29.jpeg', alt: 'Dashboard owner NexaPOS dengan ringkasan penjualan dan statistik omzet' },
        { type: 'image', src: 'assets/pos%20%283%29.jpeg', alt: 'Tampilan kasir POS NexaPOS untuk mengelola transaksi' }
      ],
      link: '#',
      linkLabel: ''
    }
  ];

  function initProjectModal() {
    const overlay = $('#projectModal');
    const closeBtn = $('#modalClose');
    const category = $('#modalCategory');
    const title = $('#modalTitle');
    const date = $('#modalDate');
    const description = $('#modalDescription');
    const tags = $('#modalTags');
    const previewPlaceholder = $('#modalPreviewPlaceholder');
    const previewContainer = $('#modalPreview');
    const prevBtn = $('#modalPrevBtn');
    const nextBtn = $('#modalNextBtn');
    const indicators = $('#modalSlideIndicators');
    let activeProject = null;
    let activeIndex = 0;

    if (!overlay) return;

    function renderPreview(project, index) {
      previewPlaceholder.className = `modal-preview-placeholder ${project.gradient}`;
      previewPlaceholder.innerHTML = '';
      const slide = project.media && project.media[index];

      if (slide) {
        if (slide.type === 'image') {
          const img = document.createElement('img');
          img.src = slide.src;
          img.alt = slide.alt || project.title;
          previewPlaceholder.appendChild(img);
        } else if (slide.type === 'video') {
          if (slide.src.includes('youtube.com') || slide.src.includes('youtu.be') || slide.src.includes('vimeo.com')) {
            const iframe = document.createElement('iframe');
            iframe.src = slide.src;
            iframe.title = slide.alt || project.title;
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            previewPlaceholder.appendChild(iframe);
          } else {
            // Local video file with download protection
            const video = document.createElement('video');
            video.src = slide.src;
            video.controls = true;
            video.autoplay = false;
            // Disable right-click context menu
            video.addEventListener('contextmenu', (e) => e.preventDefault());
            // Disable download button and other controls
            video.setAttribute('controlslist', 'nodownload');
            video.setAttribute('disablePictureInPicture', 'true');
            video.style.width = '100%';
            video.style.height = '100%';
            video.style.objectFit = 'cover';
            video.style.borderRadius = 'calc(var(--radius-lg) - 4px)';
            previewPlaceholder.appendChild(video);
          }
        }
      } else {
        const placeholder = document.createElement('span');
        placeholder.className = 'modal-preview-icon';
        placeholder.textContent = '🖥️';
        previewPlaceholder.appendChild(placeholder);
      }

      // Update indicators
      indicators.innerHTML = '';
      if (project.media && project.media.length > 1) {
        project.media.forEach((_, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = idx === index ? 'active' : '';
          btn.addEventListener('click', () => {
            activeIndex = idx;
            renderPreview(project, activeIndex);
          });
          indicators.appendChild(btn);
        });
      }
    }

    function open(index) {
      const project = projectData[index];
      if (!project) return;
      activeProject = project;
      activeIndex = 0;

      category.textContent = project.category;
      title.textContent = project.title;
      date.textContent = project.date;
      description.textContent = project.description;

      tags.innerHTML = '';
      project.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.textContent = tag;
        tags.appendChild(span);
      });

      const visitBtn = $('#modalVisitBtn');
      if (visitBtn) {
        if (project.link && project.link !== '#') {
          visitBtn.href = project.link;
          visitBtn.target = '_blank';
          visitBtn.style.display = 'inline-flex';
        } else {
          visitBtn.style.display = 'none';
        }
      }

      // Hide/show slide navigation buttons based on media length
      if (prevBtn && nextBtn) {
        if (project.media && project.media.length > 1) {
          prevBtn.style.display = 'flex';
          nextBtn.style.display = 'flex';
        } else {
          prevBtn.style.display = 'none';
          nextBtn.style.display = 'none';
        }
      }

      renderPreview(project, activeIndex);
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }

    prevBtn?.addEventListener('click', () => {
      if (!activeProject) return;
      activeIndex = (activeIndex - 1 + activeProject.media.length) % activeProject.media.length;
      renderPreview(activeProject, activeIndex);
    });

    nextBtn?.addEventListener('click', () => {
      if (!activeProject) return;
      activeIndex = (activeIndex + 1) % activeProject.media.length;
      renderPreview(activeProject, activeIndex);
    });

    // Open modal when clicking anywhere on a work card
    $$('.work-card').forEach((card, index) => {
      card.addEventListener('click', (e) => {
        // Prevent opening if user clicked a link inside that is not the arrow-circle
        if (e.target.closest('a') && !e.target.closest('.arrow-circle')) return;

        const info = card.querySelector('.work-info');
        if (info && info.dataset.project !== undefined) {
          open(parseInt(info.dataset.project, 10));
        } else {
          open(index);
        }
      });
      card.style.cursor = 'pointer';
    });

    // Close handlers
    closeBtn?.addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  function initProjectCategoryTabs() {
    const tabs = $$('.work-category-tab');
    if (!tabs.length) return;
    let activeTimeline = null;

    function activate(tab, moveFocus = false) {
      const selectedTab = tabs.find((item) => item.getAttribute('aria-selected') === 'true');
      if (selectedTab !== tab) {
        const trigger = activeTimeline?.scrollTrigger;
        const startAt = trigger ? trigger.start : null;
        trigger?.kill();
        activeTimeline?.kill();
        activeTimeline = null;
        if (startAt !== null) {
          const root = document.documentElement;
          const previousScrollBehavior = root.style.scrollBehavior;
          root.style.scrollBehavior = 'auto';
          window.scrollTo(0, startAt);
          root.style.scrollBehavior = previousScrollBehavior;
        }

        tabs.forEach((item) => {
          const selected = item === tab;
          item.classList.toggle('active', selected);
          item.setAttribute('aria-selected', String(selected));
          item.tabIndex = selected ? 0 : -1;

          const panel = $(`#${item.getAttribute('aria-controls')}`);
          if (panel) panel.hidden = !selected;
        });

        const panel = $(`#${tab.getAttribute('aria-controls')}`);
        panel?.querySelector('.work-cards-track')?.scrollTo({ left: 0 });
        activeTimeline = initGsapCards(panel, startAt);
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }

      if (moveFocus) tab.focus();
    }

    activeTimeline = initGsapCards($('.work-tab-panel:not([hidden])'));

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        let nextIndex = index;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabs.length - 1;
        else return;

        event.preventDefault();
        activate(tabs[nextIndex], true);
      });
    });
  }

  function initGsapCards(panel, startAt = null) {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof gsap === 'undefined' ||
      typeof ScrollTrigger === 'undefined'
    ) return null;

    const wrapper = $('.work-cards-wrapper');
    const track = panel?.querySelector('.work-cards-track');
    const cards = track ? $$('.work-card', track) : [];
    if (!wrapper || !track || cards.length < 2) return null;

    gsap.registerPlugin(ScrollTrigger);

    const getDistance = () => Math.max(0, track.scrollWidth - wrapper.clientWidth);
    const cardGap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const cardStep = cards[0].getBoundingClientRect().width + cardGap;

    wrapper.classList.add('is-horizontal-pinned');
    gsap.set(track, { x: 0 });
    gsap.set(cards, { scale: 0.97 });
    gsap.set(cards[0], { scale: 1 });
    gsap.set(cards.map((card) => card.querySelector('.work-card-inner')), {
      boxShadow: '0 20px 55px rgba(0, 0, 0, 0.25)',
      borderColor: 'rgba(148, 163, 184, 0.1)',
    });
    gsap.set(cards[0].querySelector('.work-card-inner'), {
      boxShadow: '0 28px 75px rgba(6, 182, 212, 0.2)',
      borderColor: 'rgba(6, 182, 212, 0.42)',
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapper,
        start: startAt === null ? 'top top' : startAt,
        end: () => `+=${getDistance()}`,
        pin: wrapper,
        pinSpacing: true,
        scrub: 1.2,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    });

    tl.to(track, { x: () => -getDistance(), ease: 'none', duration: 1 }, 0);
    cards.forEach((card, index) => {
      if (index === 0) return;
      const distance = getDistance();
      const position = distance > 0 ? Math.max(0, (index * cardStep) / distance - 0.24) : 0;
      const previousInner = cards[index - 1].querySelector('.work-card-inner');
      const currentInner = card.querySelector('.work-card-inner');
      tl.to(cards[index - 1], {
        scale: 0.97,
        duration: 0.18,
        ease: 'power2.out',
      }, position);
      tl.to(previousInner, {
        boxShadow: '0 20px 55px rgba(0, 0, 0, 0.25)',
        borderColor: 'rgba(148, 163, 184, 0.1)',
        duration: 0.18,
        ease: 'power2.out',
      }, position);
      tl.to(card, {
        scale: 1,
        duration: 0.24,
        ease: 'power2.out',
      }, position);
      tl.to(currentInner, {
        boxShadow: '0 28px 75px rgba(6, 182, 212, 0.2)',
        borderColor: 'rgba(6, 182, 212, 0.42)',
        duration: 0.24,
        ease: 'power2.out',
      }, position);
    });

    return tl;
  }

  // Switcher tab untuk bagian timeline pengalaman kerja/pendidikan
  function initExperienceTabs() {
    const btns = $$('.exp-tab-btn');
    const timelines = $$('.experience-timeline');
    if (btns.length === 0 || timelines.length === 0) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetTab = btn.dataset.tab;

        // Update active class on buttons
        btns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        // Toggle active class on timelines
        timelines.forEach((timeline) => {
          if (timeline.id === `timeline-${targetTab}`) {
            timeline.classList.add('active');
            if (typeof ScrollTrigger !== 'undefined') {
              ScrollTrigger.refresh();
            }
          } else {
            timeline.classList.remove('active');
          }
        });
      });
    });
  }

  function initTechTooltips() {
    const items = $$('.tech-item');
    if (!items.length) return;

    items.forEach((item) => {
      item.addEventListener('click', () => {
        const shouldOpen = !item.classList.contains('is-active');
        items.forEach((other) => {
          other.classList.remove('is-active');
          other.setAttribute('aria-expanded', 'false');
        });
        if (shouldOpen) {
          item.classList.add('is-active');
          item.setAttribute('aria-expanded', 'true');
        }
      });
    });

    document.addEventListener('click', (event) => {
      if (event.target.closest('.tech-item')) return;
      items.forEach((item) => {
        item.classList.remove('is-active');
        item.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      items.forEach((item) => {
        item.classList.remove('is-active');
        item.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Fitur Read More / Baca Selengkapnya buat deskripsi bio di HP agar ringkas
  function initReadMore() {
    const btn = $('#readMoreBtn');
    const expandedText = $('#aboutExpandedText');
    if (!btn || !expandedText) return;

    btn.addEventListener('click', () => {
      const isExpanded = expandedText.style.display === 'block';
      if (isExpanded) {
        expandedText.style.display = 'none';
        btn.querySelector('span').textContent = 'Read More';
        btn.classList.remove('expanded');
      } else {
        expandedText.style.display = 'block';
        btn.querySelector('span').textContent = 'Read Less';
        btn.classList.add('expanded');
      }
      
      // Refresh ScrollTrigger since layout size changed!
      setTimeout(() => {
        if (typeof ScrollTrigger !== 'undefined') {
          ScrollTrigger.refresh();
        }
      }, 50);
    });
  }

  // JALANKAN SEMUA INISIALISASI MODUL PAS HALAMAN SIAP
  initScrollReveal();
  initSplitTextReveal();
  initCountUp();
  initSidebarNav();
  // initAccordion(); // Removed - Services section deleted
  initSmoothScroll();
  initScrollEffects();
  initMagneticHover();
  initCardTilt();
  initCustomCursor();
  initProjectModal();
  initProjectCategoryTabs();
  initExperienceTabs();
  initTechTooltips();
  initReadMore();

  // Multi-stage trigger refresh untuk mencegah card macet/ngelag di HP
  const refreshTimes = [300, 1000, 2500];
  refreshTimes.forEach((delay) => {
    setTimeout(() => {
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
      }
    }, delay);
  });

  window.addEventListener('load', () => {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  });
});