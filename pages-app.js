/**
 * CampusMate - Static Web Application (GitHub Pages Compatible)
 * Menyediakan seluruh fitur MVP CampusMate menggunakan HTML5, CSS3, Bootstrap 5,
 * dan Web Storage (localStorage) agar dapat di-hosting langsung di GitHub Pages.
 */

(function () {
    'use strict';

    const STORAGE_KEY = 'campusmate_static_db_v1';
    const SESSION_KEY = 'campusmate_static_session_v1';

    const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const DAYS_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    const MONTHS_ID = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    let flashState = null;

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    async function hashPassword(password) {
        if (window.crypto && window.crypto.subtle) {
            const encoder = new TextEncoder();
            const data = encoder.encode('cm_salt_' + password);
            const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        }
        // Fallback sederhana jika dijalankan di konteks non-secure (mis. file://)
        let hash = 0;
        const input = 'cm_salt_' + password;
        for (let i = 0; i < input.length; i++) {
            hash = ((hash << 5) - hash) + input.charCodeAt(i);
            hash |= 0;
        }
        return 'fb_' + Math.abs(hash).toString(16);
    }

    function toLocalDateStr(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function toLocalDateTimeInput(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        const hh = String(date.getHours()).padStart(2, '0');
        const mm = String(date.getMinutes()).padStart(2, '0');
        return `${y}-${m}-${d}T${hh}:${mm}`;
    }

    function addDays(base, days) {
        const d = new Date(base.getTime());
        d.setDate(d.getDate() + days);
        return d;
    }

    function dayFromDateStr(dateStr) {
        const parts = dateStr.split('-');
        if (parts.length !== 3) return 'Senin';
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return DAYS_ID[d.getDay()] || 'Senin';
    }

    function formatIndonesianDate(dateStr, includeTime = false) {
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return dateStr;
        const dayName = DAYS_ID[d.getDay()];
        const dayNum = d.getDate();
        const monthName = MONTHS_ID[d.getMonth()];
        const year = d.getFullYear();
        if (!includeTime) {
            return `${dayName}, ${dayNum} ${monthName} ${year}`;
        }
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${dayName}, ${dayNum} ${monthName} ${year} - ${hh}:${mm} WIB`;
    }

    function formatShortDeadline(dateStr) {
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return dateStr;
        const dayNum = String(d.getDate()).padStart(2, '0');
        const monthShort = MONTHS_ID[d.getMonth()].slice(0, 3);
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${dayNum} ${monthShort}, ${hh}:${mm}`;
    }

    async function seedDatabaseIfEmpty() {
        const existing = localStorage.getItem(STORAGE_KEY);
        if (existing) {
            try {
                const parsed = JSON.parse(existing);
                if (parsed && Array.isArray(parsed.users)) return parsed;
            } catch (e) {}
        }

        const now = new Date();
        const demoPassHash = await hashPassword('password123');
        const d0 = toLocalDateStr(now);
        const d1 = toLocalDateStr(addDays(now, 1));
        const d2 = toLocalDateStr(addDays(now, 2));
        const d3 = toLocalDateStr(addDays(now, 3));

        const t1 = addDays(now, 1); t1.setHours(23, 59, 0, 0);
        const t2 = addDays(now, 2); t2.setHours(17, 0, 0, 0);
        const t3 = addDays(now, -1); t3.setHours(12, 0, 0, 0);
        const t4 = addDays(now, 4); t4.setHours(23, 59, 0, 0);
        const t5 = addDays(now, 7); t5.setHours(23, 59, 0, 0);

        const initial = {
            users: [
                {
                    id: 1,
                    name: 'Ahmad Fauzi',
                    email: 'mahasiswa@campusmate.id',
                    passwordHash: demoPassHash,
                    nim: '2201010199',
                    study_program: 'Teknik Informatika',
                    semester: 5,
                    created_at: now.toISOString()
                }
            ],
            schedules: [
                {
                    id: 1,
                    user_id: 1,
                    course_name: 'Pemrograman Berbasis Web',
                    lecturer: 'Dr. Ir. Budi Santoso, M.Kom.',
                    schedule_date: d0,
                    day_of_week: dayFromDateStr(d0),
                    start_time: '08:00',
                    end_time: '10:30',
                    room: 'Lab Komputer 3',
                    description: 'Membahas integrasi arsitektur web, basis data, dan UI responsif.'
                },
                {
                    id: 2,
                    user_id: 1,
                    course_name: 'Basis Data Lanjut',
                    lecturer: 'Siti Rahma, S.Kom., M.T.',
                    schedule_date: d0,
                    day_of_week: dayFromDateStr(d0),
                    start_time: '13:00',
                    end_time: '15:30',
                    room: 'Gedung A R.204',
                    description: 'Query Optimization, Indexing, dan Foreign Key Integrity.'
                },
                {
                    id: 3,
                    user_id: 1,
                    course_name: 'Rekayasa Perangkat Lunak',
                    lecturer: 'Hendro Wicaksono, Ph.D.',
                    schedule_date: d1,
                    day_of_week: dayFromDateStr(d1),
                    start_time: '09:00',
                    end_time: '11:30',
                    room: 'Gedung C R.301',
                    description: 'Perancangan Scrum framework & SRS CampusMate.'
                },
                {
                    id: 4,
                    user_id: 1,
                    course_name: 'Kecerdasan Buatan',
                    lecturer: 'Prof. Dr. Agus Prasetyo, M.T.',
                    schedule_date: d2,
                    day_of_week: dayFromDateStr(d2),
                    start_time: '10:00',
                    end_time: '12:30',
                    room: 'Lab AI & Data Science',
                    description: 'Materi machine learning algorithms & classification.'
                },
                {
                    id: 5,
                    user_id: 1,
                    course_name: 'Interaksi Manusia dan Komputer',
                    lecturer: 'Dewi Lestari, M.Ds.',
                    schedule_date: d3,
                    day_of_week: dayFromDateStr(d3),
                    start_time: '08:00',
                    end_time: '10:00',
                    room: 'Studio Desain 2',
                    description: 'Prinsip UX, affordance, dan perancangan prototipe web.'
                }
            ],
            tasks: [
                {
                    id: 1,
                    user_id: 1,
                    course_name: 'Pemrograman Berbasis Web',
                    title: 'Implementasi Modul Autentikasi & Dashboard',
                    description: 'Membuat form login, registrasi, session guard, dan tampilan responsive dashboard.',
                    deadline: toLocalDateTimeInput(t1),
                    priority: 'Tinggi',
                    status: 'Sedang dikerjakan',
                    created_at: now.toISOString()
                },
                {
                    id: 2,
                    user_id: 1,
                    course_name: 'Basis Data Lanjut',
                    title: 'Desain Skema ERD & Normalisasi 3NF',
                    description: 'Menyusun laporan relasi antar tabel users, schedules, dan tasks beserta foreign key constraints.',
                    deadline: toLocalDateTimeInput(t2),
                    priority: 'Tinggi',
                    status: 'Belum dikerjakan',
                    created_at: now.toISOString()
                },
                {
                    id: 3,
                    user_id: 1,
                    course_name: 'Rekayasa Perangkat Lunak',
                    title: 'Penyusunan Proposal Proyek CampusMate',
                    description: 'Menyelesaikan dokumen konsep, rancangan produk, dan estimasi waktu pengerjaan.',
                    deadline: toLocalDateTimeInput(t3),
                    priority: 'Sedang',
                    status: 'Selesai',
                    created_at: now.toISOString()
                },
                {
                    id: 4,
                    user_id: 1,
                    course_name: 'Interaksi Manusia dan Komputer',
                    title: 'Evaluasi Heuristik UI Mobile',
                    description: 'Menguji navigasi bottom bar dan color accessibility sesuai pedoman WCAG.',
                    deadline: toLocalDateTimeInput(t4),
                    priority: 'Sedang',
                    status: 'Belum dikerjakan',
                    created_at: now.toISOString()
                },
                {
                    id: 5,
                    user_id: 1,
                    course_name: 'Kecerdasan Buatan',
                    title: 'Resume Jurnal Paper Machine Learning',
                    description: 'Membaca artikel IEEE tentang optimasi waktu belajar mahasiswa.',
                    deadline: toLocalDateTimeInput(t5),
                    priority: 'Rendah',
                    status: 'Belum dikerjakan',
                    created_at: now.toISOString()
                }
            ]
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
    }

    function getDB() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { users: [], schedules: [], tasks: [] };
        } catch (e) {
            return { users: [], schedules: [], tasks: [] };
        }
    }

    function saveDB(db) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    function getCurrentUser() {
        const userId = Number(localStorage.getItem(SESSION_KEY));
        if (!userId) return null;
        const db = getDB();
        return db.users.find(u => u.id === userId) || null;
    }

    function setCurrentUser(userId) {
        if (userId) {
            localStorage.setItem(SESSION_KEY, String(userId));
        } else {
            localStorage.removeItem(SESSION_KEY);
        }
    }

    function setFlash(type, message) {
        flashState = { type, message };
    }

    function consumeFlashHtml() {
        if (!flashState) return '';
        const { type, message } = flashState;
        flashState = null;
        const icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill';
        return `
            <div class="alert alert-${escapeHtml(type)} alert-dismissible fade show mb-4 shadow-sm" role="alert">
                <i class="bi ${icon} me-2"></i>
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
    }

    function parseHash() {
        const raw = (window.location.hash || '').replace(/^#/, '');
        if (!raw) {
            return { page: getCurrentUser() ? 'dashboard' : 'landing', params: new URLSearchParams() };
        }
        const [pagePart, queryPart] = raw.split('?');
        return {
            page: pagePart || (getCurrentUser() ? 'dashboard' : 'landing'),
            params: new URLSearchParams(queryPart || '')
        };
    }

    function navigate(page, queryObj = {}) {
        const qs = new URLSearchParams(queryObj).toString();
        const target = qs ? `#${page}?${qs}` : `#${page}`;
        if (window.location.hash === target) {
            render();
        } else {
            window.location.hash = target;
        }
    }

    let swRegistrationPromise = null;

    function registerServiceWorker() {
        if (!('serviceWorker' in navigator)) return Promise.resolve(null);
        if (!swRegistrationPromise) {
            swRegistrationPromise = navigator.serviceWorker
                .register('./sw.js')
                .then(() => navigator.serviceWorker.ready)
                .catch(() => null);
        }
        return swRegistrationPromise;
    }

    async function showNativeNotification(title, options = {}) {
        if (!('Notification' in window) || Notification.permission !== 'granted') return false;
        const payload = {
            icon: './icon-192.png',
            badge: './icon-192.png',
            vibrate: [200, 100, 200],
            data: { url: options.url || './#dashboard' },
            ...options
        };
        try {
            const reg = await registerServiceWorker();
            if (reg && typeof reg.showNotification === 'function') {
                await reg.showNotification(title, payload);
                return true;
            }
        } catch (e) {}
        try {
            new Notification(title, payload);
            return true;
        } catch (e) {
            return false;
        }
    }

    function getBrowserNotificationStatus() {
        if (!('Notification' in window)) {
            return { supported: false, permission: 'unsupported', label: 'Tidak Didukung', badgeClass: 'bg-secondary' };
        }
        const p = Notification.permission;
        if (p === 'granted') return { supported: true, permission: p, label: 'Aktif', badgeClass: 'bg-success' };
        if (p === 'denied') return { supported: true, permission: p, label: 'Diblokir Browser', badgeClass: 'bg-danger' };
        return { supported: true, permission: p, label: 'Belum Aktif', badgeClass: 'bg-warning text-dark' };
    }

    function getReminders(user) {
        const db = getDB();
        const userSchedules = db.schedules.filter(s => s.user_id === user.id);
        const userTasks = db.tasks.filter(t => t.user_id === user.id);
        const now = new Date();
        const todayStr = toLocalDateStr(now);
        const dayOfWeek = DAYS_ID[now.getDay()];

        const todaySchedules = userSchedules
            .filter(s => s.day_of_week === dayOfWeek || s.schedule_date === todayStr)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));
        const stats = computeTaskStats(userTasks);

        const nowMinutes = now.getHours() * 60 + now.getMinutes();
        const reminders = [];

        for (const s of todaySchedules) {
            const [hh, mm] = (s.start_time || '').split(':').map(Number);
            if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
                const diffMin = (hh * 60 + mm) - nowMinutes;
                if (diffMin >= 0 && diffMin <= 60) {
                    reminders.push({
                        key: `soon_sched_${todayStr}_${s.id}`,
                        type: 'info',
                        icon: 'bi-alarm-fill',
                        title: `Kelas Segera Dimulai (${diffMin} menit lagi)`,
                        message: `${s.course_name} pukul ${s.start_time.slice(0, 5)} WIB di ${s.room}.`,
                        link: `#schedules-detail?id=${s.id}`
                    });
                }
            }
        }

        if (todaySchedules.length > 0) {
            reminders.push({
                key: `sched_${todayStr}_${todaySchedules.length}`,
                type: 'info',
                icon: 'bi-info-circle-fill',
                title: 'Jadwal Kuliah Hari Ini',
                message: `Kamu memiliki ${todaySchedules.length} perkuliahan hari ini (${dayOfWeek}). Jangan lupa persiapkan materi!`,
                link: '#schedules'
            });
        }
        if (stats.due_soon > 0) {
            reminders.push({
                key: `due_${todayStr}_${stats.due_soon}`,
                type: 'warning',
                icon: 'bi-bell-fill',
                title: 'Tenggat Waktu Mendekati!',
                message: `Ada ${stats.due_soon} tugas yang harus diselesaikan dalam waktu kurang dari 48 jam.`,
                link: '#tasks'
            });
        }
        if (stats.overdue > 0) {
            reminders.push({
                key: `over_${todayStr}_${stats.overdue}`,
                type: 'danger',
                icon: 'bi-exclamation-diamond-fill',
                title: 'Tugas Terlambat!',
                message: `Terdapat ${stats.overdue} tugas yang telah melewati tenggat waktu (deadline).`,
                link: '#tasks'
            });
        }
        return { reminders, todaySchedules, userSchedules, userTasks, stats, todayStr, dayOfWeek };
    }

    async function dispatchBrowserNotifications(user, reminders) {
        if (!('Notification' in window) || Notification.permission !== 'granted' || !reminders.length) return;
        const sentKey = `cm_notified_${user.id}`;
        let sent = [];
        try { sent = JSON.parse(sessionStorage.getItem(sentKey) || '[]'); } catch (e) {}
        let changed = false;
        for (const r of reminders) {
            if (!sent.includes(r.key)) {
                const ok = await showNativeNotification(`CampusMate: ${r.title}`, {
                    body: r.message,
                    tag: r.key,
                    url: `./${r.link}`
                });
                if (ok) {
                    sent.push(r.key);
                    changed = true;
                }
            }
        }
        if (changed) {
            sessionStorage.setItem(sentKey, JSON.stringify(sent));
        }
    }

    function renderNavbar(activePage, user) {
        const initial = escapeHtml((user.name || 'M').charAt(0).toUpperCase());
        const { reminders } = getReminders(user);
        const notifStatus = getBrowserNotificationStatus();
        const notifActionBtn = notifStatus.permission === 'default'
            ? `<button type="button" id="btnEnableBrowserNotif" class="btn btn-cm-primary btn-sm w-100 mt-2"><i class="bi bi-bell-fill me-1"></i> Aktifkan Notifikasi Browser</button>`
            : (notifStatus.permission === 'granted'
                ? `<button type="button" id="btnTestBrowserNotif" class="btn btn-outline-primary btn-sm w-100 mt-2"><i class="bi bi-send me-1"></i> Tes Notifikasi Browser</button>`
                : (notifStatus.permission === 'denied'
                    ? `<small class="d-block text-danger mt-2">Notifikasi diblokir. Klik ikon pengaturan situs di sebelah URL browser untuk mengizinkan.</small>`
                    : ''));

        const notifItemsHtml = reminders.length
            ? reminders.map(r => `
                <a href="${r.link}" class="dropdown-item py-2 px-3 border-bottom text-wrap">
                    <div class="d-flex align-items-start gap-2">
                        <i class="bi ${r.icon} text-${r.type === 'info' ? 'primary' : r.type}"></i>
                        <div>
                            <div class="fw-semibold small">${escapeHtml(r.title)}</div>
                            <div class="text-secondary" style="font-size: 0.78rem;">${escapeHtml(r.message)}</div>
                        </div>
                    </div>
                </a>`).join('')
            : `<div class="p-3 text-center text-muted small">Tidak ada pengingat mendesak saat ini.</div>`;

        return `
        <nav class="navbar navbar-expand-lg navbar-campusmate sticky-top no-print">
            <div class="container-fluid container-lg">
                <a class="navbar-brand" href="#dashboard">
                    <img src="./logo-mark.png" alt="CampusMate" style="height: 34px; width: auto;">
                    <span>Campus<strong style="color: var(--primary-blue);">Mate</strong></span>
                </a>
                <div class="d-flex align-items-center gap-2 ms-auto order-lg-2">
                    <div class="dropdown">
                        <button class="btn btn-light btn-sm border rounded-pill position-relative px-2 py-1" type="button" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false" title="Status & Pusat Notifikasi">
                            <i class="bi bi-bell-fill text-primary"></i>
                            ${reminders.length ? `<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.65rem;">${reminders.length}</span>` : ''}
                        </button>
                        <div class="dropdown-menu dropdown-menu-end shadow p-0" style="width: 310px; max-width: 90vw;">
                            <div class="p-3 border-bottom bg-light">
                                <div class="d-flex justify-content-between align-items-center">
                                    <strong class="small">Status Notifikasi</strong>
                                    <span class="badge ${notifStatus.badgeClass}">${notifStatus.label}</span>
                                </div>
                                ${notifActionBtn}
                            </div>
                            <div style="max-height: 280px; overflow-y: auto;">
                                ${notifItemsHtml}
                            </div>
                        </div>
                    </div>
                    <div class="d-none d-lg-flex align-items-center gap-2">
                        <a href="#profile" class="nav-link ${activePage === 'profile' ? 'active' : ''} d-flex align-items-center gap-2">
                            <div style="width: 34px; height: 34px; border-radius: 50%; background-color: rgba(37, 99, 235, 0.15); color: var(--primary-blue); display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.9rem;">
                                ${initial}
                            </div>
                            <span class="d-none d-xl-inline text-dark fw-medium">${escapeHtml(user.name)}</span>
                        </a>
                        <button type="button" class="btn btn-outline-danger btn-sm rounded-pill px-3 btn-logout">
                            <i class="bi bi-box-arrow-right me-1"></i> Keluar
                        </button>
                    </div>
                </div>
                <div class="collapse navbar-collapse desktop-nav-links order-lg-1">
                    <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4">
                        <li class="nav-item">
                            <a class="nav-link ${activePage === 'dashboard' ? 'active' : ''}" href="#dashboard">
                                <i class="bi bi-grid-fill me-1"></i> Dashboard
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link ${activePage.startsWith('schedules') ? 'active' : ''}" href="#schedules">
                                <i class="bi bi-calendar3 me-1"></i> Jadwal Kuliah
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link ${activePage.startsWith('tasks') ? 'active' : ''}" href="#tasks">
                                <i class="bi bi-check2-square me-1"></i> Tugas & Deadline
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>`;
    }

    function renderBottomNav(activePage) {
        return `
        <nav class="bottom-nav no-print">
            <div class="bottom-nav-inner">
                <a href="#dashboard" class="bottom-nav-item ${activePage === 'dashboard' ? 'active' : ''}">
                    <i class="bi bi-grid-fill"></i><span>Beranda</span>
                </a>
                <a href="#schedules" class="bottom-nav-item ${activePage.startsWith('schedules') ? 'active' : ''}">
                    <i class="bi bi-calendar-event-fill"></i><span>Jadwal</span>
                </a>
                <a href="#tasks" class="bottom-nav-item ${activePage.startsWith('tasks') ? 'active' : ''}">
                    <i class="bi bi-check2-square"></i><span>Tugas</span>
                </a>
                <a href="#profile" class="bottom-nav-item ${activePage === 'profile' ? 'active' : ''}">
                    <i class="bi bi-person-fill"></i><span>Profil</span>
                </a>
            </div>
        </nav>`;
    }

    function renderFooter() {
        return `
        <footer class="py-4 text-center text-muted no-print mt-5" style="border-top: 1px solid var(--border-color); font-size: 0.85rem;">
            <div class="container">
                <p class="mb-1"><strong>CampusMate</strong> &mdash; Platform Asisten Akademik Mahasiswa Berbasis Web</p>
                <p class="mb-0 text-secondary">Versi 1.0 (MVP) &bull; Mode Web Statis (GitHub Pages)</p>
            </div>
        </footer>`;
    }

    function renderLanding() {
        return `
        <nav class="navbar navbar-expand-lg navbar-campusmate py-3">
            <div class="container">
                <a class="navbar-brand" href="#landing">
                    <img src="./logo-mark.png" alt="CampusMate" style="height: 36px; width: auto;">
                    <span>Campus<strong style="color: var(--primary-blue);">Mate</strong></span>
                </a>
                <div class="d-flex align-items-center gap-2">
                    <a href="#login" class="btn btn-cm-outline btn-sm px-3">Masuk</a>
                    <a href="#register" class="btn btn-cm-primary btn-sm px-3">Daftar Akun</a>
                </div>
            </div>
        </nav>

        <section class="py-5" style="background: linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%);">
            <div class="container py-lg-4">
                <div class="row align-items-center gy-4">
                    <div class="col-lg-6">
                        <span class="badge px-3 py-2 rounded-pill mb-3" style="background-color: rgba(37, 99, 235, 0.1); color: var(--primary-blue); font-weight: 600;">
                            <i class="bi bi-stars me-1"></i> Asisten Akademik Mahasiswa
                        </span>
                        <h1 class="display-5 fw-bold mb-3" style="color: var(--dark-blue);">
                            Teman Terbaik untuk Perjalanan Akademikmu.
                        </h1>
                        <p class="lead text-secondary mb-4" style="font-size: 1.15rem;">
                            Satu platform terpusat untuk mengelola jadwal kuliah, mencatat tugas, memantau tenggat waktu, dan menerima pengingat pintar dalam satu dashboard.
                        </p>
                        <div class="d-flex flex-wrap gap-3">
                            <a href="#register" class="btn btn-cm-primary btn-lg px-4 shadow-sm">
                                Mulai Sekarang <i class="bi bi-arrow-right ms-2"></i>
                            </a>
                            <a href="#login" class="btn btn-cm-outline btn-lg px-4">
                                Masuk ke Akun
                            </a>
                        </div>
                        <div class="mt-4 pt-2 text-muted small d-flex flex-wrap align-items-center gap-3">
                            <span><i class="bi bi-check-circle-fill text-success me-1"></i> Responsif Desktop & Ponsel</span>
                            <span><i class="bi bi-check-circle-fill text-success me-1"></i> Pengingat Otomatis</span>
                            <span><i class="bi bi-check-circle-fill text-success me-1"></i> Penyimpanan Browser Lokal</span>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="card-cm p-3 shadow-lg" style="border-radius: 20px; background: #FFFFFF; transform: rotate(-1deg);">
                            <div class="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom">
                                <div class="d-flex align-items-center gap-2">
                                    <span class="badge bg-primary rounded-circle p-2"></span>
                                    <span class="badge bg-warning rounded-circle p-2"></span>
                                    <span class="badge bg-success rounded-circle p-2"></span>
                                    <span class="fw-semibold small ms-2 text-muted">Preview Dashboard CampusMate</span>
                                </div>
                                <span class="badge bg-light text-primary border">MVP v1.0</span>
                            </div>
                            <div class="row g-2 mb-3">
                                <div class="col-6">
                                    <div class="p-3 rounded-3" style="background-color: #EFF6FF;">
                                        <small class="text-primary fw-medium">Kuliah Hari Ini</small>
                                        <h4 class="fw-bold mb-0 text-dark">2 Kelas</h4>
                                    </div>
                                </div>
                                <div class="col-6">
                                    <div class="p-3 rounded-3" style="background-color: #FFFBEB;">
                                        <small class="text-warning fw-medium">Tenggat Mendekati</small>
                                        <h4 class="fw-bold mb-0 text-dark">3 Tugas</h4>
                                    </div>
                                </div>
                            </div>
                            <div class="p-3 rounded-3 mb-2 border" style="background-color: #F8FAFC;">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div>
                                        <span class="course-tag mb-1">Teknik Informatika</span>
                                        <h6 class="mb-0 fw-semibold">Pemrograman Berbasis Web</h6>
                                        <small class="text-muted"><i class="bi bi-clock me-1"></i> 08:00 - 10:30 &bull; Lab Komputer 3</small>
                                    </div>
                                    <span class="badge-status-sedang px-2 py-1 small">Aktif</span>
                                </div>
                            </div>
                            <div class="p-3 rounded-3 border" style="background-color: #F8FAFC;">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div>
                                        <h6 class="mb-0 fw-semibold">Desain Skema ERD & Normalisasi</h6>
                                        <small class="text-danger"><i class="bi bi-exclamation-circle me-1"></i> Deadline besok, 23:59</small>
                                    </div>
                                    <span class="badge-priority-tinggi px-2 py-1 small">Prioritas Tinggi</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="py-5 bg-white">
            <div class="container py-lg-4">
                <div class="text-center mx-auto mb-5" style="max-width: 700px;">
                    <h2 class="fw-bold">Fitur Inti CampusMate</h2>
                    <p class="text-secondary">Dirancang spesifik untuk mengatasi masalah jadwal dan tugas yang tersebar di berbagai media.</p>
                </div>
                <div class="row g-4">
                    <div class="col-md-4"><div class="card-cm p-4 h-100"><div class="stat-icon blue mb-3"><i class="bi bi-grid-1x2-fill"></i></div><h5 class="fw-bold mb-2">Dashboard Terpusat</h5><p class="text-secondary mb-0">Lihat rangkuman agenda harian, perkuliahan terdekat, dan daftar tugas penting dalam satu tampilan visual yang bersih.</p></div></div>
                    <div class="col-md-4"><div class="card-cm p-4 h-100"><div class="stat-icon purple mb-3"><i class="bi bi-calendar-check-fill"></i></div><h5 class="fw-bold mb-2">Manajemen Jadwal Kuliah</h5><p class="text-secondary mb-0">Catat dan atur mata kuliah, ruang kelas, nama dosen, serta jam perkuliahan dengan filter hari yang fleksibel.</p></div></div>
                    <div class="col-md-4"><div class="card-cm p-4 h-100"><div class="stat-icon orange mb-3"><i class="bi bi-list-task"></i></div><h5 class="fw-bold mb-2">Pelacak Tugas & Deadline</h5><p class="text-secondary mb-0">Pantau progres pekerjaan akademik dengan filter status (Belum, Sedang, Selesai) dan tingkat prioritas.</p></div></div>
                    <div class="col-md-4"><div class="card-cm p-4 h-100"><div class="stat-icon green mb-3"><i class="bi bi-bell-fill"></i></div><h5 class="fw-bold mb-2">Pengingat Cerdas (In-App)</h5><p class="text-secondary mb-0">Dapatkan peringatan otomatis ketika ada perkuliahan hari ini atau tugas dengan tenggat waktu mendesak (&lt; 48 jam).</p></div></div>
                    <div class="col-md-4"><div class="card-cm p-4 h-100"><div class="stat-icon blue mb-3"><i class="bi bi-phone-fill"></i></div><h5 class="fw-bold mb-2">Responsif Mobile & Desktop</h5><p class="text-secondary mb-0">Antarmuka beradaptasi sempurna dengan bottom navigation di ponsel dan 2-kolom layout di layar laptop/PC.</p></div></div>
                    <div class="col-md-4"><div class="card-cm p-4 h-100"><div class="stat-icon purple mb-3"><i class="bi bi-shield-lock-fill"></i></div><h5 class="fw-bold mb-2">Multi-Akun Terpisah</h5><p class="text-secondary mb-0">Setiap akun memiliki data jadwal dan tugas masing-masing serta dapat dicetak ke PDF kapan saja.</p></div></div>
                </div>
            </div>
        </section>

        <section class="py-5" style="background-color: var(--dark-blue); color: #FFFFFF;">
            <div class="container text-center py-4">
                <h2 class="fw-bold text-white mb-3">Siap Mengatur Aktivitas Akademikmu Lebih Rapi?</h2>
                <p class="text-light opacity-75 mb-4" style="max-width: 600px; margin: 0 auto;">
                    Daftar sekarang atau coba langsung dengan akun demo mahasiswa CampusMate.
                </p>
                <a href="#register" class="btn btn-light btn-lg px-4 fw-semibold text-primary rounded-pill shadow">
                    Buat Akun Gratis Sekarang
                </a>
            </div>
        </section>
        ${renderFooter()}`;
    }

    function renderLogin() {
        return `
        <div class="container py-5">
            <div class="row justify-content-center">
                <div class="col-md-6 col-lg-5">
                    <div class="text-center mb-4">
                        <a class="d-inline-block mb-2 text-decoration-none" href="#landing">
                            <img src="./logo.png" alt="CampusMate" style="height: 92px; width: auto;">
                        </a>
                        <p class="text-secondary small">Masukkan email dan kata sandi akun akademikmu</p>
                    </div>
                    <div class="card-cm p-4 p-md-5">
                        ${consumeFlashHtml()}
                        <form id="loginForm">
                            <div class="mb-3">
                                <label for="email" class="form-label fw-medium">Alamat Email</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-envelope text-muted"></i></span>
                                    <input type="email" class="form-control border-start-0" id="email" name="email" placeholder="nama@mahasiswa.ac.id" required autofocus>
                                </div>
                            </div>
                            <div class="mb-4">
                                <label for="password" class="form-label fw-medium">Kata Sandi</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-lock text-muted"></i></span>
                                    <input type="password" class="form-control border-start-0 border-end-0" id="password" name="password" placeholder="••••••••" required>
                                    <button class="btn btn-outline-secondary border-start-0 toggle-password" type="button" data-target="password">
                                        <i class="bi bi-eye"></i>
                                    </button>
                                </div>
                            </div>
                            <button type="submit" class="btn btn-cm-primary w-100 py-2 mb-3 shadow-sm">
                                Masuk ke Dashboard <i class="bi bi-box-arrow-in-right ms-1"></i>
                            </button>
                            <div class="p-3 bg-light rounded-3 text-center mb-3 border">
                                <small class="text-muted d-block mb-2">Ingin coba langsung tanpa registrasi?</small>
                                <button type="button" id="btnFillDemo" class="btn btn-outline-primary btn-sm px-3 rounded-pill">
                                    <i class="bi bi-magic me-1"></i> Isi Akun Demo Mahasiswa
                                </button>
                            </div>
                        </form>
                        <div class="text-center pt-2 border-top">
                            <p class="text-muted small mb-0">Belum memiliki akun? <a href="#register" class="fw-semibold text-primary text-decoration-none">Daftar sekarang</a></p>
                        </div>
                    </div>
                    <div class="text-center mt-3">
                        <a href="#landing" class="text-secondary small text-decoration-none"><i class="bi bi-arrow-left me-1"></i> Kembali ke Halaman Utama</a>
                    </div>
                </div>
            </div>
        </div>
        ${renderFooter()}`;
    }

    function renderRegister() {
        const semesters = Array.from({ length: 14 }, (_, i) => `<option value="${i + 1}">Semester ${i + 1}</option>`).join('');
        return `
        <div class="container py-5">
            <div class="row justify-content-center">
                <div class="col-md-7 col-lg-6">
                    <div class="text-center mb-4">
                        <a class="d-inline-block mb-2 text-decoration-none" href="#landing">
                            <img src="./logo.png" alt="CampusMate" style="height: 92px; width: auto;">
                        </a>
                        <p class="text-secondary small">Buat akun asisten akademik pribadimu</p>
                    </div>
                    <div class="card-cm p-4 p-md-5">
                        ${consumeFlashHtml()}
                        <form id="registerForm">
                            <div class="mb-3">
                                <label for="name" class="form-label fw-medium">Nama Lengkap <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="name" name="name" placeholder="Misal: Ahmad Fauzi" required autofocus>
                            </div>
                            <div class="mb-3">
                                <label for="email" class="form-label fw-medium">Alamat Email <span class="text-danger">*</span></label>
                                <input type="email" class="form-control" id="email" name="email" placeholder="nama@mahasiswa.ac.id" required>
                                <div class="form-text">Gunakan email yang valid untuk identifikasi akun.</div>
                            </div>
                            <div class="row g-2 mb-3">
                                <div class="col-md-6">
                                    <label for="nim" class="form-label fw-medium">NIM (Nomor Induk Mahasiswa)</label>
                                    <input type="text" class="form-control" id="nim" name="nim" placeholder="Misal: 2201010199">
                                </div>
                                <div class="col-md-6">
                                    <label for="semester" class="form-label fw-medium">Semester Saat Ini</label>
                                    <select class="form-select" id="semester" name="semester">${semesters}</select>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label for="study_program" class="form-label fw-medium">Program Studi / Jurusan</label>
                                <input type="text" class="form-control" id="study_program" name="study_program" placeholder="Misal: Teknik Informatika">
                            </div>
                            <div class="row g-2 mb-4">
                                <div class="col-md-6">
                                    <label for="password" class="form-label fw-medium">Kata Sandi <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <input type="password" class="form-control border-end-0" id="password" name="password" placeholder="Min. 6 karakter" required minlength="6">
                                        <button class="btn btn-outline-secondary border-start-0 toggle-password" type="button" data-target="password"><i class="bi bi-eye"></i></button>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <label for="confirm_password" class="form-label fw-medium">Ulangi Sandi <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <input type="password" class="form-control border-end-0" id="confirm_password" name="confirm_password" placeholder="Ulangi kata sandi" required minlength="6">
                                        <button class="btn btn-outline-secondary border-start-0 toggle-password" type="button" data-target="confirm_password"><i class="bi bi-eye"></i></button>
                                    </div>
                                </div>
                            </div>
                            <button type="submit" class="btn btn-cm-primary w-100 py-2 mb-3 shadow-sm">
                                Daftar Akun CampusMate <i class="bi bi-person-plus ms-1"></i>
                            </button>
                        </form>
                        <div class="text-center pt-2 border-top">
                            <p class="text-muted small mb-0">Sudah punya akun? <a href="#login" class="fw-semibold text-primary text-decoration-none">Masuk di sini</a></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        ${renderFooter()}`;
    }

    function computeTaskStats(tasks) {
        const now = Date.now();
        const in48h = now + 48 * 3600 * 1000;
        let pending = 0, inProgress = 0, completed = 0, overdue = 0, dueSoon = 0;
        for (const t of tasks) {
            if (t.status === 'Belum dikerjakan') pending++;
            else if (t.status === 'Sedang dikerjakan') inProgress++;
            else if (t.status === 'Selesai') completed++;

            if (t.status !== 'Selesai') {
                const dl = new Date(t.deadline).getTime();
                if (dl < now) overdue++;
                else if (dl <= in48h) dueSoon++;
            }
        }
        return { total: tasks.length, pending, in_progress: inProgress, completed, overdue, due_soon: dueSoon };
    }

    function renderDashboard(user) {
        const { reminders, todaySchedules, userSchedules, userTasks, stats, todayStr } = getReminders(user);
        const now = new Date();

        const upcomingTasks = userTasks
            .filter(t => t.status !== 'Selesai')
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
            .slice(0, 5);

        const hour = now.getHours();
        let greeting = 'Selamat Malam';
        if (hour >= 5 && hour < 11) greeting = 'Selamat Pagi';
        else if (hour >= 11 && hour < 15) greeting = 'Selamat Siang';
        else if (hour >= 15 && hour < 18) greeting = 'Selamat Sore';

        const remindersHtml = reminders.length ? `
            <div class="mb-4 d-flex flex-column gap-2 no-print">
                ${reminders.map(r => `
                    <div class="cm-alert cm-alert-${r.type}">
                        <i class="bi ${r.icon} fs-5"></i>
                        <div>
                            <strong class="d-block mb-1">${escapeHtml(r.title)}</strong>
                            <span class="small">${escapeHtml(r.message)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>` : '';

        const schedHtml = todaySchedules.length ? `
            <div class="d-flex flex-column gap-3">
                ${todaySchedules.map(s => `
                    <div class="p-3 rounded-3 border card-cm shadow-none" style="background-color: #FAFAFA;">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <div>
                                <span class="course-tag mb-1">${escapeHtml(s.day_of_week)}</span>
                                <h5 class="fw-bold mb-1 text-dark">${escapeHtml(s.course_name)}</h5>
                                <p class="text-secondary small mb-0"><i class="bi bi-person me-1"></i> ${escapeHtml(s.lecturer)}</p>
                            </div>
                            <span class="time-pill"><i class="bi bi-clock me-1 text-primary"></i> ${escapeHtml(s.start_time.slice(0, 5))} - ${escapeHtml(s.end_time.slice(0, 5))}</span>
                        </div>
                        <div class="d-flex justify-content-between align-items-center pt-2 border-top mt-2">
                            <small class="text-muted"><i class="bi bi-geo-alt-fill text-danger me-1"></i> Ruang: <strong>${escapeHtml(s.room)}</strong></small>
                            <a href="#schedules-detail?id=${s.id}" class="btn btn-sm btn-outline-primary py-0 px-2 rounded" style="font-size: 0.8rem;">Detail &rarr;</a>
                        </div>
                    </div>
                `).join('')}
            </div>` : `
            <div class="text-center py-5">
                <i class="bi bi-cup-hot text-muted" style="font-size: 3rem;"></i>
                <h6 class="mt-3 fw-semibold">Tidak ada jadwal kuliah hari ini!</h6>
                <p class="text-secondary small mb-3">Nikmati waktu luangmu atau cicil tugas akademik yang tersisa.</p>
                <a href="#schedules-create" class="btn btn-cm-outline btn-sm"><i class="bi bi-plus-lg me-1"></i> Tambah Jadwal Baru</a>
            </div>`;

        const tasksHtml = upcomingTasks.length ? `
            <div class="d-flex flex-column gap-3">
                ${upcomingTasks.map(t => {
                    const dl = new Date(t.deadline).getTime();
                    const isOverdue = dl < Date.now();
                    const diffHours = (dl - Date.now()) / 3600000;
                    const dlClass = isOverdue ? 'text-danger fw-bold' : (diffHours <= 48 ? 'text-warning fw-semibold' : 'text-muted');
                    return `
                    <div class="p-3 rounded-3 border card-cm shadow-none ${isOverdue ? 'border-danger' : ''}" style="background-color: #FAFAFA;">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <div>
                                <span class="course-tag mb-1">${escapeHtml(t.course_name)}</span>
                                <h6 class="fw-bold mb-1 text-dark">${escapeHtml(t.title)}</h6>
                            </div>
                            <span class="badge-priority-${escapeHtml(t.priority.toLowerCase())} small">${escapeHtml(t.priority)}</span>
                        </div>
                        <div class="d-flex justify-content-between align-items-center pt-2 border-top mt-2">
                            <small class="${dlClass}">
                                <i class="bi ${isOverdue ? 'bi-exclamation-octagon-fill' : 'bi-alarm'} me-1"></i>
                                ${isOverdue ? 'Terlambat: ' : 'Deadline: '} ${escapeHtml(formatShortDeadline(t.deadline))} WIB
                            </small>
                            <button type="button" class="btn btn-sm btn-outline-success py-0 px-2 rounded btn-quick-done" data-id="${t.id}" title="Tandai Selesai" style="font-size: 0.8rem;">
                                <i class="bi bi-check-lg me-1"></i> Selesai
                            </button>
                        </div>
                    </div>`;
                }).join('')}
            </div>` : `
            <div class="text-center py-5">
                <i class="bi bi-check2-all text-success" style="font-size: 3rem;"></i>
                <h6 class="mt-3 fw-semibold">Semua tugas beres!</h6>
                <p class="text-secondary small mb-3">Tidak ada tugas aktif yang mendekati batas waktu pengerjaan.</p>
                <a href="#tasks-create" class="btn btn-cm-outline btn-sm"><i class="bi bi-plus-lg me-1"></i> Tambah Tugas Baru</a>
            </div>`;

        return `
        ${renderNavbar('dashboard', user)}
        <div class="container container-content py-4">
            ${consumeFlashHtml()}
            ${remindersHtml}
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <h1 class="h2 mb-1">${greeting}, <span style="color: var(--primary-blue);">${escapeHtml(user.name)}</span>! 👋</h1>
                    <p class="text-secondary mb-0">
                        <i class="bi bi-calendar-event me-1 text-primary"></i> ${escapeHtml(formatIndonesianDate(todayStr))} &bull;
                        <span class="badge bg-light text-dark border">${escapeHtml(user.study_program || 'Program Studi')} - Sem. ${escapeHtml(user.semester || 1)}</span>
                    </p>
                </div>
                <div class="d-flex gap-2 no-print">
                    <a href="#schedules-create" class="btn btn-cm-outline btn-sm"><i class="bi bi-calendar-plus me-1"></i> + Jadwal</a>
                    <a href="#tasks-create" class="btn btn-cm-primary btn-sm shadow-sm"><i class="bi bi-plus-circle me-1"></i> + Tugas Baru</a>
                    <button id="btnPrintReport" type="button" class="btn btn-light btn-sm border" title="Cetak Ringkasan"><i class="bi bi-printer"></i></button>
                </div>
            </div>

            <div class="row g-3 mb-4">
                <div class="col-6 col-lg-3"><div class="stat-card"><div class="stat-icon blue"><i class="bi bi-journal-bookmark-fill"></i></div><div><div class="stat-value">${todaySchedules.length}</div><p class="stat-label">Kuliah Hari Ini</p></div></div></div>
                <div class="col-6 col-lg-3"><div class="stat-card"><div class="stat-icon orange"><i class="bi bi-hourglass-split"></i></div><div><div class="stat-value">${stats.pending + stats.in_progress}</div><p class="stat-label">Tugas Aktif</p></div></div></div>
                <div class="col-6 col-lg-3"><div class="stat-card"><div class="stat-icon green"><i class="bi bi-check-circle-fill"></i></div><div><div class="stat-value">${stats.completed}</div><p class="stat-label">Tugas Selesai</p></div></div></div>
                <div class="col-6 col-lg-3"><div class="stat-card"><div class="stat-icon purple"><i class="bi bi-alarm-fill"></i></div><div><div class="stat-value">${stats.due_soon + stats.overdue}</div><p class="stat-label">Tenggat Mendesak</p></div></div></div>
            </div>

            <div class="row g-4">
                <div class="col-lg-6">
                    <div class="card-cm h-100">
                        <div class="card-header-cm">
                            <div class="d-flex align-items-center gap-2"><i class="bi bi-calendar-day text-primary fs-5"></i><span>Jadwal Kuliah Hari Ini</span></div>
                            <a href="#schedules" class="btn btn-link text-decoration-none p-0 small fw-semibold" style="font-size: 0.85rem;">Lihat Semua (${userSchedules.length}) &rarr;</a>
                        </div>
                        <div class="p-3 p-md-4">${schedHtml}</div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="card-cm h-100">
                        <div class="card-header-cm">
                            <div class="d-flex align-items-center gap-2"><i class="bi bi-clock-history text-warning fs-5"></i><span>Tugas Terdekat & Prioritas</span></div>
                            <a href="#tasks" class="btn btn-link text-decoration-none p-0 small fw-semibold" style="font-size: 0.85rem;">Semua Tugas &rarr;</a>
                        </div>
                        <div class="p-3 p-md-4">${tasksHtml}</div>
                    </div>
                </div>
            </div>
        </div>
        ${renderBottomNav('dashboard')}
        ${renderFooter()}`;
    }

    function renderSchedules(user, params) {
        const db = getDB();
        const dayFilter = params.get('day') || 'Semua';
        const daysList = ['Semua', ...DAYS_ORDER];

        const schedules = db.schedules
            .filter(s => s.user_id === user.id)
            .filter(s => dayFilter === 'Semua' || s.day_of_week === dayFilter)
            .sort((a, b) => {
                const diff = DAYS_ORDER.indexOf(a.day_of_week) - DAYS_ORDER.indexOf(b.day_of_week);
                return diff !== 0 ? diff : a.start_time.localeCompare(b.start_time);
            });

        const gridHtml = schedules.length ? `
            <div class="row g-3">
                ${schedules.map(s => `
                    <div class="col-md-6 col-lg-4 searchable-item">
                        <div class="card-cm p-3 h-100 d-flex flex-column justify-content-between">
                            <div>
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <span class="course-tag">${escapeHtml(s.day_of_week)}</span>
                                    <span class="time-pill"><i class="bi bi-clock me-1 text-primary"></i> ${escapeHtml(s.start_time.slice(0, 5))} - ${escapeHtml(s.end_time.slice(0, 5))}</span>
                                </div>
                                <h5 class="fw-bold mb-1 text-dark">${escapeHtml(s.course_name)}</h5>
                                <p class="text-secondary small mb-2"><i class="bi bi-person-badge me-1"></i> ${escapeHtml(s.lecturer)}</p>
                                <div class="small text-muted mb-2"><i class="bi bi-geo-alt-fill text-danger me-1"></i> Ruang: <strong>${escapeHtml(s.room)}</strong></div>
                                ${s.description ? `<p class="small text-secondary mb-3 text-truncate">${escapeHtml(s.description)}</p>` : ''}
                            </div>
                            <div class="d-flex justify-content-between align-items-center pt-2 border-top mt-3 no-print">
                                <a href="#schedules-detail?id=${s.id}" class="btn btn-sm btn-outline-primary py-1 px-2 rounded"><i class="bi bi-info-circle me-1"></i> Detail</a>
                                <div class="d-flex gap-1">
                                    <a href="#schedules-edit?id=${s.id}" class="btn btn-sm btn-light border py-1 px-2 text-secondary" title="Edit"><i class="bi bi-pencil"></i></a>
                                    <button type="button" class="btn btn-sm btn-light border py-1 px-2 text-danger btn-delete-schedule" data-id="${s.id}" title="Hapus"><i class="bi bi-trash"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>` : `
            <div class="card-cm p-5 text-center">
                <i class="bi bi-calendar-x text-muted" style="font-size: 3.5rem;"></i>
                <h5 class="mt-3 fw-bold">Belum Ada Jadwal Kuliah</h5>
                <p class="text-secondary small mb-3">Tidak ditemukan jadwal perkuliahan untuk filter yang dipilih.</p>
                <div><a href="#schedules-create" class="btn btn-cm-primary btn-sm"><i class="bi bi-plus-circle me-1"></i> Tambah Jadwal Sekarang</a></div>
            </div>`;

        return `
        ${renderNavbar('schedules', user)}
        <div class="container container-content py-4">
            ${consumeFlashHtml()}
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <h1 class="h2 mb-1">Jadwal Perkuliahan 📚</h1>
                    <p class="text-secondary mb-0">Kelola mata kuliah, dosen, ruang kelas, dan jam perkuliahanmu.</p>
                </div>
                <div class="d-flex gap-2 no-print">
                    <button id="btnPrintReport" type="button" class="btn btn-cm-outline btn-sm"><i class="bi bi-printer me-1"></i> Cetak / PDF</button>
                    <a href="#schedules-create" class="btn btn-cm-primary btn-sm shadow-sm"><i class="bi bi-plus-lg me-1"></i> Tambah Jadwal</a>
                </div>
            </div>
            <div class="card-cm p-3 mb-4 no-print">
                <div class="row g-2 align-items-center">
                    <div class="col-lg-8">
                        <div class="d-flex flex-wrap gap-1">
                            ${daysList.map(d => `<a href="#schedules?day=${encodeURIComponent(d)}" class="btn btn-sm ${dayFilter === d ? 'btn-primary' : 'btn-outline-secondary border-0'} rounded-pill px-3">${d}</a>`).join('')}
                        </div>
                    </div>
                    <div class="col-lg-4">
                        <div class="input-group input-group-sm">
                            <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
                            <input type="text" id="clientSearchFilter" class="form-control border-start-0" placeholder="Cari matkul, dosen, ruang...">
                        </div>
                    </div>
                </div>
            </div>
            ${gridHtml}
        </div>
        ${renderBottomNav('schedules')}
        ${renderFooter()}`;
    }

    function renderScheduleForm(user, schedule = null) {
        const isEdit = Boolean(schedule);
        const defaultDate = schedule ? schedule.schedule_date : toLocalDateStr(new Date());
        const defaultDay = schedule ? schedule.day_of_week : dayFromDateStr(defaultDate);
        return `
        ${renderNavbar('schedules', user)}
        <div class="container container-content py-4">
            <div class="row justify-content-center">
                <div class="col-lg-8">
                    <div class="d-flex align-items-center justify-content-between mb-4">
                        <div>
                            <h1 class="h2 mb-1">${isEdit ? 'Ubah Jadwal Perkuliahan' : 'Tambah Jadwal Perkuliahan'}</h1>
                            <p class="text-secondary mb-0">${isEdit ? 'Perbarui informasi mata kuliah atau ruang kelas.' : 'Lengkapi data mata kuliah, dosen, jadwal, dan ruang kelas.'}</p>
                        </div>
                        <a href="#schedules" class="btn btn-cm-outline btn-sm"><i class="bi bi-arrow-left me-1"></i> Kembali</a>
                    </div>
                    <div class="card-cm p-4 p-md-5">
                        ${consumeFlashHtml()}
                        <form id="scheduleForm" data-mode="${isEdit ? 'edit' : 'create'}" data-id="${schedule ? schedule.id : ''}">
                            <div class="mb-3">
                                <label for="course_name" class="form-label fw-semibold">Nama Mata Kuliah <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="course_name" name="course_name" placeholder="Misal: Pemrograman Berbasis Web" value="${escapeHtml(schedule?.course_name || '')}" required autofocus>
                            </div>
                            <div class="mb-3">
                                <label for="lecturer" class="form-label fw-semibold">Nama Dosen Pengampu <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="lecturer" name="lecturer" placeholder="Misal: Dr. Ir. Budi Santoso, M.Kom." value="${escapeHtml(schedule?.lecturer || '')}" required>
                            </div>
                            <div class="row g-3 mb-3">
                                <div class="col-md-6">
                                    <label for="schedule_date" class="form-label fw-semibold">Tanggal Perkuliahan <span class="text-danger">*</span></label>
                                    <input type="date" class="form-control" id="schedule_date" name="schedule_date" value="${escapeHtml(defaultDate)}" required>
                                </div>
                                <div class="col-md-6">
                                    <label for="day_of_week" class="form-label fw-semibold">Hari Perkuliahan <span class="text-danger">*</span></label>
                                    <select class="form-select" id="day_of_week" name="day_of_week" required>
                                        ${DAYS_ORDER.map(d => `<option value="${d}" ${defaultDay === d ? 'selected' : ''}>${d}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="row g-3 mb-3">
                                <div class="col-md-4">
                                    <label for="start_time" class="form-label fw-semibold">Waktu Mulai <span class="text-danger">*</span></label>
                                    <input type="time" class="form-control" id="start_time" name="start_time" value="${escapeHtml((schedule?.start_time || '08:00').slice(0, 5))}" required>
                                </div>
                                <div class="col-md-4">
                                    <label for="end_time" class="form-label fw-semibold">Waktu Selesai <span class="text-danger">*</span></label>
                                    <input type="time" class="form-control" id="end_time" name="end_time" value="${escapeHtml((schedule?.end_time || '10:30').slice(0, 5))}" required>
                                    <div class="form-text small">Waktu selesai harus lebih besar dari waktu mulai.</div>
                                </div>
                                <div class="col-md-4">
                                    <label for="room" class="form-label fw-semibold">Ruang Kuliah / Lab <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control" id="room" name="room" placeholder="Misal: Lab Komputer 3" value="${escapeHtml(schedule?.room || '')}" required>
                                </div>
                            </div>
                            <div class="mb-4">
                                <label for="description" class="form-label fw-semibold">Catatan / Silabus / Deskripsi</label>
                                <textarea class="form-control" id="description" name="description" rows="3" placeholder="Informasi tambahan mengenai materi atau silabus...">${escapeHtml(schedule?.description || '')}</textarea>
                            </div>
                            <div class="d-flex justify-content-end gap-2">
                                <a href="#schedules" class="btn btn-cm-outline">Batal</a>
                                <button type="submit" class="btn btn-cm-primary px-4 shadow-sm"><i class="bi bi-save me-1"></i> ${isEdit ? 'Simpan Perubahan' : 'Simpan Jadwal'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
        ${renderBottomNav('schedules')}
        ${renderFooter()}`;
    }

    function renderScheduleDetail(user, id) {
        const db = getDB();
        const sched = db.schedules.find(s => s.id === id && s.user_id === user.id);
        if (!sched) {
            setFlash('danger', 'Jadwal tidak ditemukan atau bukan milik akun Anda.');
            navigate('schedules');
            return '';
        }
        const relatedTasks = db.tasks.filter(t => t.user_id === user.id && t.course_name === sched.course_name);
        const relatedHtml = relatedTasks.length ? `
            <div class="d-flex flex-column gap-2">
                ${relatedTasks.map(t => {
                    const stClass = t.status === 'Selesai' ? 'selesai' : (t.status === 'Sedang dikerjakan' ? 'sedang' : 'belum');
                    return `
                    <div class="p-3 rounded-3 border bg-light">
                        <div class="d-flex justify-content-between align-items-start mb-1">
                            <h6 class="fw-semibold mb-0 text-dark">${escapeHtml(t.title)}</h6>
                            <span class="badge-status-${stClass} small">${escapeHtml(t.status)}</span>
                        </div>
                        <small class="text-muted d-block mb-2"><i class="bi bi-alarm me-1"></i> ${escapeHtml(formatShortDeadline(t.deadline))} WIB</small>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="badge-priority-${escapeHtml(t.priority.toLowerCase())} small">Prioritas ${escapeHtml(t.priority)}</span>
                            <a href="#tasks-edit?id=${t.id}" class="text-primary small text-decoration-none">Edit &rarr;</a>
                        </div>
                    </div>`;
                }).join('')}
            </div>` : `
            <div class="text-center py-4">
                <i class="bi bi-clipboard-check text-muted fs-1"></i>
                <p class="small text-secondary mt-2 mb-0">Belum ada tugas untuk mata kuliah ini.</p>
            </div>`;

        return `
        ${renderNavbar('schedules', user)}
        <div class="container container-content py-4">
            ${consumeFlashHtml()}
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <div class="d-flex align-items-center gap-2 mb-1">
                        <span class="course-tag">${escapeHtml(sched.day_of_week)}</span>
                        <span class="badge bg-light text-dark border"><i class="bi bi-calendar-event me-1"></i> ${escapeHtml(formatIndonesianDate(sched.schedule_date))}</span>
                    </div>
                    <h1 class="h2 mb-0 fw-bold">${escapeHtml(sched.course_name)}</h1>
                </div>
                <div class="d-flex gap-2 no-print">
                    <a href="#schedules-edit?id=${sched.id}" class="btn btn-cm-outline btn-sm"><i class="bi bi-pencil me-1"></i> Edit Jadwal</a>
                    <a href="#tasks-create?course_name=${encodeURIComponent(sched.course_name)}" class="btn btn-cm-primary btn-sm shadow-sm"><i class="bi bi-plus-circle me-1"></i> + Buat Tugas</a>
                    <a href="#schedules" class="btn btn-light btn-sm border"><i class="bi bi-arrow-left"></i></a>
                </div>
            </div>
            <div class="row g-4">
                <div class="col-lg-7">
                    <div class="card-cm p-4 mb-4">
                        <h5 class="fw-bold mb-3 pb-2 border-bottom text-primary"><i class="bi bi-info-circle me-2"></i> Informasi Perkuliahan</h5>
                        <div class="row g-3 mb-4">
                            <div class="col-sm-6"><small class="text-secondary d-block">Dosen Pengampu</small><strong class="fs-6 text-dark"><i class="bi bi-person-badge text-primary me-1"></i> ${escapeHtml(sched.lecturer)}</strong></div>
                            <div class="col-sm-6"><small class="text-secondary d-block">Ruang Kuliah / Lab</small><strong class="fs-6 text-dark"><i class="bi bi-geo-alt-fill text-danger me-1"></i> ${escapeHtml(sched.room)}</strong></div>
                            <div class="col-sm-6"><small class="text-secondary d-block">Waktu Perkuliahan</small><strong class="fs-6 text-dark"><i class="bi bi-clock-fill text-warning me-1"></i> ${escapeHtml(sched.start_time.slice(0, 5))} - ${escapeHtml(sched.end_time.slice(0, 5))} WIB</strong></div>
                            <div class="col-sm-6"><small class="text-secondary d-block">Hari Kuliah</small><strong class="fs-6 text-dark"><i class="bi bi-calendar3 text-success me-1"></i> ${escapeHtml(sched.day_of_week)}</strong></div>
                        </div>
                        <div class="pt-3 border-top">
                            <h6 class="fw-semibold text-secondary mb-2">Catatan / Silabus Perkuliahan:</h6>
                            ${sched.description ? `<div class="p-3 rounded-3 bg-light border text-dark" style="white-space: pre-line;">${escapeHtml(sched.description)}</div>` : `<p class="text-muted small fst-italic mb-0">Belum ada catatan tambahan untuk mata kuliah ini.</p>`}
                        </div>
                    </div>
                </div>
                <div class="col-lg-5">
                    <div class="card-cm h-100">
                        <div class="card-header-cm">
                            <div class="d-flex align-items-center gap-2"><i class="bi bi-check2-square text-primary fs-5"></i><span>Tugas Terkait (${relatedTasks.length})</span></div>
                            <a href="#tasks-create?course_name=${encodeURIComponent(sched.course_name)}" class="btn btn-sm btn-outline-primary py-0 px-2 rounded small">+ Tambah</a>
                        </div>
                        <div class="p-3">${relatedHtml}</div>
                    </div>
                </div>
            </div>
        </div>
        ${renderBottomNav('schedules')}
        ${renderFooter()}`;
    }

    function renderTasks(user, params) {
        const db = getDB();
        const curStatus = params.get('status') || 'Semua';
        const curPriority = params.get('priority') || 'Semua';
        const curSort = params.get('sort') || 'deadline_asc';
        const statusList = ['Semua', 'Belum dikerjakan', 'Sedang dikerjakan', 'Selesai'];

        const priorityWeight = { Tinggi: 1, Sedang: 2, Rendah: 3 };
        const tasks = db.tasks
            .filter(t => t.user_id === user.id)
            .filter(t => curStatus === 'Semua' || t.status === curStatus)
            .filter(t => curPriority === 'Semua' || t.priority === curPriority)
            .sort((a, b) => {
                if (curSort === 'deadline_desc') return new Date(b.deadline) - new Date(a.deadline);
                if (curSort === 'priority') {
                    const diff = (priorityWeight[a.priority] || 9) - (priorityWeight[b.priority] || 9);
                    return diff !== 0 ? diff : new Date(a.deadline) - new Date(b.deadline);
                }
                if (curSort === 'created') return new Date(b.created_at) - new Date(a.created_at);
                return new Date(a.deadline) - new Date(b.deadline);
            });

        const gridHtml = tasks.length ? `
            <div class="row g-3">
                ${tasks.map(t => {
                    const dl = new Date(t.deadline).getTime();
                    const isOverdue = dl < Date.now() && t.status !== 'Selesai';
                    const diffHours = (dl - Date.now()) / 3600000;
                    const dlClass = isOverdue ? 'text-danger fw-bold' : (diffHours <= 48 && t.status !== 'Selesai' ? 'text-warning fw-semibold' : 'text-muted');
                    const stClass = t.status === 'Selesai' ? 'selesai' : (t.status === 'Sedang dikerjakan' ? 'sedang' : 'belum');
                    return `
                    <div class="col-md-6 col-lg-4 searchable-item">
                        <div class="card-cm p-3 h-100 d-flex flex-column justify-content-between ${isOverdue ? 'border-danger' : ''}">
                            <div>
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <span class="course-tag">${escapeHtml(t.course_name)}</span>
                                    <span class="badge-priority-${escapeHtml(t.priority.toLowerCase())} small">${escapeHtml(t.priority)}</span>
                                </div>
                                <h5 class="fw-bold mb-2 text-dark">${escapeHtml(t.title)}</h5>
                                ${t.description ? `<p class="small text-secondary mb-3" style="white-space: pre-line;">${escapeHtml(t.description)}</p>` : ''}
                                <div class="mb-3">
                                    <small class="${dlClass}">
                                        <i class="bi ${isOverdue ? 'bi-exclamation-octagon-fill' : 'bi-alarm-fill'} me-1"></i>
                                        ${isOverdue ? 'Terlambat: ' : 'Deadline: '} ${escapeHtml(formatIndonesianDate(t.deadline, true))}
                                    </small>
                                </div>
                            </div>
                            <div class="d-flex justify-content-between align-items-center pt-2 border-top">
                                <div class="dropdown no-print">
                                    <button class="btn btn-sm badge-status-${stClass} dropdown-toggle border-0" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                        ${escapeHtml(t.status)}
                                    </button>
                                    <ul class="dropdown-menu shadow-sm">
                                        <li><button type="button" class="dropdown-item small btn-set-task-status" data-id="${t.id}" data-status="Belum dikerjakan">Belum dikerjakan</button></li>
                                        <li><button type="button" class="dropdown-item small btn-set-task-status" data-id="${t.id}" data-status="Sedang dikerjakan">Sedang dikerjakan</button></li>
                                        <li><button type="button" class="dropdown-item small text-success btn-set-task-status" data-id="${t.id}" data-status="Selesai">Selesai</button></li>
                                    </ul>
                                </div>
                                <div class="d-flex gap-1 no-print">
                                    <a href="#tasks-edit?id=${t.id}" class="btn btn-sm btn-light border py-1 px-2 text-secondary" title="Edit"><i class="bi bi-pencil"></i></a>
                                    <button type="button" class="btn btn-sm btn-light border py-1 px-2 text-danger btn-delete-task" data-id="${t.id}" title="Hapus"><i class="bi bi-trash"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>`;
                }).join('')}
            </div>` : `
            <div class="card-cm p-5 text-center">
                <i class="bi bi-clipboard-check text-muted" style="font-size: 3.5rem;"></i>
                <h5 class="mt-3 fw-bold">Belum Ada Tugas</h5>
                <p class="text-secondary small mb-3">Tidak ditemukan tugas sesuai kriteria filter yang Anda pilih.</p>
                <div><a href="#tasks-create" class="btn btn-cm-primary btn-sm"><i class="bi bi-plus-circle me-1"></i> Catat Tugas Sekarang</a></div>
            </div>`;

        return `
        ${renderNavbar('tasks', user)}
        <div class="container container-content py-4">
            ${consumeFlashHtml()}
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <div>
                    <h1 class="h2 mb-1">Tugas & Tenggat Waktu 📝</h1>
                    <p class="text-secondary mb-0">Pantau progres pekerjaan akademikmu dan hindari tugas terlewat.</p>
                </div>
                <div class="d-flex gap-2 no-print">
                    <button id="btnPrintReport" type="button" class="btn btn-cm-outline btn-sm"><i class="bi bi-printer me-1"></i> Cetak / PDF</button>
                    <a href="#tasks-create" class="btn btn-cm-primary btn-sm shadow-sm"><i class="bi bi-plus-lg me-1"></i> Tambah Tugas</a>
                </div>
            </div>
            <div class="card-cm p-3 mb-4 no-print">
                <div class="row g-2 align-items-center">
                    <div class="col-12 mb-2">
                        <small class="text-secondary fw-semibold d-block mb-1">Status Pengerjaan:</small>
                        <div class="d-flex flex-wrap gap-1">
                            ${statusList.map(st => `<a href="#tasks?status=${encodeURIComponent(st)}&priority=${encodeURIComponent(curPriority)}&sort=${encodeURIComponent(curSort)}" class="btn btn-sm ${curStatus === st ? 'btn-primary' : 'btn-outline-secondary border-0'} rounded-pill px-3">${st}</a>`).join('')}
                        </div>
                    </div>
                    <div class="col-md-3">
                        <select id="taskPriorityFilter" class="form-select form-select-sm" data-status="${escapeHtml(curStatus)}" data-sort="${escapeHtml(curSort)}">
                            <option value="Semua" ${curPriority === 'Semua' ? 'selected' : ''}>Semua Prioritas</option>
                            <option value="Tinggi" ${curPriority === 'Tinggi' ? 'selected' : ''}>Prioritas Tinggi</option>
                            <option value="Sedang" ${curPriority === 'Sedang' ? 'selected' : ''}>Prioritas Sedang</option>
                            <option value="Rendah" ${curPriority === 'Rendah' ? 'selected' : ''}>Prioritas Rendah</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <select id="taskSortFilter" class="form-select form-select-sm" data-status="${escapeHtml(curStatus)}" data-priority="${escapeHtml(curPriority)}">
                            <option value="deadline_asc" ${curSort === 'deadline_asc' ? 'selected' : ''}>Tenggat Terdekat</option>
                            <option value="deadline_desc" ${curSort === 'deadline_desc' ? 'selected' : ''}>Tenggat Terjauh</option>
                            <option value="priority" ${curSort === 'priority' ? 'selected' : ''}>Prioritas Tertinggi</option>
                            <option value="created" ${curSort === 'created' ? 'selected' : ''}>Terbaru Dibuat</option>
                        </select>
                    </div>
                    <div class="col-md-6">
                        <div class="input-group input-group-sm">
                            <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
                            <input type="text" id="clientSearchFilter" class="form-control border-start-0" placeholder="Cari judul tugas, mata kuliah...">
                        </div>
                    </div>
                </div>
            </div>
            ${gridHtml}
        </div>
        ${renderBottomNav('tasks')}
        ${renderFooter()}`;
    }

    function renderTaskForm(user, task = null, prefilledCourse = '') {
        const isEdit = Boolean(task);
        const db = getDB();
        const courses = db.schedules.filter(s => s.user_id === user.id);
        const defDate = addDays(new Date(), 1);
        defDate.setHours(23, 59, 0, 0);
        const deadlineVal = task ? task.deadline.slice(0, 16) : toLocalDateTimeInput(defDate);
        const courseVal = task ? task.course_name : prefilledCourse;
        const prioVal = task ? task.priority : 'Sedang';
        const statVal = task ? task.status : 'Belum dikerjakan';

        return `
        ${renderNavbar('tasks', user)}
        <div class="container container-content py-4">
            <div class="row justify-content-center">
                <div class="col-lg-8">
                    <div class="d-flex align-items-center justify-content-between mb-4">
                        <div>
                            <h1 class="h2 mb-1">${isEdit ? 'Ubah Data Tugas' : 'Tambah Tugas Akademik'}</h1>
                            <p class="text-secondary mb-0">${isEdit ? 'Perbarui rincian, status, atau tenggat waktu tugas.' : 'Catat tugas, tenggat waktu, dan tingkat prioritas pengerjaan.'}</p>
                        </div>
                        <a href="#tasks" class="btn btn-cm-outline btn-sm"><i class="bi bi-arrow-left me-1"></i> Kembali</a>
                    </div>
                    <div class="card-cm p-4 p-md-5">
                        ${consumeFlashHtml()}
                        <form id="taskForm" data-mode="${isEdit ? 'edit' : 'create'}" data-id="${task ? task.id : ''}">
                            <div class="mb-3">
                                <label for="course_name" class="form-label fw-semibold">Mata Kuliah <span class="text-danger">*</span></label>
                                <input list="courses_list" class="form-control" id="course_name" name="course_name" placeholder="Pilih atau ketik nama mata kuliah..." value="${escapeHtml(courseVal)}" required autofocus>
                                <datalist id="courses_list">
                                    ${courses.map(c => `<option value="${escapeHtml(c.course_name)}">${escapeHtml(c.lecturer)}</option>`).join('')}
                                </datalist>
                                <div class="form-text small">Anda dapat memilih dari jadwal yang sudah ada atau mengetikkan mata kuliah baru.</div>
                            </div>
                            <div class="mb-3">
                                <label for="title" class="form-label fw-semibold">Judul / Nama Tugas <span class="text-danger">*</span></label>
                                <input type="text" class="form-control" id="title" name="title" placeholder="Misal: Makalah Bab 3 atau Laporan Praktikum" value="${escapeHtml(task?.title || '')}" required>
                            </div>
                            <div class="row g-3 mb-3">
                                <div class="col-md-6">
                                    <label for="deadline" class="form-label fw-semibold">Tenggat Waktu (Deadline) <span class="text-danger">*</span></label>
                                    <input type="datetime-local" class="form-control" id="deadline" name="deadline" value="${escapeHtml(deadlineVal)}" required>
                                </div>
                                <div class="col-md-3">
                                    <label for="priority" class="form-label fw-semibold">Prioritas <span class="text-danger">*</span></label>
                                    <select class="form-select" id="priority" name="priority" required>
                                        <option value="Tinggi" ${prioVal === 'Tinggi' ? 'selected' : ''}>Tinggi 🔴</option>
                                        <option value="Sedang" ${prioVal === 'Sedang' ? 'selected' : ''}>Sedang 🟡</option>
                                        <option value="Rendah" ${prioVal === 'Rendah' ? 'selected' : ''}>Rendah 🟢</option>
                                    </select>
                                </div>
                                <div class="col-md-3">
                                    <label for="status" class="form-label fw-semibold">Status</label>
                                    <select class="form-select" id="status" name="status">
                                        <option value="Belum dikerjakan" ${statVal === 'Belum dikerjakan' ? 'selected' : ''}>Belum dikerjakan</option>
                                        <option value="Sedang dikerjakan" ${statVal === 'Sedang dikerjakan' ? 'selected' : ''}>Sedang dikerjakan</option>
                                        <option value="Selesai" ${statVal === 'Selesai' ? 'selected' : ''}>Selesai</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-4">
                                <label for="description" class="form-label fw-semibold">Deskripsi / Petunjuk Pengerjaan</label>
                                <textarea class="form-control" id="description" name="description" rows="3" placeholder="Format pengumpulan, batas halaman, link referensi...">${escapeHtml(task?.description || '')}</textarea>
                            </div>
                            <div class="d-flex justify-content-end gap-2">
                                <a href="#tasks" class="btn btn-cm-outline">Batal</a>
                                <button type="submit" class="btn btn-cm-primary px-4 shadow-sm"><i class="bi bi-save me-1"></i> ${isEdit ? 'Simpan Perubahan' : 'Simpan Tugas'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
        ${renderBottomNav('tasks')}
        ${renderFooter()}`;
    }

    function renderProfile(user) {
        const db = getDB();
        const totalSchedules = db.schedules.filter(s => s.user_id === user.id).length;
        const stats = computeTaskStats(db.tasks.filter(t => t.user_id === user.id));
        const semesters = Array.from({ length: 14 }, (_, i) =>
            `<option value="${i + 1}" ${Number(user.semester) === i + 1 ? 'selected' : ''}>Semester ${i + 1}</option>`
        ).join('');

        return `
        ${renderNavbar('profile', user)}
        <div class="container container-content py-4">
            ${consumeFlashHtml()}
            <div class="d-flex align-items-center justify-content-between mb-4">
                <div>
                    <h1 class="h2 mb-1">Profil Akademik 🎓</h1>
                    <p class="text-secondary mb-0">Kelola identitas mahasiswa dan pengaturan keamanan akun.</p>
                </div>
                <a href="#dashboard" class="btn btn-cm-outline btn-sm"><i class="bi bi-arrow-left me-1"></i> Dashboard</a>
            </div>
            <div class="row g-4">
                <div class="col-lg-4">
                    <div class="card-cm p-4 text-center mb-4">
                        <div class="mx-auto mb-3" style="width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-blue), var(--dark-blue)); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: 700; box-shadow: 0 4px 12px rgba(37,99,235,0.3);">
                            ${escapeHtml((user.name || 'M').charAt(0).toUpperCase())}
                        </div>
                        <h4 class="fw-bold mb-1">${escapeHtml(user.name)}</h4>
                        <p class="text-muted small mb-2">${escapeHtml(user.email)}</p>
                        <div class="d-flex justify-content-center gap-1 mb-3">
                            <span class="badge bg-light text-primary border px-2 py-1">NIM: ${escapeHtml(user.nim || 'Belum diisi')}</span>
                            <span class="badge bg-light text-dark border px-2 py-1">Sem. ${escapeHtml(user.semester || 1)}</span>
                        </div>
                        <p class="small text-secondary mb-3"><i class="bi bi-mortarboard me-1 text-primary"></i> ${escapeHtml(user.study_program || 'Program Studi Belum Diisi')}</p>
                        <div class="pt-3 border-top text-start">
                            <div class="d-flex justify-content-between mb-2 small"><span class="text-muted">Total Jadwal Kuliah:</span><strong class="text-dark">${totalSchedules} Matkul</strong></div>
                            <div class="d-flex justify-content-between mb-2 small"><span class="text-muted">Tugas Selesai:</span><strong class="text-success">${stats.completed} Tugas</strong></div>
                            <div class="d-flex justify-content-between small"><span class="text-muted">Tugas Aktif:</span><strong class="text-warning">${stats.pending + stats.in_progress} Tugas</strong></div>
                        </div>
                        <div class="mt-4 pt-2">
                            <button type="button" class="btn btn-outline-danger btn-sm w-100 rounded-pill btn-logout"><i class="bi bi-box-arrow-right me-1"></i> Keluar dari Sesi</button>
                        </div>
                    </div>
                </div>
                <div class="col-lg-8">
                    <div class="card-cm p-4 p-md-4 mb-4">
                        <h5 class="fw-bold mb-3 pb-2 border-bottom text-dark"><i class="bi bi-person-gear text-primary me-2"></i> Perbarui Data Diri</h5>
                        <form id="profileForm">
                            <div class="row g-3 mb-3">
                                <div class="col-md-6">
                                    <label for="name" class="form-label fw-semibold">Nama Lengkap <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control" id="name" name="name" value="${escapeHtml(user.name)}" required>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label fw-semibold">Alamat Email</label>
                                    <input type="email" class="form-control bg-light" value="${escapeHtml(user.email)}" readonly disabled>
                                    <div class="form-text small">Email digunakan sebagai identifikasi akun unik.</div>
                                </div>
                            </div>
                            <div class="row g-3 mb-4">
                                <div class="col-md-4">
                                    <label for="nim" class="form-label fw-semibold">NIM</label>
                                    <input type="text" class="form-control" id="nim" name="nim" value="${escapeHtml(user.nim || '')}" placeholder="Misal: 2201010199">
                                </div>
                                <div class="col-md-5">
                                    <label for="study_program" class="form-label fw-semibold">Program Studi</label>
                                    <input type="text" class="form-control" id="study_program" name="study_program" value="${escapeHtml(user.study_program || '')}" placeholder="Misal: Teknik Informatika">
                                </div>
                                <div class="col-md-3">
                                    <label for="semester" class="form-label fw-semibold">Semester</label>
                                    <select class="form-select" id="semester" name="semester">${semesters}</select>
                                </div>
                            </div>
                            <div class="d-flex justify-content-end"><button type="submit" class="btn btn-cm-primary btn-sm px-4 shadow-sm"><i class="bi bi-check2 me-1"></i> Simpan Profil</button></div>
                        </form>
                    </div>
                    <div class="card-cm p-4 p-md-4">
                        <h5 class="fw-bold mb-3 pb-2 border-bottom text-dark"><i class="bi bi-shield-lock text-primary me-2"></i> Ganti Kata Sandi</h5>
                        <form id="passwordForm">
                            <div class="mb-3">
                                <label for="current_password" class="form-label fw-semibold">Kata Sandi Saat Ini <span class="text-danger">*</span></label>
                                <div class="input-group">
                                    <input type="password" class="form-control border-end-0" id="current_password" name="current_password" required placeholder="Masukkan kata sandi lama">
                                    <button class="btn btn-outline-secondary border-start-0 toggle-password" type="button" data-target="current_password"><i class="bi bi-eye"></i></button>
                                </div>
                            </div>
                            <div class="row g-3 mb-4">
                                <div class="col-md-6">
                                    <label for="new_password" class="form-label fw-semibold">Kata Sandi Baru <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <input type="password" class="form-control border-end-0" id="new_password" name="new_password" required minlength="6" placeholder="Min. 6 karakter">
                                        <button class="btn btn-outline-secondary border-start-0 toggle-password" type="button" data-target="new_password"><i class="bi bi-eye"></i></button>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <label for="confirm_password" class="form-label fw-semibold">Ulangi Kata Sandi Baru <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <input type="password" class="form-control border-end-0" id="confirm_password" name="confirm_password" required minlength="6" placeholder="Ulangi kata sandi baru">
                                        <button class="btn btn-outline-secondary border-start-0 toggle-password" type="button" data-target="confirm_password"><i class="bi bi-eye"></i></button>
                                    </div>
                                </div>
                            </div>
                            <div class="d-flex justify-content-end"><button type="submit" class="btn btn-outline-primary btn-sm px-4"><i class="bi bi-key me-1"></i> Perbarui Kata Sandi</button></div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
        ${renderBottomNav('profile')}
        ${renderFooter()}`;
    }

    function bindEvents(user) {
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', function () {
                const input = document.getElementById(this.dataset.target);
                if (!input) return;
                if (input.type === 'password') {
                    input.type = 'text';
                    this.innerHTML = '<i class="bi bi-eye-slash"></i>';
                } else {
                    input.type = 'password';
                    this.innerHTML = '<i class="bi bi-eye"></i>';
                }
            });
        });

        const btnFillDemo = document.getElementById('btnFillDemo');
        if (btnFillDemo) {
            btnFillDemo.addEventListener('click', () => {
                document.getElementById('email').value = 'mahasiswa@campusmate.id';
                document.getElementById('password').value = 'password123';
            });
        }

        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = document.getElementById('email').value.trim().toLowerCase();
                const password = document.getElementById('password').value;
                const db = getDB();
                const found = db.users.find(u => u.email.toLowerCase() === email);
                const passHash = await hashPassword(password);
                if (!found || found.passwordHash !== passHash) {
                    setFlash('danger', 'Email atau kata sandi salah. Silakan coba lagi.');
                    render();
                    return;
                }
                setCurrentUser(found.id);
                setFlash('success', `Selamat datang kembali, ${escapeHtml(found.name)}!`);
                navigate('dashboard');
            });
        }

        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = document.getElementById('name').value.trim();
                const email = document.getElementById('email').value.trim();
                const nim = document.getElementById('nim').value.trim();
                const semester = parseInt(document.getElementById('semester').value, 10) || 1;
                const studyProgram = document.getElementById('study_program').value.trim();
                const password = document.getElementById('password').value;
                const confirmPass = document.getElementById('confirm_password').value;

                const db = getDB();
                const errors = [];
                if (!name) errors.push('Nama lengkap wajib diisi.');
                if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Format alamat email tidak valid.');
                else if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
                    errors.push('Alamat email sudah terdaftar. Silakan gunakan email lain.');
                }
                if (password.length < 6) errors.push('Kata sandi minimal 6 karakter.');
                if (password !== confirmPass) errors.push('Konfirmasi kata sandi tidak cocok.');

                if (errors.length) {
                    setFlash('danger', errors.join('<br>'));
                    render();
                    return;
                }

                const newId = db.users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
                const newUser = {
                    id: newId,
                    name,
                    email,
                    passwordHash: await hashPassword(password),
                    nim,
                    study_program: studyProgram,
                    semester,
                    created_at: new Date().toISOString()
                };
                db.users.push(newUser);
                saveDB(db);
                setCurrentUser(newId);
                setFlash('success', 'Akun berhasil dibuat! Selamat datang di CampusMate.');
                navigate('dashboard');
            });
        }

        document.querySelectorAll('.btn-logout').forEach(btn => {
            btn.addEventListener('click', () => {
                if (confirm('Apakah Anda yakin ingin keluar?')) {
                    setCurrentUser(null);
                    setFlash('info', 'Anda telah berhasil keluar dari akun.');
                    navigate('login');
                }
            });
        });

        const btnPrint = document.getElementById('btnPrintReport');
        if (btnPrint) {
            btnPrint.addEventListener('click', () => window.print());
        }

        const btnEnableNotif = document.getElementById('btnEnableBrowserNotif');
        if (btnEnableNotif && 'Notification' in window) {
            btnEnableNotif.addEventListener('click', async () => {
                const perm = await Notification.requestPermission();
                if (perm === 'granted') {
                    await showNativeNotification('CampusMate Notifikasi Aktif!', {
                        body: 'Pengingat jadwal kuliah dan tenggat waktu tugas akan muncul di perangkat ini.',
                        tag: 'cm-welcome'
                    });
                    setFlash('success', 'Notifikasi perangkat berhasil diaktifkan!');
                } else {
                    setFlash('warning', 'Izin notifikasi belum diberikan. Pastikan tidak diblokir di pengaturan browser/HP.');
                }
                render();
            });
        }

        const btnTestNotif = document.getElementById('btnTestBrowserNotif');
        if (btnTestNotif && 'Notification' in window && Notification.permission === 'granted') {
            btnTestNotif.addEventListener('click', async () => {
                const { reminders } = getReminders(user);
                const msg = reminders.length
                    ? `${reminders[0].title}: ${reminders[0].message}`
                    : 'Tidak ada tenggat mendesak. Notifikasi CampusMate berjalan normal!';
                const ok = await showNativeNotification('Tes Notifikasi CampusMate', {
                    body: msg,
                    tag: 'cm-test-' + Date.now()
                });
                if (!ok) {
                    setFlash('warning', 'Browser mengizinkan, tetapi sistem menolak menampilkan pop-up. Cek Do Not Disturb / izin notifikasi Chrome di Windows/HP.');
                    render();
                }
            });
        }

        if (user) {
            const { reminders } = getReminders(user);
            dispatchBrowserNotifications(user, reminders);
        }

        const searchInput = document.getElementById('clientSearchFilter');
        if (searchInput) {
            searchInput.addEventListener('input', function () {
                const q = this.value.toLowerCase();
                document.querySelectorAll('.searchable-item').forEach(el => {
                    el.style.display = el.textContent.toLowerCase().includes(q) ? '' : 'none';
                });
            });
        }

        const dateInput = document.getElementById('schedule_date');
        const daySelect = document.getElementById('day_of_week');
        if (dateInput && daySelect) {
            dateInput.addEventListener('change', function () {
                if (this.value) daySelect.value = dayFromDateStr(this.value);
            });
        }

        const scheduleForm = document.getElementById('scheduleForm');
        if (scheduleForm) {
            scheduleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const courseName = document.getElementById('course_name').value.trim();
                const lecturer = document.getElementById('lecturer').value.trim();
                const scheduleDate = document.getElementById('schedule_date').value;
                const dayOfWeek = document.getElementById('day_of_week').value;
                const startTime = document.getElementById('start_time').value;
                const endTime = document.getElementById('end_time').value;
                const room = document.getElementById('room').value.trim();
                const description = document.getElementById('description').value.trim();

                if (!courseName || !lecturer || !room || !startTime || !endTime) {
                    setFlash('danger', 'Semua kolom bertanda bintang (*) wajib diisi.');
                    render();
                    return;
                }
                if (endTime <= startTime) {
                    setFlash('danger', 'Waktu selesai harus lebih besar daripada waktu mulai.');
                    render();
                    return;
                }

                const db = getDB();
                const mode = scheduleForm.dataset.mode;
                if (mode === 'edit') {
                    const id = Number(scheduleForm.dataset.id);
                    const idx = db.schedules.findIndex(s => s.id === id && s.user_id === user.id);
                    if (idx !== -1) {
                        db.schedules[idx] = {
                            ...db.schedules[idx],
                            course_name: courseName,
                            lecturer,
                            schedule_date: scheduleDate,
                            day_of_week: dayOfWeek,
                            start_time: startTime,
                            end_time: endTime,
                            room,
                            description
                        };
                        saveDB(db);
                        setFlash('success', 'Jadwal perkuliahan berhasil diperbarui!');
                        navigate('schedules-detail', { id });
                        return;
                    }
                } else {
                    const newId = db.schedules.reduce((m, s) => Math.max(m, s.id), 0) + 1;
                    db.schedules.push({
                        id: newId,
                        user_id: user.id,
                        course_name: courseName,
                        lecturer,
                        schedule_date: scheduleDate,
                        day_of_week: dayOfWeek,
                        start_time: startTime,
                        end_time: endTime,
                        room,
                        description
                    });
                    saveDB(db);
                    setFlash('success', 'Jadwal perkuliahan berhasil ditambahkan!');
                    navigate('schedules');
                }
            });
        }

        document.querySelectorAll('.btn-delete-schedule').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!confirm('Hapus jadwal kuliah ini?')) return;
                const id = Number(btn.dataset.id);
                const db = getDB();
                db.schedules = db.schedules.filter(s => !(s.id === id && s.user_id === user.id));
                saveDB(db);
                setFlash('success', 'Jadwal perkuliahan berhasil dihapus.');
                render();
            });
        });

        const taskForm = document.getElementById('taskForm');
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const courseName = document.getElementById('course_name').value.trim();
                const title = document.getElementById('title').value.trim();
                const deadline = document.getElementById('deadline').value;
                const priority = document.getElementById('priority').value;
                const status = document.getElementById('status').value;
                const description = document.getElementById('description').value.trim();

                if (!courseName || !title || !deadline) {
                    setFlash('danger', 'Mata kuliah, judul tugas, dan deadline wajib diisi.');
                    render();
                    return;
                }

                const db = getDB();
                if (taskForm.dataset.mode === 'edit') {
                    const id = Number(taskForm.dataset.id);
                    const idx = db.tasks.findIndex(t => t.id === id && t.user_id === user.id);
                    if (idx !== -1) {
                        db.tasks[idx] = {
                            ...db.tasks[idx],
                            course_name: courseName,
                            title,
                            deadline,
                            priority,
                            status,
                            description
                        };
                        saveDB(db);
                        setFlash('success', 'Tugas berhasil diperbarui!');
                    }
                } else {
                    const newId = db.tasks.reduce((m, t) => Math.max(m, t.id), 0) + 1;
                    db.tasks.push({
                        id: newId,
                        user_id: user.id,
                        course_name: courseName,
                        title,
                        deadline,
                        priority,
                        status,
                        description,
                        created_at: new Date().toISOString()
                    });
                    saveDB(db);
                    setFlash('success', 'Tugas berhasil ditambahkan ke daftar!');
                }
                navigate('tasks');
            });
        }

        document.querySelectorAll('.btn-quick-done').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const db = getDB();
                const t = db.tasks.find(x => x.id === id && x.user_id === user.id);
                if (t) {
                    t.status = 'Selesai';
                    saveDB(db);
                    setFlash('success', `Status tugas "${escapeHtml(t.title)}" diubah menjadi Selesai.`);
                    render();
                }
            });
        });

        document.querySelectorAll('.btn-set-task-status').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const status = btn.dataset.status;
                const db = getDB();
                const t = db.tasks.find(x => x.id === id && x.user_id === user.id);
                if (t) {
                    t.status = status;
                    saveDB(db);
                    setFlash('success', `Status tugas "${escapeHtml(t.title)}" diubah menjadi ${escapeHtml(status)}.`);
                    render();
                }
            });
        });

        document.querySelectorAll('.btn-delete-task').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!confirm('Hapus tugas ini?')) return;
                const id = Number(btn.dataset.id);
                const db = getDB();
                db.tasks = db.tasks.filter(t => !(t.id === id && t.user_id === user.id));
                saveDB(db);
                setFlash('success', 'Tugas berhasil dihapus dari daftar.');
                render();
            });
        });

        const prioFilter = document.getElementById('taskPriorityFilter');
        if (prioFilter) {
            prioFilter.addEventListener('change', function () {
                navigate('tasks', { status: this.dataset.status, priority: this.value, sort: this.dataset.sort });
            });
        }

        const sortFilter = document.getElementById('taskSortFilter');
        if (sortFilter) {
            sortFilter.addEventListener('change', function () {
                navigate('tasks', { status: this.dataset.status, priority: this.dataset.priority, sort: this.value });
            });
        }

        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('name').value.trim();
                const nim = document.getElementById('nim').value.trim();
                const studyProgram = document.getElementById('study_program').value.trim();
                const semester = parseInt(document.getElementById('semester').value, 10) || 1;
                if (!name) {
                    setFlash('danger', 'Nama lengkap tidak boleh kosong.');
                    render();
                    return;
                }
                const db = getDB();
                const idx = db.users.findIndex(u => u.id === user.id);
                if (idx !== -1) {
                    db.users[idx] = { ...db.users[idx], name, nim, study_program: studyProgram, semester };
                    saveDB(db);
                    setFlash('success', 'Profil akademik berhasil diperbarui!');
                    render();
                }
            });
        }

        const passwordForm = document.getElementById('passwordForm');
        if (passwordForm) {
            passwordForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const currentPass = document.getElementById('current_password').value;
                const newPass = document.getElementById('new_password').value;
                const confirmPass = document.getElementById('confirm_password').value;
                const db = getDB();
                const idx = db.users.findIndex(u => u.id === user.id);
                if (idx === -1) return;

                if (db.users[idx].passwordHash !== await hashPassword(currentPass)) {
                    setFlash('danger', 'Kata sandi saat ini (lama) tidak sesuai.');
                    render();
                    return;
                }
                if (newPass.length < 6) {
                    setFlash('danger', 'Kata sandi baru minimal 6 karakter.');
                    render();
                    return;
                }
                if (newPass !== confirmPass) {
                    setFlash('danger', 'Konfirmasi kata sandi baru tidak cocok.');
                    render();
                    return;
                }
                db.users[idx].passwordHash = await hashPassword(newPass);
                saveDB(db);
                setFlash('success', 'Kata sandi berhasil diubah!');
                render();
            });
        }
    }

    function render() {
        const app = document.getElementById('app');
        if (!app) return;

        const user = getCurrentUser();
        const { page, params } = parseHash();
        const guestOnly = ['landing', 'login', 'register'];

        if (!user && !guestOnly.includes(page)) {
            setFlash('warning', 'Silakan masuk terlebih dahulu untuk mengakses halaman ini.');
            navigate('login');
            return;
        }

        if (user && guestOnly.includes(page)) {
            navigate('dashboard');
            return;
        }

        let html = '';
        switch (page) {
            case 'landing':
                html = renderLanding();
                break;
            case 'login':
                html = renderLogin();
                break;
            case 'register':
                html = renderRegister();
                break;
            case 'dashboard':
                html = renderDashboard(user);
                break;
            case 'schedules':
                html = renderSchedules(user, params);
                break;
            case 'schedules-create':
                html = renderScheduleForm(user);
                break;
            case 'schedules-edit': {
                const db = getDB();
                const sched = db.schedules.find(s => s.id === Number(params.get('id')) && s.user_id === user.id);
                if (!sched) {
                    setFlash('danger', 'Jadwal tidak ditemukan atau bukan milik akun Anda.');
                    navigate('schedules');
                    return;
                }
                html = renderScheduleForm(user, sched);
                break;
            }
            case 'schedules-detail':
                html = renderScheduleDetail(user, Number(params.get('id')));
                break;
            case 'tasks':
                html = renderTasks(user, params);
                break;
            case 'tasks-create':
                html = renderTaskForm(user, null, params.get('course_name') || '');
                break;
            case 'tasks-edit': {
                const db = getDB();
                const task = db.tasks.find(t => t.id === Number(params.get('id')) && t.user_id === user.id);
                if (!task) {
                    setFlash('danger', 'Tugas tidak ditemukan atau bukan milik akun Anda.');
                    navigate('tasks');
                    return;
                }
                html = renderTaskForm(user, task);
                break;
            }
            case 'profile':
                html = renderProfile(user);
                break;
            default:
                html = user ? renderDashboard(user) : renderLanding();
                break;
        }

        app.innerHTML = html;
        bindEvents(user);
        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    document.addEventListener('DOMContentLoaded', async () => {
        registerServiceWorker();
        await seedDatabaseIfEmpty();
        window.addEventListener('hashchange', render);
        render();

        // Cek pengingat berkala setiap 60 detik selama aplikasi/tab terbuka
        setInterval(() => {
            const activeUser = getCurrentUser();
            if (activeUser) {
                const { reminders } = getReminders(activeUser);
                dispatchBrowserNotifications(activeUser, reminders);
            }
        }, 60000);
    });
})();
