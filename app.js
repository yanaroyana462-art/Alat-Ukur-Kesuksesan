try {
  const mentorDariLink = new URLSearchParams(location.search).get('mentor');
  if (mentorDariLink) localStorage.setItem('auk_mentor', mentorDariLink.trim().toLowerCase());
} catch {
  // abaikan bila localStorage diblokir browser
}
(() => {
      const STORAGE_KEY = 'auk_perjalanan_v1';
      const ASESMEN_KEY = 'auk_asesmen_v1';
      const THEME_KEY = 'auk_theme_v1';
const SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbxkJPPsSTfxclkIXScvKwCuo61N_cU9kUrUZSX0FvNk23AfLECZjhGnt3ZHnoLLmVQF/exec';
const SESSION_KEY = 'auk_session_v1';

function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

function parseTimeMs(iso) {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

async function apiSheet(payload) {
  const res = await fetch(SHEET_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Server mengembalikan status ' + res.status);
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Respons server tidak valid.');
  }
}

let syncTimer = null;
function syncToSheet() {
  const sesi = getSession();
  if (!sesi) return; // belum masuk, data aman di lokal dulu
  clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    try {
      const r = await apiSheet({
        action: 'save', hp: sesi.hp, token: sesi.token,
        asesmen: sanitizeForBackup(state.asesmen),
        riwayat: sanitizeForBackup(state.riwayat)
      });
      if (r.needLogin) {
        localStorage.removeItem(SESSION_KEY);
        showLogin();
        return;
      }
      if (!r.ok) {
        setAlert('error', r.error || 'Perubahan gagal disinkronkan ke server.');
        return;
      }
      if (state.alert?.type === 'error') clearAlert();
    } catch (e) {
      console.warn('Sync gagal', e);
    }
  }, 1500);
}

function gabungDataDariSheet(data, opsi = {}) {
  const asesmenSheet = sanitizeStoredAsesmen(data.asesmen);
  const riwayatSheet = sanitizeStoredRiwayat(data.riwayat);
  let perluSyncBalik = false;

  if (opsi.preferSheet) {
    state.asesmen = asesmenSheet || {
      profil: { nama: '', alamat: '', hp: '' },
      skor: {},
      terbawaFakta: [],
      updatedAt: null
    };
    state.riwayat = [...riwayatSheet]
      .sort((a, b) => String(b.data.tanggalMulai).localeCompare(String(a.data.tanggalMulai)));
  } else {
    const tLokal = parseTimeMs(state.asesmen.updatedAt);
    const tSheet = parseTimeMs(asesmenSheet?.updatedAt);
    if (asesmenSheet && tSheet > tLokal) {
      state.asesmen = asesmenSheet;
    } else if (tLokal > tSheet && (Object.keys(state.asesmen.skor || {}).length > 0 || state.asesmen.updatedAt)) {
      perluSyncBalik = true;
    }

    const sheetById = new Map(riwayatSheet.map((r) => [r.id, r]));
    const peta = new Map();
    [...riwayatSheet, ...state.riwayat].forEach((r) => {
      const lama = peta.get(r.id);
      if (!lama || parseTimeMs(r.data.updatedAt) >= parseTimeMs(lama.data.updatedAt)) {
        peta.set(r.id, { id: r.id, data: { ...r.data } });
      }
    });

    // Pastikan keputusan dan tugas mentor dari Sheet tidak tertimpa data lokal
    sheetById.forEach((sRec, id) => {
      const hasil = peta.get(id);
      if (!hasil) return;
      const tMentorS = sRec.data.tugasMentor;
      const tMentorL = hasil.data.tugasMentor;
      if (tMentorS && (!tMentorL || parseTimeMs(tMentorS.tanggal) >= parseTimeMs(tMentorL.tanggal))) {
        hasil.data.tugasMentor = tMentorS;
      }
      const pS = sRec.data.pengajuanNaik;
      const pL = hasil.data.pengajuanNaik;
      if (pS && (pS.status === 'disetujui' || pS.status === 'ulang')
          && pL && Number(pL.langkah) === Number(pS.langkah)
          && Number(pL.pekan) === Number(pS.pekan)) {
        hasil.data.pengajuanNaik = pS;
      }
    });

    const hasilRiwayat = [...peta.values()]
      .sort((a, b) => String(b.data.tanggalMulai).localeCompare(String(a.data.tanggalMulai)));

    if (hasilRiwayat.length !== riwayatSheet.length) {
      perluSyncBalik = true;
    } else {
      for (const rec of hasilRiwayat) {
        const sRec = sheetById.get(rec.id);
        if (!sRec || parseTimeMs(rec.data.updatedAt) > parseTimeMs(sRec.data.updatedAt)) {
          perluSyncBalik = true;
          break;
        }
      }
    }
    state.riwayat = hasilRiwayat;
  }

  // Pertahankan perjalanan aktif jika masih ada
  if (!state.activeId || !state.riwayat.some((r) => r.id === state.activeId)) {
    state.activeId = state.riwayat[0]?.id || null;
  }

  try {
    localStorage.setItem(ASESMEN_KEY, JSON.stringify(state.asesmen));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.riwayat));
  } catch {
    setAlert('warn', 'Penyimpanan browser penuh atau diblokir. Data tetap tersimpan di akun online.');
  }

  render();
  if (perluSyncBalik) syncToSheet();
}

async function loadFromSheet() {
  const sesi = getSession();
  if (!sesi) { showLogin(); return; }
  try {
    const r = await apiSheet({ action: 'load', hp: sesi.hp, token: sesi.token });
    if (r.needLogin) { localStorage.removeItem(SESSION_KEY); showLogin(); return; }
    if (r.ok) gabungDataDariSheet(r);
  } catch (e) { console.warn('Load gagal', e); }
}
      function setProgress(element, pct) {
        const safePct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
        [...element.classList].filter((name) => /^progress-pct-\d+$/.test(name)).forEach((name) => element.classList.remove(name));
        element.classList.add(`progress-pct-${safePct}`);
      }

      // SVG icons (inline, zero external dependency)
      const ICONS = {
        sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
        moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
        arrowRight: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
        chevronLeft: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
        check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
        lock: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
        rotate: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
        trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>',
        copy: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
        sunrise: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>',
        trending: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
        heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
        moonStar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>',
        book: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>',
        listChecks: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/></svg>',
        folderOpen: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/></svg>',
        sliders: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>',
        printer: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>'
      };

      // ============================================================
      // DATA DARI FILE Alat Ukur Kesuksesan.docx (6 HALAMAN LENGKAP)
      // ============================================================
      const UKUR_MODUL = [
        {
          id: 'sukses',
          shortLabel: 'Sukses',
          title: 'Karakter Perilaku Orang Sukses',
          note: 'Skala 1 = karakter masih rendah, skala 10 = lebih baik.',
          direction: 'higher_better',
          items: [
            'Percaya Diri', 'Komitmen', 'Disiplin', 'Kerja Keras', 'Rajin',
            'Optimis', 'Tekun', 'Gigih', 'Jujur', 'Fokus',
            'Ramah', 'Bersegera', 'Bersemangat', 'Amanah', 'Bersyukur',
            'Bersyabar', 'Pembelajar'
          ]
        },
        {
          id: 'gagal',
          shortLabel: 'Gagal',
          title: 'Karakter Perilaku Orang Gagal',
          note: 'Terbalik dengan karakter sukses: skala 1 = lebih baik (jarang muncul), skala 10 = kurang baik (sering muncul).',
          direction: 'lower_better',
          items: [
            'Malas', 'Menunda', 'Mengeluh', 'Khawatir', 'Takut',
            'Menuding', 'Beralasan', 'Menyangkal', 'Berbohong', 'Bergunjing',
            'Iri', 'Dengki', 'Khianat', 'Berbuat maksiat', 'Banyak Bercanda',
            'Mudah Tersinggung', 'Pemarah'
          ]
        },
        {
          id: 'thermostat',
          shortLabel: 'Thermostat',
          title: 'Thermostat: Alat Ukur Mental',
          note: 'Skala 1 = lebih baik (tidak mengganggu), skala 10 = kurang baik (sering menguasai diri).',
          direction: 'lower_better',
          groups: [
            {
              title: 'Mental Level 1',
              items: ['Malu', 'Gengsi', 'Minder', 'Harga Diri']
            },
            {
              title: 'Mental Level 2',
              items: ['Dihina', 'Dicemooh', 'Dilecehkan', 'Diremehkan', 'Diolok-olok', 'Didzolimi', 'Tidak dianggap']
            },
            {
              title: 'Mental Level 3',
              items: ['Angkuh', 'Egois', 'Sombong', 'Merasa Senior', 'Merasa Pintar', 'Merasa Kaya', 'Merasa Hebat', 'Menganggap Rendah']
            }
          ]
        },
        {
          id: 'kemandirian',
          shortLabel: 'Kemandirian',
          title: 'Kemandirian',
          note: 'Skala 1 = kurang baik (jarang dilakukan sendiri), skala 10 = lebih baik (terbiasa mandiri).',
          direction: 'higher_better',
          items: [
            'Merapihkan Tempat Tidur', 'Membersihkan kamar', 'Mencuci Piring',
            'Memasak', 'Menyapu Ruangan', 'Mengepel Ruangan',
            'Merapihkan Taman', 'Membetulkan Yang Bocor', 'Membersihkan Kamar Mandi'
          ]
        },
        {
          id: 'sifat20',
          shortLabel: 'Sifat 20',
          title: 'Sifat 20',
          note: 'Skala 1 = baik (jarang terjadi), skala 10 = kurang baik (sering terjadi).',
          direction: 'lower_better',
          dalil: 'Rasulullah ﷺ bersabda: “Tatkala Allah menciptakan makhluk, Allah telah menuliskan dalam kitab catatan-Nya yang berada di sisi-Nya di atas ’Arsy, bahwa sesungguhnya Kasih Sayang-Ku mengalahkan Murka-Ku.” (HR. Bukhari)',
          catatan: 'Ketika mendapat ujian atau sikap kurang menyenangkan dari orang sekitar, daripada larut dalam Sifat 20, fokuslah kepada rahmat Allah dengan terus memantaskan diri — menjaga ibadah, sedekah, dakwah, dan amal kebaikan sesuai kemampuan.',
          items: [
            'Komen (Baper)', 'Menggerutu', 'Mikir Sesuatu Yang Tidak Perlu', 'Jengkel',
            'Kepancing Jengkel', 'Memancing Jengkel', 'Ketus', 'Jutek',
            'Cemberut', 'Muka Suntuk', 'Bawel (Cerewet)', 'Cemburu',
            'Gundah (Gelisah)', 'Murung', 'Sedih', 'Mengeluh',
            'Khawatir', 'Takut', 'Mudah Tersinggung', 'Marah'
          ]
        }
      ];

      const TERBAWA_FAKTA_ITEMS = [
        'Usaha sedang lesu',
        'Ekonomi sedang lesu',
        'Dolar lagi naik',
        'Kalau hujan jualan sepi',
        'Harga-harga lagi naik',
        'Susah kalau kondisi krisis / pandemi'
      ];

      // ============================================================
      // DATA Program 4 Langkah (CABANG A–E)
      // ============================================================
      const RESAH_LIST = [
        { id: 'ekonomi', label: 'Kesulitan ekonomi — rezeki terasa seret', aktif: true, subTitle: 'Kesulitan ekonominya paling terasa di mana?' },
        { id: 'usaha', label: 'Usaha jalan di tempat', aktif: true, subTitle: 'Bagian usaha mana yang paling terasa menghambat?' },
        { id: 'rumah', label: 'Rumah tangga tidak tenang', aktif: true, subTitle: 'Di rumah, apa yang paling sering memicu ketegangan?' },
        { id: 'anak', label: 'Anak sulit diarahkan', aktif: true, subTitle: 'Saat mendampingi anak, tantangan terbesarnya di mana?' },
        { id: 'hati', label: 'Hati gelisah', aktif: true, subTitle: 'Apa yang paling sering membuat hati tidak tenang?' },
        { id: 'ibadah', label: 'Ibadah sulit istiqamah', aktif: true, subTitle: 'Bagian mana yang paling sering menghentikan istiqamah?' },
        { id: 'doa', label: 'Doa terasa belum dikabulkan', aktif: true, subTitle: 'Saat doa terasa belum terjawab, apa yang paling dirasakan?' },
        { id: 'utang', label: 'Utang menumpuk', aktif: true, subTitle: 'Bagian utang mana yang paling terasa berat saat ini?' }
      ];

      const CABANG_LIST = [
        // Ekonomi (A-E, asli)
        { id: 'A', resah: 'ekonomi', kode: 'A', label: 'Penghasilan ada tapi selalu habis entah ke mana' },
        { id: 'B', resah: 'ekonomi', kode: 'B', label: 'Penghasilan memang kecil, tidak cukup' },
        { id: 'C', resah: 'ekonomi', kode: 'C', label: 'Usaha sepi, pembeli berkurang' },
        { id: 'D', resah: 'ekonomi', kode: 'D', label: 'Terbebani utang dan cicilan' },
        { id: 'E', resah: 'ekonomi', kode: 'E', label: 'Sudah berusaha macam-macam tapi seperti ada saja penghalangnya' },
        // Usaha jalan di tempat
        { id: 'U1', resah: 'usaha', kode: 'A', label: 'Sepi pembeli dan bingung mulai perbaikan dari mana' },
        { id: 'U2', resah: 'usaha', kode: 'B', label: 'Semangat naik-turun, mudah menunda dan mengeluh' },
        { id: 'U3', resah: 'usaha', kode: 'C', label: 'Malu menawarkan karena gengsi atau takut dinilai orang' },
        // Rumah tangga tidak tenang
        { id: 'R1', resah: 'rumah', kode: 'A', label: 'Mudah tersinggung, ketus, dan cepat terpancing emosi' },
        { id: 'R2', resah: 'rumah', kode: 'B', label: 'Merasa kurang dihargai atau sulit mengalah saat berbeda pendapat' },
        { id: 'R3', resah: 'rumah', kode: 'C', label: 'Urusan rumah menumpuk dan mudah saling menyalahkan' },
        // Anak sulit diarahkan
        { id: 'N1', resah: 'anak', kode: 'A', label: 'Saat anak sulit diatur, saya cepat marah atau banyak mengomel' },
        { id: 'N2', resah: 'anak', kode: 'B', label: 'Sulit membangun kebiasaan mandiri dan tanggung jawab pada anak' },
        { id: 'N3', resah: 'anak', kode: 'C', label: 'Kurang konsisten memberi teladan dan waktu yang tenang' },
        // Hati gelisah
        { id: 'H1', resah: 'hati', kode: 'A', label: 'Gundah, khawatir berlebihan, dan memikirkan hal yang belum terjadi' },
        { id: 'H2', resah: 'hati', kode: 'B', label: 'Sering membandingkan diri sehingga muncul iri atau minder' },
        { id: 'H3', resah: 'hati', kode: 'C', label: 'Mudah baper dan sakit hati oleh ucapan orang lain' },
        // Ibadah sulit istiqamah
        { id: 'I1', resah: 'ibadah', kode: 'A', label: 'Sering malas dan menunda-nunda waktu ibadah' },
        { id: 'I2', resah: 'ibadah', kode: 'B', label: 'Ibadah terasa berat dan pikiran sulit tenang / khusyuk' },
        { id: 'I3', resah: 'ibadah', kode: 'C', label: 'Ada kebiasaan kurang baik yang membuat semangat ibadah turun' },
        // Doa terasa belum dikabulkan
        { id: 'D1', resah: 'doa', kode: 'A', label: 'Mulai lelah, kecewa, dan merasa doa seperti sia-sia' },
        { id: 'D2', resah: 'doa', kode: 'B', label: 'Sudah berdoa, tapi ikhtiar dan perubahan diri belum ikut dijalankan' },
        { id: 'D3', resah: 'doa', kode: 'C', label: 'Merasa masih ada ganjalan hati atau hak orang yang perlu dirapikan' },
        // Utang menumpuk
        { id: 'T1', resah: 'utang', kode: 'A', label: 'Bingung dan takut melihat jumlah utang yang sebenarnya' },
        { id: 'T2', resah: 'utang', kode: 'B', label: 'Malu dan cenderung menghindar dari pemberi utang' },
        { id: 'T3', resah: 'utang', kode: 'C', label: 'Arus uang tidak tertata sehingga gali lubang tutup lubang' }
      ];

      const PERTANYAAN = {
        A: [
          { q: 'Kalau jujur, uang paling sering bocor ke mana?', opsi: ['Jajan dan keinginan sesaat', 'Ikut-ikutan orang, gengsi kalau tidak sama', 'Membantu orang lain sampai diri keteteran', 'Tidak tahu, tidak pernah dicatat'] },
          { q: 'Ada barang yang dibeli bukan karena butuh, tapi malu kalau tidak punya?', opsi: ['Sering', 'Kadang-kadang', 'Hampir tidak pernah'] },
          { q: 'Kalau melihat teman membeli barang baru, yang terasa?', opsi: ['Biasa saja', 'Ingin juga, padahal tidak butuh', 'Kesal pada keadaan sendiri', 'Berusaha menahan diri'] }
        ],
        B: [
          { q: 'Sudah pernah mencoba menambah penghasilan dari jalan lain?', opsi: ['Belum — malu, takut gagal, tidak tahu caranya', 'Pernah, tapi berhenti di tengah jalan', 'Sedang mencoba, belum ada hasil'] },
          { q: 'Kalau ada peluang usaha kecil, yang menghentikan?', opsi: ['Malu dilihat orang', 'Takut rugi', 'Merasa tidak bakat', 'Menunggu modal besar dulu'] },
          { q: 'Kalau ditawari pekerjaan yang terlihat rendah di mata orang?', opsi: ['Menolak karena gengsi', 'Ragu-ragu', 'Ambil saja, yang penting halal'] }
        ],
        C: [
          { q: 'Kalau dagangan sepi, yang terlintas?', opsi: ['Ekonomi lagi lesu, semua juga begitu', 'Harga naik, orang tidak punya uang', 'Mungkin saya kurang berusaha dan kurang pantas', 'Kesal, ingin berhenti saja'] },
          { q: 'Seminggu terakhir, seberapa sering Anda mengeluh soal usaha ke orang lain?', opsi: ['Hampir tiap hari', 'Kadang-kadang', 'Jarang'] },
          { q: 'Pembeli datang sedikit, banyak bertanya tapi tidak membeli. Reaksi Anda?', opsi: ['Cemberut dan ketus', 'Biasa saja, tapi hati menggerutu', 'Tetap ramah dan mendoakan'] }
        ],
        D: [
          { q: 'Utang terutama ke mana?', opsi: ['Orang perorangan', 'Bank, leasing, pinjaman online', 'Campuran'] },
          { q: 'Sudah menulis semua utang dengan jumlah pastinya?', opsi: ['Sudah', 'Belum — takut melihat angkanya', 'Belum kepikiran'] },
          { q: 'Kepada pemberi utang, Anda bagaimana?', opsi: ['Masih berkomunikasi baik', 'Menghindar karena malu', 'Kesal kalau ditagih'] }
        ],
        E: [
          { q: 'Sudah berusaha dan berdoa tapi mentok. Kira-kira penghalangnya?', opsi: ['Tidak tahu — itu yang membuat gelisah', 'Mungkin ada dosa yang terus dilakukan', 'Mungkin hubungan dengan orang tua atau pasangan tidak beres', 'Mungkin saya banyak mengeluh dan tidak sabar'] },
          { q: 'Akhir-akhir ini, mana yang paling sering terjadi? Boleh pilih lebih dari satu.', multi: true, opsi: ['Menggerutu dalam hati', 'Jengkel, kepancing omongan orang', 'Cemberut, muka suntuk', 'Khawatir, gelisah terus', 'Mudah tersinggung', 'Marah'] },
          { q: 'Ada hak orang lain yang belum ditunaikan?', opsi: ['Ada', 'Tidak ada', 'Ragu-ragu'] }
        ],
        // Usaha
        U1: [
          { q: 'Saat usaha terasa jalan di tempat, kalimat "terbawa fakta" mana yang paling sering terlintas?', opsi: ['Ekonomi memang sedang lesu', 'Harga-harga naik, pembeli menahan uang', 'Kalau cuaca/situasi buruk pasti sepi', 'Jarang menyalahkan keadaan, lebih mencari celah perbaikan'] },
          { q: 'Seberapa rutin Anda mencatat perkembangan usaha (produk laku, jam ramai, saran pembeli)?', opsi: ['Tidak pernah dicatat', 'Sesekali kalau ingat', 'Rutin mencatat dan mengevaluasi'] },
          { q: 'Saat melihat pesaing lebih ramai, reaksi pertama di hati Anda?', opsi: ['Iri atau merasa kalah', 'Cemas dan ingin menyerah', 'Mencoba belajar apa yang bisa ditiru dengan cara halal'] }
        ],
        U2: [
          { q: 'Apa yang paling sering membuat Anda menunda perbaikan kecil pada usaha?', opsi: ['Malas dan merasa lelah duluan', 'Takut gagal atau rugi', 'Beralasan menunggu waktu yang lebih pas', 'Terlalu banyak memikirkan hal yang belum tentu terjadi'] },
          { q: 'Dalam seminggu terakhir, seberapa sering Anda mengeluhkan usaha ke orang sekitar?', opsi: ['Hampir setiap hari', 'Beberapa kali saja', 'Jarang — lebih memilih mencari solusi'] },
          { q: 'Di antara karakter sukses berikut, mana yang paling terasa perlu dilatih dulu?', opsi: ['Disiplin dan bersegera', 'Tekun dan gigih saat sepi', 'Optimis dan bersemangat', 'Fokus pada satu prioritas'] }
        ],
        U3: [
          { q: 'Apa yang paling menghambat Anda saat ingin menawarkan produk atau jasa?', opsi: ['Malu dilihat atau dikenal orang', 'Gengsi kalau dikira sedang butuh uang', 'Takut ditolak atau diremehkan', 'Minder merasa produk belum sebagus orang lain'] },
          { q: 'Bagaimana perasaan Anda jika ada yang berkomentar kurang enak soal usaha Anda?', opsi: ['Langsung kepancing jengkel atau tersinggung', 'Minder dan ingin berhenti menawarkan', 'Tetap tenang dan mengambil pelajaran yang berguna'] },
          { q: 'Seberapa sering Anda berlatih menuntut ilmu / memperbaiki keterampilan usaha?', opsi: ['Hampir tidak pernah', 'Sesekali kalau ada masalah', 'Rutin belajar hal baru'] }
        ],
        // Rumah tangga
        R1: [
          { q: 'Dari daftar Sifat 20, mana yang paling sering muncul saat suasana rumah mulai memanas?', multi: true, opsi: ['Ketus / jutek', 'Menggerutu dalam hati', 'Kepancing jengkel', 'Muka suntuk / cemberut', 'Mudah tersinggung', 'Marah'] },
          { q: 'Saat pasangan atau anggota keluarga bicara kurang pas, reaksi spontan Anda?', opsi: ['Langsung membalas dengan nada tinggi', 'Diam tapi hati mendongkol lama', 'Menarik napas dan menunda bicara sampai tenang'] },
          { q: 'Setelah emosi mereda, apakah Anda mudah meminta maaf lebih dulu?', opsi: ['Sulit — gengsi atau merasa tidak salah', 'Tergantung siapa yang mulai dulu', 'Berusaha meminta maaf lebih dulu'] }
        ],
        R2: [
          { q: 'Dalam perbedaan pendapat di rumah, mana dari Thermostat Mental yang paling sering terasa?', opsi: ['Merasa tidak dianggap atau kurang dihargai', 'Merasa paling benar / sulit mengalah', 'Egois ingin pendapat sendiri diikuti', 'Cemas dan sedih berlebihan'] },
          { q: 'Seberapa sering Anda mengingat kebaikan pasangan dibanding kekurangannya?', opsi: ['Lebih sering ingat kekurangannya', 'Seimbang, tergantung suasana hati', 'Berusaha fokus mengingat kebaikannya dan bersyukur'] },
          { q: 'Kapan terakhir kali Anda mendoakan kebaikan pasangan secara tulus di luar shalat wajib?', opsi: ['Sudah lama sekali', 'Sesekali saat ada masalah', 'Cukup rutin setiap hari'] }
        ],
        R3: [
          { q: 'Saat pekerjaan rumah tangga menumpuk, apa yang paling sering terjadi?', opsi: ['Menuding dan menyalahkan satu sama lain', 'Mengeluh dan menggerutu sambil mengerjakan', 'Bekerja sama atau membagi tugas dengan tenang'] },
          { q: 'Bagaimana tingkat kemandirian diri Anda sendiri dalam urusan dasar rumah (kamar, piring, kebersihan)?', opsi: ['Masih sering menunda / mengandalkan orang lain', 'Dikerjakan kalau sudah sangat berantakan', 'Rutin dikerjakan tanpa menunggu disuruh'] },
          { q: 'Karakter apa yang paling ingin Anda perkuat untuk suasana rumah yang lebih adem?', opsi: ['Bersyabar dan ramah', 'Amanah dan jujur', 'Bersegera membantu', 'Bersyukur atas hal kecil'] }
        ],
        // Anak
        N1: [
          { q: 'Saat anak tidak mengikuti arahan, reaksi pertama Anda yang paling sering?', opsi: ['Nada tinggi / marah', 'Bawel dan mengulang-ulang keluhan', 'Kepancing jengkel dan cemberut', 'Menenangkan diri lalu bicara singkat dengan lembut'] },
          { q: 'Menurut Anda, apa yang paling membuat arahan ke anak sulit diterima?', opsi: ['Saya memberi arahan saat emosi sedang tinggi', 'Aturan di rumah belum konsisten', 'Anak belum merasa didengar terlebih dahulu', 'Terlalu banyak larangan dibanding teladan'] },
          { q: 'Seberapa sering Anda mendoakan kebaikan dan kelembutan hati untuk anak dengan menyebut namanya?', opsi: ['Jarang', 'Sesekali saja', 'Rutin setiap hari'] }
        ],
        N2: [
          { q: 'Kebiasaan kemandirian apa yang paling ingin Anda bangun pada anak (sesuai usianya)?', opsi: ['Merapikan tempat tidur dan kamar sendiri', 'Membantu pekerjaan rumah sederhana (piring/sapu)', 'Disiplin waktu belajar dan istirahat', 'Menjaga barang dan tanggung jawab pribadi'] },
          { q: 'Saat anak melakukan tugas belum rapi, bagaimana sikap Anda?', opsi: ['Langsung mengambil alih karena tidak sabar', 'Mengkritik atau mengeluh', 'Memberi apresiasi dulu lalu mengarahkan pelan'] },
          { q: 'Apakah Anda sendiri sudah memberi contoh rutin untuk kebiasaan tersebut?', opsi: ['Belum konsisten', 'Kadang-kadang', 'Sudah cukup konsisten'] }
        ],
        N3: [
          { q: 'Dalam sehari, berapa lama waktu benar-benar hadir tanpa gangguan layar bersama anak?', opsi: ['Hampir tidak ada', 'Sebentar, sambil mengerjakan hal lain', 'Ada waktu khusus yang tenang setiap hari'] },
          { q: 'Ketika anak bercerita atau banyak bertanya, respons Anda?', opsi: ['Menyela atau merasa tidak sempat', 'Mendengarkan sekilas', 'Mendengarkan dengan wajah ramah dan penuh perhatian'] },
          { q: 'Jika pernah bersikap keras kepada anak, apakah Anda berani meminta maaf kepadanya?', opsi: ['Belum pernah / merasa gengsi', 'Sesekali saja', 'Ya, agar anak belajar kejujuran dan tanggung jawab'] }
        ],
        // Hati gelisah
        H1: [
          { q: 'Pikiran apa yang paling sering memicu gundah atau gelisah Anda?', opsi: ['Khawatir masa depan dan rezeki', 'Menyesali kejadian yang sudah lewat', 'Mikir sesuatu yang sebenarnya tidak perlu', 'Merasa harus mengendalikan semua hal'] },
          { q: 'Saat gelisah datang, apa yang paling sering Anda lakukan?', opsi: ['Terus memikirkannya sampai lelah sendiri', 'Mengeluh ke orang lain berulang kali', 'Mengalihkan dengan layar / hiburan terus', 'Berhenti sejenak untuk berdzikir dan berdoa'] },
          { q: 'Berapa banyak nikmat hari ini yang sempat Anda sadari dan syukuri?', opsi: ['Sulit melihatnya saat sedang gelisah', 'Beberapa hal besar saja', 'Hal-hal kecil pun berusaha disyukuri'] }
        ],
        H2: [
          { q: 'Apa yang paling sering membuat hati merasa kurang atau minder?', opsi: ['Melihat pencapaian orang di media sosial', 'Membandingkan ekonomi diri dengan keluarga/teman', 'Merasa tertinggal dalam usia atau karir', 'Merasa tidak dianggap di lingkungan sekitar'] },
          { q: 'Dari daftar karakter gagal, mana yang terasa ikut muncul saat membandingkan diri?', opsi: ['Iri atau dengki', 'Takut dan khawatir', 'Mengeluh pada keadaan', 'Menyalahkan diri berlebihan'] },
          { q: 'Langkah apa yang paling mudah Anda kurangi agar hati lebih lapang?', opsi: ['Membatasi media sosial sementara', 'Berhenti membicarakan kekurangan orang lain', 'Menulis 3 hal yang disyukuri setiap malam'] }
        ],
        H3: [
          { q: 'Dari Thermostat Mental Level 2, situasi mana yang paling sering mengganjal hati?', opsi: ['Merasa diremehkan atau tidak dianggap', 'Ucapan yang terasa menyindir / mencemooh', 'Merasa diperlakukan tidak adil', 'Semua di atas'] },
          { q: 'Setelah tersinggung, berapa lama rasa tidak enak itu biasanya bertahan?', opsi: ['Berhari-hari, sulit dilupakan', 'Seharian penuh, jadi cemberut atau diam', 'Bisa mereda dalam beberapa jam'] },
          { q: 'Jika diingatkan tentang hadis bahwa kasih sayang Allah mengalahkan murka-Nya, apa yang terasa?', opsi: ['Mulai merasa lebih lega', 'Masih sulit melepaskan rasa sakit hati', 'Ingin belajar memaafkan demi ketenangan diri'] }
        ],
        // Ibadah sulit istiqamah
        I1: [
          { q: 'Kapan waktu ibadah yang paling sering tertunda atau terlewat?', opsi: ['Subuh', 'Shalat fardhu di tengah kesibukan', 'Tilawah Al-Qur’an / dzikir', 'Ibadah sunnah (dhuha / tahajud)'] },
          { q: 'Alasan yang paling sering muncul saat menunda ibadah?', opsi: ['Malas dan merasa mengantuk', 'Menunda karena “nanti saja sebentar lagi”', 'Merasa sibuk dengan urusan pekerjaan / HP', 'Kurang semangat karena merasa diri belum baik'] },
          { q: 'Apakah Anda pernah mencoba target yang terlalu besar lalu akhirnya berhenti sama sekali?', opsi: ['Sering begitu', 'Kadang-kadang', 'Tidak, lebih suka mulai dari yang kecil'] }
        ],
        I2: [
          { q: 'Saat mulai shalat atau dzikir, pikiran paling sering lari ke mana?', opsi: ['Masalah ekonomi dan pekerjaan', 'Urusan rumah tangga / relasi', 'Komentar atau ucapan orang lain', 'Ingin cepat selesai agar bisa istirahat'] },
          { q: 'Bagaimana persiapan Anda menjelang waktu ibadah?', opsi: ['Terburu-buru di akhir waktu', 'Baru berwudhu sambil masih memikirkan kerjaan', 'Berusaha berhenti 5 menit lebih awal untuk menenangkan diri'] },
          { q: 'Dari Sifat 20, perasaan mana yang paling terasa mengganggu kekhusyukan?', opsi: ['Gundah dan khawatir', 'Jengkel atau marah', 'Sedih dan murung', 'Terlalu banyak pikiran yang tidak perlu'] }
        ],
        I3: [
          { q: 'Kebiasaan mana yang paling sering menguras waktu dan membuat hati berat beribadah?', opsi: ['Menonton layar / media sosial berlebihan', 'Bergunjing atau terlalu banyak bercanda', 'Kebiasaan buruk / dosa yang berulang', 'Menunda tidur sehingga bangun dalam keadaan lelah'] },
          { q: 'Saat terjatuh lagi pada kebiasaan lama, apa yang biasanya terjadi?', opsi: ['Merasa gagal total lalu berhenti berusaha', 'Menyalahkan diri terus tanpa langkah baru', 'Berusaha istighfar dan mulai lagi pelan-pelan'] },
          { q: 'Sudahkah Anda menjauhkan satu pemicu utama kebiasaan tersebut dari jangkauan?', opsi: ['Belum pernah dicoba', 'Pernah tapi kembali lagi', 'Sudah mulai menjauhkan pemicunya'] }
        ],
        // Doa terasa belum dikabulkan
        D1: [
          { q: 'Perasaan apa yang paling dominan saat doa terasa belum terjawab?', opsi: ['Lelah dan ingin berhenti berdoa', 'Kecewa dan sering mengeluh', 'Khawatir Allah tidak mendengar', 'Bingung harus memperbaiki apa lagi'] },
          { q: 'Ketika melihat doa orang lain tampak cepat terkabul, apa yang muncul di hati?', opsi: ['Iri dan membandingkan diri', 'Sedih merasa diri kurang beruntung', 'Mencoba mendoakan kebaikan untuk mereka'] },
          { q: 'Seberapa sering Anda berdoa juga di waktu lapang, bukan hanya saat terdesak?', opsi: ['Jarang, biasanya saat sedang sempit', 'Kadang-kadang', 'Berusaha rutin di waktu lapang maupun sempit'] }
        ],
        D2: [
          { q: 'Untuk hal yang Anda doakan saat ini, bagaimana kondisi ikhtiar nyatanya?', opsi: ['Masih sering menunda langkah kecil', 'Sudah mencoba tapi berhenti di tengah jalan', 'Sudah berikhtiar rutin, tinggal menjaga sabar'] },
          { q: 'Dari karakter sukses berikut, mana yang paling perlu digandengkan dengan doa Anda?', opsi: ['Disiplin dan komitmen', 'Kerja keras dan tekun', 'Belajar cara baru (pembelajar)', 'Bersemangat dan optimis'] },
          { q: 'Apakah Anda pernah mengevaluasi apakah doa itu diiringi dengan merapikan kebiasaan harian?', opsi: ['Belum kepikiran', 'Baru mulai sadar sekarang', 'Sudah berusaha merapikannya'] }
        ],
        D3: [
          { q: 'Apakah terasa masih ada ganjalan yang membuat hati ragu saat mengangkat tangan?', opsi: ['Ada hak orang lain yang belum selesai', 'Hubungan dengan orang tua atau pasangan belum baik', 'Masih banyak mengeluh dan kurang bersyukur', 'Merasa masih ada kebiasaan kurang baik yang berulang'] },
          { q: 'Di waktu-waktu mustajab (seperti sepertiga malam atau setelah Ashar Jumat), apakah sempat berdoa dengan tenang?', opsi: ['Jarang sekali', 'Sesekali saja', 'Cukup rutin'] },
          { q: 'Bagaimana isi doa Anda selama ini?', opsi: ['Lebih banyak menuntut cepat selesai', 'Hanya saat suasana hati sedang sedih', 'Diawali syukur, istighfar, lalu memohon yang terbaik'] }
        ],
        // Utang menumpuk
        T1: [
          { q: 'Apakah semua utang sudah tercatat lengkap dengan nominal dan jatuh temponya?', opsi: ['Belum — takut melihat angkanya', 'Sebagian saja di kepala', 'Sudah tertulis lengkap'] },
          { q: 'Saat membayangkan jumlah utang, apa yang paling terasa?', opsi: ['Gelisah dan sulit tidur', 'Ingin menyerah dan menyangkal', 'Bingung harus mulai dari mana'] },
          { q: 'Adakah pengeluaran kecil harian yang masih bocor dan belum dicatat?', opsi: ['Ada, cukup sering', 'Tidak tahu karena belum dicatat', 'Sudah mulai diperketat'] }
        ],
        T2: [
          { q: 'Dari Thermostat Mental Level 1, mana yang paling membuat Anda menghindar dari pemberi utang?', opsi: ['Malu', 'Gengsi', 'Minder / takut diremehkan', 'Kesal saat ditagih'] },
          { q: 'Bagaimana komunikasi Anda dengan pemberi utang selama sebulan terakhir?', opsi: ['Sama sekali tidak dihubungi / diblokir', 'Membalas hanya jika terpaksa', 'Masih berusaha memberi kabar dengan jujur'] },
          { q: 'Kalau Anda menyampaikan rencana cicilan realistis secara jujur, apa kekhawatiran terbesar?', opsi: ['Takut dimarahi atau dipermalukan', 'Takut tidak mampu menepati janji', 'Tidak tahu harus bicara mulai dari kalimat apa'] }
        ],
        T3: [
          { q: 'Apa penyebab utama Anda sampai harus mengambil utang lagi untuk menutup utang lama?', opsi: ['Penghasilan memang lebih kecil dari kebutuhan pokok', 'Gaya hidup / pembelian karena gengsi', 'Tidak ada catatan arus kas masuk dan keluar', 'Cicilan jatuh tempo bersamaan'] },
          { q: 'Sudahkah Anda memisahkan anggaran kebutuhan pokok dari anggaran cicilan?', opsi: ['Belum pernah', 'Pernah tapi sering tercampur lagi', 'Sudah mulai dipisahkan'] },
          { q: 'Apakah Anda siap menghentikan sementara utang konsumtif baru selama 7 hari ke depan?', opsi: ['Masih terasa berat', 'InsyaAllah siap dicoba', 'Sudah saya hentikan'] }
        ]
      };

      const PROGRAM = {
        A: {
          doa: [
            {
              judul: 'Doa Kecukupan Rezeki',
              teks: "Allahummak-finii bihalaalika 'an haraamik, wa aghninii bifadhlika 'amman siwaak",
              arti: 'Ya Allah, cukupkanlah aku dengan yang halal dari-Mu sehingga aku tidak butuh yang haram, dan kayakanlah aku dengan karunia-Mu sehingga aku tidak butuh selain-Mu.',
              sumber: 'HR. Tirmidzi'
            }
          ],
          amalan: 'Sedekah kecil di awal hari sebelum belanja; tahan satu keinginan hari ini.',
          langkah: [
            'Catat semua pengeluaran hari ini dari pagi sampai malam tanpa ada yang terlewat.',
            'Kelompokkan catatan pengeluaran kemarin: mana kebutuhan pokok dan mana keinginan sesaat.',
            'Tulis daftar barang yang dibeli karena gengsi atau malu dalam sebulan terakhir.',
            'Hitung berapa total uang yang bisa dihemat jika satu kebiasaan jajan dikurangi hari ini.',
            'Terapkan jeda 24 jam sebelum membeli barang non-kebutuhan hari ini.',
            'Rapikan satu pos anggaran (mis. makan atau transportasi) agar tidak bocor di minggu depan.',
            'Tinjau catatan 7 hari ini dan pilih satu kebiasaan hemat yang paling mudah dipertahankan.'
          ],
          muhasabah: 'Hari ini membeli karena butuh atau karena malu? · Satu nikmat apa yang disyukuri hari ini?',
          komitmen: [
            'Mencatat semua pengeluaran setiap hari',
            'Menahan satu keinginan setiap hari',
            'Sedekah di awal hari sebelum belanja',
            'Membaca doa kecukupan rezeki setiap pagi'
          ]
        },
        B: {
          doa: [
            {
              judul: 'Doa Ilmu, Rezeki, dan Amal',
              teks: "Allahumma innii as'aluka 'ilman naafi'aa, wa rizqan thayyibaa, wa 'amalan mutaqabbalaa",
              arti: 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.',
              sumber: 'HR. Ibnu Majah — dibaca setelah Subuh'
            }
          ],
          amalan: 'Rapikan tempat tidur dan kamar saat bangun (latihan kemandirian); lakukan satu kebaikan kecil untuk orang lain.',
          langkah: [
            'Tulis minimal 3 kemampuan atau keahlian sederhana yang Anda punya.',
            'Pilih 1 kemampuan yang paling cepat bisa ditawarkan tanpa modal besar.',
            'Siapkan kalimat tawaran singkat dan tawarkan ke 2 orang terdekat atau teman.',
            'Tawarkan lagi ke 3 orang berikutnya hari ini dengan sopan dan tanpa memaksa.',
            'Tanyakan satu orang yang sudah berpengalaman tentang cara memulai usaha kecil yang halal.',
            'Evaluasi respons minggu ini: tawaran mana yang ditanggapi dan bagian mana yang perlu diperbaiki.',
            'Tulis satu langkah lanjutan yang paling realistis untuk minggu depan.'
          ],
          muhasabah: 'Berhenti karena tidak bisa, atau karena malu? · Satu pintu kecil apa yang berani diketuk hari ini?',
          komitmen: [
            'Menulis kemampuan dan keahlian saya',
            'Menawarkan kemampuan ke 5 orang',
            'Merapikan tempat tidur dan kamar setiap bangun',
            'Membaca doa ilmu dan rezeki setelah Subuh'
          ]
        },
        C: {
          doa: [
            {
              judul: 'Doa Tawakal Keluar Rumah',
              teks: "Bismillaahi tawakkaltu 'alallaah, laa haula wa laa quwwata illaa billaah",
              arti: 'Dengan nama Allah aku bertawakal, tidak ada daya dan kekuatan kecuali dengan pertolongan Allah.',
              sumber: 'HR. Abu Dawud dan Tirmidzi — dibaca saat keluar rumah'
            }
          ],
          amalan: 'Berlatih 7 hari tanpa mengeluh soal sepi — ganti dengan istighfar; sambut pembeli dengan wajah ramah; sedekah dari hasil hari itu.',
          langkah: [
            'Perbaiki satu hal yang langsung dilihat pembeli (tampilan, kerapian, atau kejelasan harga).',
            'Hubungi 3 pelanggan lama untuk menyapa dengan tulus tanpa langsung memaksa jualan.',
            'Catat jam berapa pembeli paling sering datang atau bertanya hari ini.',
            'Catat barang atau layanan yang dicari pembeli tapi belum tersedia.',
            'Buat satu penawaran kecil atau ucapan terima kasih yang membuat pembeli merasa dihargai.',
            'Rapikan alur pelayanan atau balasan pesan agar lebih cepat dan ramah.',
            'Tinjau catatan seminggu ini: jam ramai, produk dicari, dan satu perbaikan untuk minggu depan.'
          ],
          muhasabah: 'Hari ini energi habis untuk menyalahkan keadaan, atau memperbaiki yang bisa dijangkau? · Satu pembeli yang didoakan baik hari ini?',
          komitmen: [
            'Tanpa mengeluh soal sepi selama 7 hari',
            'Menyambut pembeli dengan wajah ramah',
            'Menghubungi 3 pelanggan lama',
            'Membaca doa tawakal saat keluar rumah'
          ]
        },
        D: {
          doa: [
            {
              judul: 'Doa Perlindungan dari Lilitan Utang',
              teks: "Allahumma innii a'uudzubika minal hammi wal hazan, wal 'ajzi wal kasal, wal bukhli wal jubn, wa dhala'id daini wa ghalabatir rijaal",
              arti: 'Ya Allah, aku berlindung kepada-Mu dari gelisah dan sedih, dari lemah dan malas, dari kikir dan pengecut, serta dari lilitan utang dan tekanan orang-orang yang berkuasa.',
              sumber: 'HR. Bukhari',
              catatan: 'Dalam doa Rasulullah ﷺ ini, utang disebut satu paket dengan gelisah, malas, dan pengecut — artinya jalan keluarnya juga satu paket: tulis, hadapi, cicil, dan berdoa.'
            }
          ],
          amalan: 'Niat sungguh-sungguh melunasi diucapkan dalam doa; sedekah kecil tetap dijaga sesuai kemampuan.',
          langkah: [
            'Tulis semua utang beserta jumlah pastinya dan tanggal jatuh temponya di satu tempat.',
            'Urutkan daftar utang dari yang paling kecil atau paling mendesak komunikasinya.',
            'Hubungi satu pemberi utang dan sampaikan dengan jujur kondisi serta kemampuan membayar saat ini.',
            'Hitung berapa nominal cicilan terkecil yang benar-benar sanggup disisihkan bulan ini.',
            'Tahan diri dari menambah utang baru untuk kebutuhan gaya hidup atau keinginan sesaat.',
            'Sisihkan dana pertama untuk cicilan (sekecil apa pun nominalnya) ke tempat terpisah.',
            'Evaluasi daftar utang minggu ini dan tandai satu kemajuan kecil yang berhasil dilakukan.'
          ],
          muhasabah: 'Hari ini memilih menghadapi atau menghindar? · Satu keberanian kecil apa yang dilakukan hari ini?',
          komitmen: [
            'Menulis semua utang beserta jumlah pastinya',
            'Menghubungi pemberi utang dengan jujur',
            'Mulai cicilan terkecil minggu ini',
            'Membaca doa perlindungan dari lilitan utang setiap pagi'
          ]
        },
        E: {
          doa: [
            {
              judul: 'Sayyidul Istighfar (Dibaca Pagi & Petang)',
              teks: "Allâhumma anta rabbî, lâ ilâha illâ anta khalaqtanî. Wa anâ 'abduka, wa anâ 'alâ 'ahdika wa wa'dika mastatha'tu. A'ûdzu bika min syarri mâ shana'tu. Abû'u laka bini'matika 'alayya, wa abû'u bidzanbî. Faghfirlî, fa innahu lâ yaghfirudz dzunûba illâ anta.",
              arti: 'Ya Allah, Engkau adalah Tuhanku, tidak ada Tuhan yang berhak disembah selain Engkau. Engkau telah menciptakanku dan aku adalah hamba-Mu. Aku menetapi perjanjian-Mu dan janji-Mu sesuai kemampuanku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku kepada-Mu, maka ampunilah aku. Sesungguhnya tidak ada yang dapat mengampuni dosa selain Engkau.',
              sumber: 'HR. Bukhari no. 6306',
              catatan: 'Sayyidul istighfar adalah penghulu segala istighfar — menghimpun pengakuan tauhid, syukur atas nikmat, dan taubat dengan rendah hati.'
            },
            {
              judul: 'Doa Nabi Yunus AS',
              teks: 'Laa ilaaha illaa anta, subhaanaka innii kuntu minazh zhaalimiin',
              arti: 'Tidak ada Tuhan selain Engkau, Maha Suci Engkau, sesungguhnya aku termasuk orang-orang yang zalim.',
              sumber: 'QS. Al-Anbiya: 87',
              catatan: 'Isinya pengakuan, bukan tuntutan. Mengakui keterbatasan diri di hadapan Allah menjadi jalan ketenangan saat merasa buntu.'
            }
          ],
          amalan: 'Istighfar 100x setelah Subuh dengan tenang dan dihayati; jaga satu ibadah tambahan selama 7 hari (tahajud 2 rakaat, dhuha, atau puasa Senin–Kamis — pilih satu); lakukan satu kebaikan nyata untuk orang tua atau keluarga.',
          langkah: [
            'Tunaikan satu hak orang lain yang tertunda atau hubungi mereka untuk kejelasan.',
            'Kenali satu pemicu kebiasaan kurang baik dan jauhi pemicunya hari ini.',
            'Sampaikan permintaan maaf dengan tulus kepada satu orang yang mungkin pernah terluka.',
            'Lakukan satu kebaikan kecil tanpa mengharap balasan atau pujian dari orang lain.',
            'Ambil jeda 5 menit untuk menenangkan diri sebelum bereaksi saat merasa kesal hari ini.',
            'Ucapkan terima kasih atau doakan kebaikan secara langsung untuk orang tua/orang terdekat.',
            'Tulis satu hal yang paling terasa berubah atau lebih tenang dalam hati selama 7 hari ini.'
          ],
          langkahTanpaHak: [
            'Lakukan satu kebaikan secara diam-diam untuk seseorang di sekitar Anda.',
            'Kenali satu pemicu kebiasaan kurang baik dan jauhi pemicunya hari ini.',
            'Sampaikan permintaan maaf dengan tulus kepada satu orang yang mungkin pernah terluka.',
            'Perbaiki satu ucapan atau sikap yang sering terasa berat bagi orang terdekat.',
            'Ambil jeda 5 menit untuk menenangkan diri sebelum bereaksi saat merasa kesal hari ini.',
            'Ucapkan terima kasih atau doakan kebaikan secara langsung untuk orang tua/orang terdekat.',
            'Tulis satu hal yang paling terasa berubah atau lebih tenang dalam hati selama 7 hari ini.'
          ],
          muhasabah: 'Apa yang hari ini terasa paling menenangkan atau justru paling mengganjal? · Satu emosi yang berhasil ditenangkan hari ini?',
          komitmen: [
            'Istighfar 100x setiap pagi setelah Subuh',
            'Menjaga satu ibadah tambahan selama 7 hari',
            'Menunaikan satu hak orang lain',
            'Minta maaf kepada satu orang'
          ],
          komitmenTanpaHak: [
            'Istighfar 100x setiap pagi setelah Subuh',
            'Menjaga satu ibadah tambahan selama 7 hari',
            'Berbuat baik secara diam-diam kepada satu orang',
            'Minta maaf kepada satu orang'
          ]
        },
        // ===== USAHA =====
        U1: {
          doa: [{ judul: 'Doa Dimudahkan Urusan & Usaha', teks: "Allahumma laa sahla illaa maa ja'altahu sahlaa, wa anta taj'alul hazna idzaa syi'ta sahlaa", arti: 'Ya Allah, tidak ada kemudahan kecuali yang Engkau jadikan mudah. Dan Engkau menjadikan kesedihan (kesulitan), jika Engkau kehendaki pasti akan menjadi mudah.', sumber: 'HR. Ibnu Hibban' }],
          amalan: 'Berlatih 7 hari tanpa menyalahkan keadaan luar — ganti kalimat “terbawa fakta” dengan satu pertanyaan solusi.',
          langkah: [
            'Tulis 3 hal dalam usaha yang masih berada di dalam kendali Anda sendiri.',
            'Periksa tampilan, kerapian, atau kejelasan harga produk/jasa Anda hari ini.',
            'Catat jam paling ramai dan produk yang paling sering ditanyakan pembeli.',
            'Hubungi 3 pelanggan lama hanya untuk menyapa dengan tulus dan menanyakan kabar.',
            'Minta 1 masukan jujur dari teman atau pelanggan tentang hal yang perlu ditingkatkan.',
            'Pilih 1 perbaikan kecil dari masukan tersebut dan langsung terapkan hari ini.',
            'Evaluasi catatan seminggu ini dan pilih 1 prioritas utama untuk minggu depan.'
          ],
          muhasabah: 'Hari ini energi habis memikirkan keadaan luar, atau memperbaiki hal kecil dalam kendali saya?',
          komitmen: ['Mencatat perkembangan usaha setiap hari', 'Memperbaiki satu tampilan/layanan', 'Menghubungi 3 pelanggan lama', 'Berhenti menyalahkan keadaan luar selama 7 hari']
        },
        U2: {
          doa: [{ judul: 'Doa Perlindungan dari Rasa Malas', teks: "Allahumma innii a'uudzubika minal 'ajzi wal kasal", arti: 'Ya Allah, aku berlindung kepada-Mu dari kelemahan dan kemalasan.', sumber: 'HR. Bukhari & Muslim' }],
          amalan: 'Biasakan langsung bertindak dalam 5 menit pertama untuk satu tugas penting agar tidak menunda.',
          langkah: [
            'Tulis 1 tugas usaha paling penting yang selama ini terus ditunda.',
            'Pecah tugas itu menjadi langkah 15 menit yang mudah dimulai hari ini.',
            'Kerjakan tugas usaha pertama sebelum membuka media sosial hiburan.',
            'Ganti setiap keluhan tentang usaha dengan istighfar atau ucapan syukur.',
            'Tetapkan jam mulai dan jam selesai kerja yang jelas agar tidak lelah berlebihan.',
            'Pelajari 1 tips praktis baru (15 menit) untuk meningkatkan kualitas produk/pelayanan.',
            'Catat 3 kemajuan kecil yang berhasil Anda selesaikan minggu ini.'
          ],
          muhasabah: 'Hari ini saya memilih menunda atau bersegera? · Satu kemenangan kecil apa yang patut disyukuri?',
          komitmen: ['Menyelesaikan 1 tugas penting di pagi hari', 'Mengurangi keluhan tentang usaha', 'Belajar 15 menit setiap hari tentang usaha', 'Membaca doa perlindungan dari malas tiap pagi']
        },
        U3: {
          doa: [{ judul: 'Doa Kelapangan Dada & Keberanian', teks: 'Rabbisyrah lii shadrii, wa yassir lii amrii, wahlul ‘uqdatam mil lisaanii yafqahuu qaulii', arti: 'Ya Tuhanku, lapangkanlah dadaku, mudahkanlah untukku urusanku, dan lepaskanlah kekakuan dari lidahku supaya mereka mengerti perkataanku.', sumber: 'QS. Thaha: 25–28' }],
          amalan: 'Ingat bahwa menawarkan kebaikan yang halal itu mulia — latih menenangkan Thermostat Mental saat dinilai orang.',
          langkah: [
            'Tulis 3 manfaat nyata dari produk atau jasa Anda bagi pembelinya.',
            'Susun satu kalimat perkenalan/penawaran singkat yang jujur dan tidak memaksa.',
            'Tawarkan kepada 1 orang yang paling nyaman diajak bicara hari ini.',
            'Tawarkan kepada 2 orang berikutnya dengan ramah, tanpa berharap harus langsung membeli.',
            'Berlatih menerima penolakan dengan senyum: ucapkan terima kasih dan doakan kebaikan.',
            'Perbaiki satu detail produk atau pelayanan agar rasa percaya diri meningkat.',
            'Refleksikan: apakah ketakutan yang dibayangkan di awal benar-benar terjadi?'
          ],
          muhasabah: 'Hari ini rasa malu yang memimpin, atau keberanian menawarkan yang halal?',
          komitmen: ['Menawarkan ke minimal 1 orang setiap hari', 'Menulis 3 manfaat produk/jasa saya', 'Tetap ramah saat menerima penolakan', 'Membaca doa QS. Thaha: 25–28 sebelum menawarkan']
        },
        // ===== RUMAH TANGGA =====
        R1: {
          doa: [{ judul: 'Doa Ketenangan & Kebaikan Keluarga', teks: 'Rabbanaa hab lanaa min azwaajinaa wa dzurriyyaatinaa qurrata a’yun, waj’alnaa lil muttaqiina imaamaa', arti: 'Ya Tuhan kami, anugerahkanlah kepada kami pasangan dan keturunan kami sebagai penyenang hati, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.', sumber: 'QS. Al-Furqan: 74' }],
          amalan: 'Jeda 10 detik dan tarik napas sebelum menjawab saat nada bicara di rumah mulai meninggi.',
          langkah: [
            'Amati satu pemicu paling sering membuat Anda ketus atau terpancing emosi di rumah.',
            'Latih menyapa pasangan/keluarga dengan wajah ramah saat bertemu hari ini.',
            'Saat mulai jengkel, ambil wudhu atau diam sebentar sebelum merespons.',
            'Hindari satu kebiasaan menyindir atau menggerutu sepanjang hari ini.',
            'Ucapkan satu kalimat terima kasih yang tulus kepada pasangan/anggota keluarga.',
            'Selesaikan satu kesalahpahaman kecil dengan meminta maaf lebih dulu tanpa menyalahkan.',
            'Catat perubahan suasana rumah ketika Anda memilih nada yang lebih lembut minggu ini.'
          ],
          muhasabah: 'Hari ini saya berhasil menahan berapa kali dorongan ketus atau marah?',
          komitmen: ['Jeda 10 detik sebelum merespons saat emosi', 'Menyapa keluarga dengan wajah ramah', 'Mengucapkan terima kasih tulus setiap hari', 'Membaca doa QS. Al-Furqan: 74 pagi & malam']
        },
        R2: {
          doa: [{ judul: 'Doa Kelembutan Hati & Pengampunan', teks: 'Allahummaghfir lii dzanbii, wa adzhib ghaizha qalbii, wa ajirnii minasysyaithaan', arti: 'Ya Allah, ampunilah dosaku, hilangkanlah kemarahan di hatiku, dan lindungilah aku dari gangguan setan.', sumber: 'HR. Ibnu Sunni (juga dikenal dalam doa penenang amarah)' }],
          amalan: 'Setiap kali muncul pikiran tentang kekurangan pasangan, sebutkan satu kebaikannya di dalam hati.',
          langkah: [
            'Tulis 5 kebaikan pasangan atau anggota keluarga yang selama ini jarang diucapkan.',
            'Dengarkan satu cerita pasangan hari ini tanpa menyela atau menggurui.',
            'Berlatih mengalah pada satu perkara sepele yang tidak melanggar kebenaran.',
            'Doakan kebaikan pasangan secara khusus dengan menyebut namanya dalam sujud/selepas shalat.',
            'Sampaikan satu kebutuhan atau perasaan Anda dengan kalimat tenang, bukan menyalahkan.',
            'Lepaskan satu kekecewaan lama yang sebenarnya sudah berlalu.',
            'Evaluasi: bagian mana dari ego yang paling terasa ringan saat mulai diturunkan?'
          ],
          muhasabah: 'Hari ini hati sibuk menuntut dihargai, atau belajar menghargai dan bersyukur?',
          komitmen: ['Mengingat 1 kebaikan pasangan setiap hari', 'Mendengarkan tanpa menyela', 'Mendoakan pasangan di luar shalat wajib', 'Mengalah pada perkara sepele']
        },
        R3: {
          doa: [{ judul: 'Doa Keberkahan Rumah Tangga', teks: 'Allahumma barik lanaa fiimaa razaqtanaa', arti: 'Ya Allah, berkahilah kami pada rezeki dan nikmat yang Engkau berikan kepada kami.', sumber: 'Doa keberkahan umum' }],
          amalan: 'Kerjakan satu tugas kemandirian di rumah tanpa menunggu diminta dan tanpa menggerutu.',
          langkah: [
            'Rapikan tempat tidur dan satu sudut kamar Anda sendiri hari ini.',
            'Cuci piring atau bersihkan meja makan sendiri segera setelah digunakan.',
            'Diskusikan pembagian tugas rumah tangga dengan nada santai dan adil.',
            'Bantu satu tugas rumah yang biasanya dikerjakan anggota keluarga lain.',
            'Rapikan satu area yang selama ini menumpuk (dapur, teras, atau ruang tamu).',
            'Berhenti menuding atau mengomentari pekerjaan rumah orang lain yang belum sempurna.',
            'Rayakan kecil-kecilan (minum teh/ngobrol santai) bersama keluarga atas kerja sama minggu ini.'
          ],
          muhasabah: 'Hari ini saya memilih membantu atau sibuk mengeluhkan pekerjaan yang menumpuk?',
          komitmen: ['Merapikan tempat tidur sendiri setiap pagi', 'Membantu 1 tugas rumah tanpa disuruh', 'Tidak menggerutu saat membereskan rumah', 'Berdiskusi tugas rumah dengan tenang']
        },
        // ===== ANAK =====
        N1: {
          doa: [{ judul: 'Doa Kebaikan untuk Anak & Keturunan', teks: 'Rabbanaa hab lanaa min azwaajinaa wa dzurriyyaatinaa qurrata a’yun, waj’alnaa lil muttaqiina imaamaa', arti: 'Ya Tuhan kami, anugerahkanlah kepada kami pasangan dan keturunan kami sebagai penyenang hati, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.', sumber: 'QS. Al-Furqan: 74' }],
          amalan: 'Turunkan volume suara dan sejajarkan pandangan mata saat ingin mengingatkan anak.',
          langkah: [
            'Perhatikan satu situasi yang paling sering membuat Anda marah kepada anak.',
            'Saat anak membuat kesalahan kecil, tahan suara tinggi selama 10 detik pertama.',
            'Berikan 1 pujian spesifik atas usaha atau perilaku baik anak hari ini.',
            'Sampaikan arahan dengan kalimat pendek, jelas, dan lembut tanpa bertele-tele.',
            'Jika sempat terlanjur membentak, berani meminta maaf dengan tulus kepada anak.',
            'Sebut nama anak dalam doa khusus Anda selepas shalat hari ini.',
            'Tinjau: bagaimana reaksi anak ketika diarahkan dengan suara yang lebih tenang?'
          ],
          muhasabah: 'Hari ini anak melihat wajah saya yang ramah atau yang tegang? · Satu doa baik untuk anak hari ini?',
          komitmen: ['Menjaga suara tetap tenang saat mengarahkan anak', 'Memberi 1 pujian spesifik setiap hari', 'Mendoakan anak dengan menyebut namanya', 'Meminta maaf jika terlanjur berkata keras']
        },
        N2: {
          doa: [{ judul: 'Doa Meminta Keturunan yang Taat', teks: 'Rabbij’alnii muqiimash shalaati wa min dzurriyyatii, rabbanaa wa taqabbal du’aa', arti: 'Ya Tuhanku, jadikanlah aku dan anak cucuku orang-orang yang tetap mendirikan shalat, ya Tuhan kami perkenankanlah doaku.', sumber: 'QS. Ibrahim: 40' }],
          amalan: 'Latih kemandirian anak melalui contoh nyata dan sabar saat hasilnya belum sempurna.',
          langkah: [
            'Pilih 1 kebiasaan kemandirian sederhana yang sesuai dengan usia anak.',
            'Lakukan kebiasaan itu bersama-sama dengan anak dalam suasana menyenangkan.',
            'Biarkan anak menyelesaikan tugasnya sendiri tanpa langsung Anda ambil alih.',
            'Apresiasi usahanya meskipun hasilnya belum rapi seperti orang dewasa.',
            'Buat jadwal atau pengingat visual sederhana yang disepakati bersama anak.',
            'Konsisten mengingatkan dengan senyum, bukan dengan omelan panjang.',
            'Bahas bersama anak: hal apa yang paling ia sukai dari latihan minggu ini?'
          ],
          muhasabah: 'Hari ini saya memberi ruang anak untuk belajar mandiri, atau langsung mengambil alih?',
          komitmen: ['Melatih 1 kebiasaan mandiri anak setiap hari', 'Tidak langsung mengambil alih tugas anak', 'Mengapresiasi proses walau belum rapi', 'Memberi contoh nyata terlebih dahulu']
        },
        N3: {
          doa: [{ judul: 'Doa Memohon Bimbingan & Hikmah', teks: 'Rabbanaa aatinaa mil ladunka rahmataw wa hayyi’ lanaa min amrinaa rasyadaa', arti: 'Ya Tuhan kami, berikanlah rahmat kepada kami dari sisi-Mu dan sempurnakanlah bagi kami petunjuk yang lurus dalam urusan kami.', sumber: 'QS. Al-Kahfi: 10' }],
          amalan: 'Sisihkan minimal 15 menit waktu hadir penuh tanpa HP bersama anak setiap hari.',
          langkah: [
            'Letakkan HP di ruangan lain selama 15 menit waktu khusus bersama anak hari ini.',
            'Ajak anak bercerita tentang hal paling seru atau menyedihkan di harinya.',
            'Tunjukkan satu teladan jujur atau disiplin secara terbuka di depan anak.',
            'Dengarkan pendapat anak dengan penuh perhatian tanpa memotong pembicaraan.',
            'Ajak anak melakukan satu ibadah atau kebaikan kecil bersama (mis. sedekah/doa).',
            'Tanyakan pada anak: kegiatan apa yang paling ia rindukan bersama Anda?',
            'Rencanakan 1 aktivitas sederhana tanpa layar bersama keluarga untuk akhir pekan.'
          ],
          muhasabah: 'Hari ini anak mendapat perhatian utuh dari saya, atau hanya sisa waktu di sela layar?',
          komitmen: ['15 menit hadir tanpa HP bersama anak', 'Mendengarkan cerita anak tanpa menyela', 'Melakukan 1 kebaikan kecil bersama anak', 'Menjadi teladan jujur dan disiplin']
        },
        // ===== HATI GELISAH =====
        H1: {
          doa: [{ judul: 'Doa Ketenangan Hati & Penghilang Gelisah', teks: "Allahumma innii a'uudzubika minal hammi wal hazan", arti: 'Ya Allah, aku berlindung kepada-Mu dari rasa gelisah dan sedih.', sumber: 'HR. Bukhari' }],
          amalan: 'Setiap kali pikiran khawatir muncul, ucapkan “Hasbunallah wa ni’mal wakiil” dan tarik napas perlahan.',
          langkah: [
            'Tulis semua hal yang sedang membuat Anda gelisah agar keluar dari kepala.',
            'Tandai mana yang bisa Anda kerjakan hari ini dan mana yang di luar kendali Anda.',
            'Fokus kerjakan 1 hal kecil yang berada di dalam kendali Anda hari ini.',
            'Kurangi membaca berita atau konten yang memicu rasa cemas selama sehari ini.',
            'Luangkan 5 menit duduk tenang sambil berdzikir “Subhanallah, Alhamdulillah, Allahu Akbar”.',
            'Tulis 3 nikmat sederhana yang tetap berjalan baik di hidup Anda hari ini.',
            'Evaluasi: berapa banyak kekhawatiran minggu lalu yang ternyata tidak terjadi?'
          ],
          muhasabah: 'Hari ini hati banyak mengurusi masa depan yang belum terjadi, atau mensyukuri hari ini?',
          komitmen: ['Menulis 3 nikmat sederhana setiap malam', 'Mengurangi konten pemicu cemas', 'Dzikir tenang 5 menit setiap hari', 'Membaca doa penghilang gelisah tiap pagi']
        },
        H2: {
          doa: [{ judul: 'Doa Syukur & Hati yang Lapang', teks: "Allahumma a'innii 'alaa dzikrika wa syukrika wa husni 'ibaadatik", arti: 'Ya Allah, tolonglah aku untuk selalu mengingat-Mu, bersyukur kepada-Mu, dan beribadah dengan baik kepada-Mu.', sumber: 'HR. Abu Dawud & An-Nasa’i' }],
          amalan: 'Kurangi kebiasaan membandingkan hidup sendiri dengan potongan hidup orang lain di layar.',
          langkah: [
            'Batasi atau istirahatkan diri dari media sosial yang memicu rasa minder hari ini.',
            'Tulis 3 kelebihan atau jalan hidup Anda sendiri yang patut disyukuri.',
            'Saat muncul rasa iri, langsung ucapkan “MaasyaaAllah, semoga Allah berkahi dia”.',
            'Alihkan perhatian dari pencapaian orang ke 1 kemajuan kecil diri Anda sendiri.',
            'Lakukan 1 kebaikan kecil untuk orang lain tanpa menceritakannya kepada siapa pun.',
            'Hentikan satu pembicaraan yang isinya membandingkan atau mengomentari hidup orang lain.',
            'Bandingkan diri Anda hari ini dengan diri Anda sebulan lalu — bukan dengan orang lain.'
          ],
          muhasabah: 'Hari ini saya sibuk membandingkan diri atau merawat rasa syukur atas bagian saya?',
          komitmen: ['Membatasi media sosial pemicu minder', 'Mendoakan kebaikan saat melihat nikmat orang', 'Menulis 3 hal yang disyukuri tiap hari', 'Fokus pada kemajuan diri sendiri']
        },
        H3: {
          doa: [{ judul: 'Doa Nabi Yunus AS', teks: 'Laa ilaaha illaa anta, subhaanaka innii kuntu minazh zhaalimiin', arti: 'Tidak ada Tuhan selain Engkau, Maha Suci Engkau, sesungguhnya aku termasuk orang-orang yang zalim.', sumber: 'QS. Al-Anbiya: 87' }],
          amalan: 'Ingat hadis HR. Bukhari bahwa kasih sayang Allah mengalahkan murka-Nya — fokus pada ketenangan diri sendiri.',
          langkah: [
            'Tulis ucapan atau kejadian yang masih mengganjal hati, lalu tarik napas panjang.',
            'Bedakan mana fakta objektif dan mana tafsir berlebihan yang membuat baper.',
            'Beri jarak sementara dari percakapan atau grup yang memancing sakit hati.',
            'Ganti kebiasaan memutar ulang ucapan menyakitkan dengan istighfar 33x.',
            'Doakan kebaikan singkat bagi diri sendiri dan orang yang pernah menyakiti.',
            'Lakukan satu aktivitas bermanfaat yang membuat hati terasa lebih hidup hari ini.',
            'Tulis 1 hal yang Anda sadari menjadi lebih ringan setelah belajar melepaskan.'
          ],
          muhasabah: 'Hari ini saya memilih menyimpan ucapan yang menyakitkan, atau memilih ketenangan hati saya?',
          komitmen: ['Tidak memutar ulang ucapan yang menyakitkan', 'Beristighfar saat mulai tersinggung', 'Memberi jarak dari obrolan yang memancing emosi', 'Membaca QS. Al-Anbiya: 87 saat hati sempit']
        },
        // ===== IBADAH =====
        I1: {
          doa: [{ judul: 'Doa Keteguhan Hati di Atas Agama', teks: 'Yaa muqallibal quluub, tsabbit qalbii ‘alaa diinik', arti: 'Wahai Dzat yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu.', sumber: 'HR. Tirmidzi' }],
          amalan: 'Jaga satu ibadah kecil tetapi rutin setiap hari — jangan tunggu motivasi besar.',
          langkah: [
            'Pilih 1 ibadah yang paling realistis Anda jaga tanpa bolong selama 7 hari (mis. shalat tepat waktu atau 1 halaman Al-Qur’an).',
            'Siapkan pengingat (alarm) 10 menit sebelum waktu ibadah utama.',
            'Begitu mendengar adzan, tinggalkan HP dan langsung beranjak berwudhu.',
            'Catat jam berapa Anda berhasil shalat atau membaca Al-Qur’an hari ini.',
            'Lakukan ibadah sunnah paling ringan (mis. dhuha 2 rakaat) di waktu yang paling longgar.',
            'Jika sempat terlewat satu waktu, langsung bangkit di waktu berikutnya tanpa merasa gagal total.',
            'Rayakan dengan rasa syukur atas 7 hari usaha membangun konsistensi.'
          ],
          muhasabah: 'Hari ini saya bergegas memenuhi panggilan Allah, atau masih menundanya?',
          komitmen: ['Menjaga 1 ibadah kecil tanpa bolong', 'Alarm 10 menit sebelum waktu shalat', 'Berhenti main HP saat adzan berkumandang', 'Membaca doa keteguhan hati setiap hari']
        },
        I2: {
          doa: [{ judul: 'Doa Pertolongan untuk Ibadah yang Baik', teks: "Allahumma a'innii 'alaa dzikrika wa syukrika wa husni 'ibaadatik", arti: 'Ya Allah, tolonglah aku untuk selalu mengingat-Mu, bersyukur kepada-Mu, dan beribadah dengan baik kepada-Mu.', sumber: 'HR. Abu Dawud & An-Nasa’i' }],
          amalan: 'Hadir lebih tenang 3 menit sebelum shalat — rapikan tempat, napas, dan niat.',
          langkah: [
            'Duduk diam 2 menit setelah berwudhu sebelum mulai takbiratul ihram.',
            'Coba resapi arti dari satu bacaan pendek di dalam shalat (mis. Al-Fatihah).',
            'Letakkan HP jauh dari sajadah agar tidak terdistraksi notifikasi.',
            'Shalat dengan tempo sedikit lebih pelan dan tuma’ninah pada satu waktu hari ini.',
            'Baca dzikir ringan selepas shalat tanpa langsung terburu-buru berdiri.',
            'Renungkan satu nikmat besar Allah sebelum memulai shalat Maghrib/Isya.',
            'Tulis perasaan apa yang berbeda ketika ibadah dijalani tanpa terburu-buru.'
          ],
          muhasabah: 'Hari ini shalat terasa sebagai beban yang cepat diselesaikan, atau ruang istirahat bersama Allah?',
          komitmen: ['Duduk tenang 2 menit sebelum shalat', 'Shalat tanpa notifikasi HP di dekat sajadah', 'Memperlambat tempo shalat agar tuma’ninah', 'Dzikir ringan selepas shalat wajib']
        },
        I3: {
          doa: [{ judul: 'Sayyidul Istighfar (HR. Bukhari no. 6306)', teks: "Allâhumma anta rabbî, lâ ilâha illâ anta khalaqtanî. Wa anâ 'abduka, wa anâ 'alâ 'ahdika wa wa'dika mastatha'tu. A'ûdzu bika min syarri mâ shana'tu. Abû'u laka bini'matika 'alayya, wa abû'u bidzanbî. Faghfirlî, fa innahu lâ yaghfirudz dzunûba illâ anta.", arti: 'Ya Allah, Engkau adalah Tuhanku, tidak ada Tuhan yang berhak disembah selain Engkau. Engkau telah menciptakanku dan aku adalah hamba-Mu. Aku menetapi perjanjian-Mu dan janji-Mu sesuai kemampuanku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku kepada-Mu, maka ampunilah aku. Sesungguhnya tidak ada yang dapat mengampuni dosa selain Engkau.', sumber: 'HR. Bukhari no. 6306' }],
          amalan: 'Jauhi satu pemicu kebiasaan kurang baik dan segera isi waktu kosongnya dengan amal kecil.',
          langkah: [
            'Kenali jam dan situasi apa yang paling sering memicu kebiasaan lama muncul.',
            'Ubah satu hal di lingkungan (mis. matikan notifikasi, rapikan HP di luar kamar tidur).',
            'Ganti 10 menit waktu kosong pemicu itu dengan aktivitas ringan yang baik.',
            'Jaga tidur lebih awal malam ini agar esok pagi tubuh segar untuk beribadah.',
            'Segera baca istighfar begitu terpeleset tanpa menunda atau menyalahkan diri berlebihan.',
            'Cari satu teman baik atau konten yang menguatkan semangat kebaikan Anda.',
            'Evaluasi: pemicu mana yang paling berhasil dihindari selama seminggu ini?'
          ],
          muhasabah: 'Hari ini saya berhasil menghindari pemicu kebiasaan lama? · Apa yang paling membantu saya bertahan?',
          komitmen: ['Menjauhkan 1 pemicu utama setiap hari', 'Membaca Sayyidul Istighfar pagi & petang', 'Mengisi waktu kosong dengan amal kecil', 'Tidur lebih awal untuk menjaga Subuh']
        },
        // ===== DOA =====
        D1: {
          doa: [{ judul: 'Doa Memohon Kebaikan & Ketetapan Terbaik', teks: 'Hasbunallaahu wa ni’mal wakiil', arti: 'Cukuplah Allah menjadi penolong kami dan Allah adalah sebaik-baik pelindung.', sumber: 'QS. Ali Imran: 173' }],
          amalan: 'Ganti kebiasaan mengeluh soal doa yang belum terjawab dengan ucapan syukur atas hal yang masih Allah jaga.',
          langkah: [
            'Tulis 3 doa yang dulu pernah dikabulkan Allah meski caranya berbeda dari bayangan Anda.',
            'Awali setiap doa hari ini dengan memuji Allah dan menyebutkan 1 nikmat hari ini.',
            'Tahan diri dari kalimat “percuma berdoa” atau membandingkan nasib dengan orang lain.',
            'Doakan kebaikan yang sama untuk orang lain yang sedang mengalami kesulitan serupa.',
            'Ucapkan dengan tenang: “Ya Allah, jika ini baik maka dekatkan, jika tidak maka ganti yang lebih baik.”',
            'Luangkan 5 menit berdoa di waktu yang tenang tanpa tergesa-gesa.',
            'Tulis perasaan apa yang berubah ketika Anda mulai berdoa dengan hati yang lebih pasrah.'
          ],
          muhasabah: 'Hari ini saya berdoa dengan hati yang menuntut atau dengan penuh kepercayaan kepada Allah?',
          komitmen: ['Mengawali doa dengan syukur & pujian', 'Mendoakan kebaikan untuk orang lain', 'Mengingat 3 doa yang pernah terkabul', 'Membaca Hasbunallah saat mulai kecewa']
        },
        D2: {
          doa: [{ judul: 'Doa Ilmu, Rezeki & Amal yang Diterima', teks: "Allahumma innii as'aluka 'ilman naafi'aa, wa rizqan thayyibaa, wa 'amalan mutaqabbalaa", arti: 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.', sumber: 'HR. Ibnu Majah' }],
          amalan: 'Setiap selesai berdoa, langsung kerjakan satu tindakan nyata sekecil apa pun yang sejalan dengan doa itu.',
          langkah: [
            'Tulis 1 doa utama Anda saat ini, lalu tulis 1 ikhtiar nyata yang menyertainya.',
            'Lakukan langkah kecil pertama dari ikhtiar tersebut hari ini juga.',
            'Perbaiki satu kebiasaan harian yang menghambat tercapainya doa (mis. menunda/malas).',
            'Pelajari 1 hal baru yang berguna untuk ikhtiar Anda minggu ini.',
            'Evaluasi apakah ikhtiar Anda sudah cukup konsisten atau masih setengah-setengah.',
            'Ucapkan syukur atas setiap proses kecil meski hasil akhirnya belum terlihat.',
            'Tinjau kemajuan 7 hari ini: apa saja usaha nyata yang sudah menemani doa Anda?'
          ],
          muhasabah: 'Hari ini doa saya ditemani ikhtiar nyata, atau hanya menunggu tanpa bergerak?',
          komitmen: ['Menyandingkan 1 doa dengan 1 langkah nyata', 'Tidak menunda ikhtiar kecil setiap hari', 'Belajar 1 hal pendukung ikhtiar', 'Konsisten berdoa setelah Subuh']
        },
        D3: {
          doa: [{ judul: 'Sayyidul Istighfar (HR. Bukhari no. 6306)', teks: "Allâhumma anta rabbî, lâ ilâha illâ anta khalaqtanî. Wa anâ 'abduka, wa anâ 'alâ 'ahdika wa wa'dika mastatha'tu. A'ûdzu bika min syarri mâ shana'tu. Abû'u laka bini'matika 'alayya, wa abû'u bidzanbî. Faghfirlî, fa innahu lâ yaghfirudz dzunûba illâ anta.", arti: 'Ya Allah, Engkau adalah Tuhanku, tidak ada Tuhan yang berhak disembah selain Engkau. Engkau telah menciptakanku dan aku adalah hamba-Mu. Aku menetapi perjanjian-Mu dan janji-Mu sesuai kemampuanku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku kepada-Mu, maka ampunilah aku. Sesungguhnya tidak ada yang dapat mengampuni dosa selain Engkau.', sumber: 'HR. Bukhari no. 6306' }],
          amalan: 'Bersihkan satu ganjalan hati (hak orang, hubungan, atau keluhan) dan jaga sedekah kecil.',
          langkah: [
            'Periksa diam-diam: apakah masih ada hak orang lain atau janji yang tertunda?',
            'Sapa dan doakan orang tua atau orang terdekat dengan lembut hari ini.',
            'Beristighfar 100x dengan tenang sambil menghayati maknanya.',
            'Berikan sedekah kecil sesuai kemampuan dengan niat tulus.',
            'Minta maaf atau selesaikan satu kesalahpahaman yang masih mengganjal.',
            'Coba bangun sedikit lebih awal untuk berdoa dengan khusyuk di waktu tenang.',
            'Catat rasa lega apa yang paling terasa setelah mulai merapikan ganjalan hati.'
          ],
          muhasabah: 'Apa yang paling membuat hati terasa lega atau lebih dekat dengan Allah hari ini?',
          komitmen: ['Istighfar 100x dengan tenang setiap hari', 'Menjaga kebaikan kepada orang tua/keluarga', 'Sedekah kecil sesuai kemampuan', 'Membaca Sayyidul Istighfar pagi & petang']
        },
        // ===== UTANG =====
        T1: {
          doa: [{ judul: 'Doa Perlindungan dari Lilitan Utang', teks: "Allahumma innii a'uudzubika minal hammi wal hazan, wal 'ajzi wal kasal, wal bukhli wal jubn, wa dhala'id daini wa ghalabatir rijaal", arti: 'Ya Allah, aku berlindung kepada-Mu dari gelisah dan sedih, dari lemah dan malas, dari kikir dan pengecut, serta dari lilitan utang dan tekanan orang-orang yang berkuasa.', sumber: 'HR. Bukhari', catatan: 'Rasulullah ﷺ menyebut utang satu paket dengan gelisah, malas, dan pengecut — jalan keluarnya pun satu paket: hadapi, tulis, cicil, dan berdoa.' }],
          amalan: 'Ucapkan niat sungguh-sungguh untuk melunasi utang setiap selesai berdoa.',
          langkah: [
            'Ambil kertas dan tulis semua daftar utang beserta nominal pastinya tanpa ada yang disembunyikan.',
            'Tambahkan kolom tanggal jatuh tempo di samping setiap utang.',
            'Urutkan daftar tersebut dari nominal terkecil atau yang paling mendesak.',
            'Catat seluruh pengeluaran harian hari ini agar tidak ada kebocoran baru.',
            'Tandai mana pengeluaran yang bisa dikurangi sementara untuk mempercepat pelunasan.',
            'Hitung berapa nominal cicilan paling realistis yang sanggup dimulai bulan ini.',
            'Simpan daftar tersebut di tempat yang jelas sebagai kompas pelunasan Anda.'
          ],
          muhasabah: 'Apakah setelah angka utangnya tertulis, pikiran terasa lebih jelas dibanding saat hanya dibayangkan?',
          komitmen: ['Menulis semua utang dengan angka pasti', 'Mencatat pengeluaran harian', 'Menetapkan prioritas cicilan pertama', 'Membaca doa perlindungan dari utang tiap pagi']
        },
        T2: {
          doa: [{ judul: 'Doa Kelapangan Dada & Kemudahan Bicara', teks: 'Rabbisyrah lii shadrii, wa yassir lii amrii, wahlul ‘uqdatam mil lisaanii yafqahuu qaulii', arti: 'Ya Tuhanku, lapangkanlah dadaku, mudahkanlah untukku urusanku, dan lepaskanlah kekakuan dari lidahku supaya mereka mengerti perkataanku.', sumber: 'QS. Thaha: 25–28' }],
          amalan: 'Ganti kebiasaan menghindar dengan pesan pendek yang jujur dan sopan.',
          langkah: [
            'Pilih 1 pemberi utang yang selama ini paling membuat Anda cemas atau menghindar.',
            'Tulis draf pesan singkat berisi permohonan maaf, kondisi jujur, dan niat melunasi.',
            'Kirim pesan tersebut dengan sopan tanpa membuat alasan yang tidak sesuai kenyataan.',
            'Siapkan angka kemampuan bayar yang benar-benar bisa Anda tepati (meski kecil).',
            'Tetap balas pesan atau telepon masuk dengan tenang dan rendah hati.',
            'Ucapkan terima kasih kepada pemberi utang atas kesabaran atau waktu yang diberikan.',
            'Evaluasi: berapa banyak beban cemas yang berkurang setelah Anda berani berkomunikasi jujur?'
          ],
          muhasabah: 'Hari ini saya memilih menghindar karena malu, atau menghadapi dengan jujur?',
          komitmen: ['Berhenti menghindar dari pemberi utang', 'Mengirim kabar jujur dan sopan', 'Hanya menjanjikan nominal yang sanggup ditepati', 'Membaca doa QS. Thaha: 25–28 sebelum bicara']
        },
        T3: {
          doa: [{ judul: 'Doa Kecukupan Rezeki Halal', teks: "Allahummak-finii bihalaalika 'an haraamik, wa aghninii bifadhlika 'amman siwaak", arti: 'Ya Allah, cukupkanlah aku dengan yang halal dari-Mu sehingga aku tidak butuh yang haram, dan kayakanlah aku dengan karunia-Mu sehingga aku tidak butuh selain-Mu.', sumber: 'HR. Tirmidzi' }],
          amalan: 'Hentikan penambahan utang konsumtif baru dan jaga kedisiplinan pos anggaran.',
          langkah: [
            'Buat janji pada diri sendiri: tidak menambah utang konsumtif baru selama 7 hari ini.',
            'Pisahkan uang masuk menjadi 2 bagian: kebutuhan pokok dan alokasi cicilan/tabungan.',
            'Catat setiap rupiah keluar hari ini tanpa kecuali.',
            'Tahan 1 keinginan belanja non-kebutuhan dan alihkan uangnya ke pos pelunasan.',
            'Cari 1 ide tambahan pemasukan kecil yang halal dan bisa langsung dikerjakan.',
            'Periksa barang yang tidak terpakai di rumah yang barangkali bisa dijual secara halal.',
            'Tinjau ulang pos anggaran minggu ini agar bulan depan tidak terjadi gali lubang tutup lubang.'
          ],
          muhasabah: 'Hari ini saya berhasil menahan utang baru dan pengeluaran yang tidak mendesak?',
          komitmen: ['Tidak menambah utang konsumtif baru', 'Memisahkan pos kebutuhan pokok & cicilan', 'Mencatat semua pengeluaran setiap hari', 'Membaca doa kecukupan rezeki setiap pagi']
        }
      };
      const LANGKAH_LIST = [
        { nomor: 1, nama: 'Mengenali', keterangan: 'Melihat pola diri sendiri dengan jujur. Di langkah ini yang penting sadar, bukan sempurna.' },
        { nomor: 2, nama: 'Mengganti', keterangan: 'Kebiasaan lama mulai diganti dengan yang baru, diulang setiap hari.' },
        { nomor: 3, nama: 'Menguatkan', keterangan: 'Tetap jalan saat keadaan tidak enak, saat capek dan saat ada yang menyinggung.' },
        { nomor: 4, nama: 'Menjaga', keterangan: 'Sudah mulai jadi bagian dari diri, tidak perlu diawasi terus.' }
      ];

      function getLangkahInfo(journey) {
        const nomor = Math.min(4, Math.max(1, Number(journey?.langkah) || 1));
        return LANGKAH_LIST[nomor - 1];
      }

            function getCapaianPekan(journey) {
        const selesai = countCompleted(journey);
        const total = getTotalPekan(journey);
        const target = Math.ceil(total * 0.7);
        return {
          selesai,
          total,
          target,
          persen: total ? Math.round((selesai / total) * 100) : 0,
          layakNaik: selesai >= target
        };
      }
      const ITEM_KEYS = ['doa', 'langkah', 'amalan', 'muhasabah'];
      const ITEM_LABELS = {
        doa: 'Doa pagi',
        langkah: 'Tugas pekan ini',
        amalan: 'Amalan kebiasaan',
        muhasabah: 'Muhasabah malam'
      };
      const ITEM_ICONS = {
        doa: ICONS.sunrise,
        langkah: ICONS.trending,
        amalan: ICONS.heart,
        muhasabah: ICONS.moonStar
      };
      const TUGAS_TAMBAHAN = {
        2: [
          { key: 'ganti1', label: 'Jauhi pemicu', isi: 'Jauhi satu pemicu kebiasaan lama hari ini. Satu saja, yang paling sering menjatuhkan.' },
          { key: 'ganti2', label: 'Ganti reaksi', isi: 'Saat reaksi lama mau keluar, ganti dengan reaksi baru. Sekali saja hari ini sudah cukup.' }
        ],
        3: [
          { key: 'kuat1', label: 'Tetap jalan saat tidak enak', isi: 'Kerjakan tugas pekan ini justru saat capek, kesal, atau keadaan tidak mendukung.' },
          { key: 'kuat2', label: 'Kebaikan untuk orang lain', isi: 'Lakukan satu kebaikan nyata untuk satu orang hari ini, tanpa mengharap balasan.' }
        ],
        4: [
          { key: 'jaga1', label: 'Tanpa diingatkan', isi: 'Kerjakan tugas pekan ini sebelum diingatkan siapa pun, termasuk sebelum membuka aplikasi ini.' },
          { key: 'jaga2', label: 'Tularkan ke orang lain', isi: 'Ajak, ingatkan, atau bantu satu orang lain melakukan kebaikan yang sama.' }
        ]
      };

      function getItemPekan(journey) {
        const nomor = getLangkahInfo(journey).nomor;
        const dasar = ITEM_KEYS.map((key) => ({ key, label: ITEM_LABELS[key], isi: null }));
        const tambahan = [];
        for (let n = 2; n <= nomor; n++) {
          (TUGAS_TAMBAHAN[n] || []).forEach((t) => tambahan.push(t));
        }
        return [...dasar, ...tambahan];
      }

      function getTotalPekan(journey) {
        return getItemPekan(journey).length * 7;
      }
      // App State
      const state = {
        dark: false,
        view: 'resah', // resah | cabang | tanya | cermin | gerbang | jeda | program | ukur | hasil_ukur
        ukurTab: 'sukses', // sukses | gagal | thermostat | kemandirian | sifat20 | fakta
        riwayat: [],   // array of { id, data }
        activeId: null,
        draftResah: 'ekonomi',
        draftCabang: '',
        draftJawaban: {},
        qIndex: 0,
        privateNote: '',
        activeDay: 1,
        copied: false,
        copiedUkur: false,
        alert: null,
        modal: null,
        refleksiResah: '',
        refleksiBerat: '',
        asesmen: {
          profil: { nama: '', alamat: '', hp: '' },
          skor: {},       // { "sukses:0": 8, ... }
          terbawaFakta: [], // array of indices
          updatedAt: null
        },
        // Private notes for Kemaksiatan (NEVER saved to localStorage or copied)
        dosaBesar: ['', '', ''],
        dosaKecil: ['', '', '']
      };

      // Helpers
      function escapeHtml(str) {
        return String(str ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#039;');
      }

      function formatDate(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return String(iso);
        return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      }

      function getLocalDayStart(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
      }

      function getUnlockedDay(journey) {
        if (!journey?.tanggalMulai) return 1;
               const start = getLocalDayStart(journey.mulaiPekan || journey.tanggalMulai);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const diffDays = Math.floor((today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
        return Math.min(7, Math.max(1, diffDays + 1));
      }

      function getUnlockDateForDay(journey, dayNum) {
       const start = getLocalDayStart(journey.mulaiPekan || journey.tanggalMulai);
        start.setDate(start.getDate() + (dayNum - 1));
        return formatDate(start.toISOString());
      }

      function getBranchLabel(id) {
        return CABANG_LIST.find((c) => c.id === id)?.label || id;
      }

      function getActiveRecord() {
        if (!state.activeId) return null;
        return state.riwayat.find((r) => r.id === state.activeId) || null;
      }

      function getActiveJourney() {
        return getActiveRecord()?.data || null;
      }

     function countCompleted(journey) {
  if (!journey?.checklist) return 0;
  const sah = new Set(getItemPekan(journey).map((item) => item.key));
  let total = 0;
  for (let d = 1; d <= 7; d++) {
    const arr = journey.checklist[String(d)];
    if (!Array.isArray(arr)) continue;
    const unik = new Set(arr.filter((k) => sah.has(k)));
    total += unik.size;
  }
  return total;
}
function isDayDone(journey, dayNum) {
  const done = journey?.checklist?.[String(dayNum)] || [];
  return getItemPekan(journey).every((item) => done.includes(item.key));
}
function getStepsForJourney(journey) {
  const prog = PROGRAM[journey?.cabang];
  if (!prog) return [];
  if (journey.cabang === 'E' && journey.jawaban?.q2 === 'Tidak ada' && prog.langkahTanpaHak) {
    return prog.langkahTanpaHak;
  }
  return prog.langkah;
}

function getKomitmenForJourney(journey) {
  const prog = PROGRAM[journey?.cabang];
  if (!prog) return [];
  if (journey.cabang === 'E' && journey.jawaban?.q2 === 'Tidak ada' && prog.komitmenTanpaHak) {
    return prog.komitmenTanpaHak;
  }
  return prog.komitmen;
}

      function generateId() {
        return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
      }

      // Flatten items of an assessment module
      function getModulItems(mod) {
        if (mod.groups) {
          const out = [];
          mod.groups.forEach((g, gi) => {
            g.items.forEach((label, ii) => {
              out.push({ key: `${mod.id}:${gi}:${ii}`, label, group: g.title });
            });
          });
          return out;
        }
        return mod.items.map((label, ii) => ({ key: `${mod.id}:${ii}`, label, group: null }));
      }

      function getModulStats(mod) {
        const items = getModulItems(mod);
        const answered = items.filter((it) => typeof state.asesmen.skor[it.key] === 'number');
        const total = items.length;
        const count = answered.length;
        const avg = count > 0
          ? answered.reduce((sum, it) => sum + state.asesmen.skor[it.key], 0) / count
          : 0;
        return { total, count, avg, items, answered };
      }

      function getTotalAsesmenProgress() {
        let total = 0;
        let done = 0;
        UKUR_MODUL.forEach((m) => {
          const s = getModulStats(m);
          total += s.total;
          done += s.count;
        });
        return { total, done };
      }

      // Persistence
      function loadFromStorage() {
        try {
          const savedTheme = localStorage.getItem(THEME_KEY);
          if (savedTheme === 'dark') {
            state.dark = true;
            document.body.classList.add('theme-dark');
          }

          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              state.riwayat = sanitizeStoredRiwayat(parsed)
                .sort((a, b) => String(b.data.tanggalMulai).localeCompare(String(a.data.tanggalMulai)));
              if (state.riwayat.length > 0) {
                state.activeId = state.riwayat[0].id;
              }
            }
          }

          const rawAsesmen = localStorage.getItem(ASESMEN_KEY);
          if (rawAsesmen) {
            const parsedA = JSON.parse(rawAsesmen);
            const sanitizedAsesmen = sanitizeStoredAsesmen(parsedA);
            if (sanitizedAsesmen) state.asesmen = sanitizedAsesmen;
          }
        } catch {
          setAlert('warn', 'Penyimpanan browser tidak tersedia saat ini. Progres hanya akan tersimpan selama halaman terbuka.');
        }
      }

      function persistRiwayat(nextRiwayat) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRiwayat));
          state.riwayat = nextRiwayat;
          syncToSheet();
          return true;
        } catch {
          setAlert('error', 'Perubahan gagal disimpan ke penyimpanan browser. Pastikan ruang penyimpanan tidak penuh atau mode privat tidak memblokir penyimpanan.');
          return false;
        }
      }

      function persistAsesmen() {
        try {
          state.asesmen.updatedAt = new Date().toISOString();
          localStorage.setItem(ASESMEN_KEY, JSON.stringify(state.asesmen));
          syncToSheet();
          if (state.alert?.type === 'error') clearAlert();
          return true;
        } catch {
          setAlert('error', 'Skor alat ukur gagal disimpan ke penyimpanan browser.');
          return false;
        }
      }

    const PRIVATE_BACKUP_KEYS = new Set(['dosabesar', 'dosakecil', 'privatenote']);
const PRESERVE_NULL_KEYS = new Set(['tugasMentor', 'pengajuanNaik']);

function sanitizeForBackup(value, depth = 0) {
  if (depth > 8) return null;
  if (typeof value === 'string') return value.slice(0, 10000);
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'boolean') return value;
  if (value === null) return null;
  if (Array.isArray(value)) {
    return value.slice(0, 1000).map((item) => sanitizeForBackup(item, depth + 1)).filter((item) => item !== undefined);
  }
  if (typeof value === 'object') {
    const clean = {};
    Object.entries(value).slice(0, 500).forEach(([key, item]) => {
      if (PRIVATE_BACKUP_KEYS.has(key.toLowerCase().replace(/[_\s-]/g, ''))) return;
      const sanitized = sanitizeForBackup(item, depth + 1);
      if (sanitized !== undefined && (sanitized !== null || PRESERVE_NULL_KEYS.has(key))) {
        clean[key.slice(0, 100)] = sanitized;
      }
    });
    return clean;
  }
  return undefined;
}

      function sanitizeStoredAsesmen(value) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
        const clean = sanitizeForBackup(value);
        const skor = clean?.skor && typeof clean.skor === 'object' && !Array.isArray(clean.skor) ? clean.skor : {};
        Object.keys(skor).forEach((key) => {
          if (typeof skor[key] !== 'number' || skor[key] < 0 || skor[key] > 10) delete skor[key];
        });
        return {
          profil: {
            nama: typeof clean?.profil?.nama === 'string' ? clean.profil.nama : '',
            alamat: typeof clean?.profil?.alamat === 'string' ? clean.profil.alamat : '',
            hp: typeof clean?.profil?.hp === 'string' ? clean.profil.hp : ''
          },
          skor,
          terbawaFakta: Array.isArray(clean?.terbawaFakta) ? clean.terbawaFakta.filter((i) => Number.isInteger(i) && i >= 0 && i < 6).slice(0, 6) : [],
          updatedAt: typeof clean?.updatedAt === 'string' ? clean.updatedAt : null
        };
      }

      function sanitizeStoredRiwayat(value) {
        if (!Array.isArray(value)) return [];
        return value.slice(0, 500).filter((item) => {
          return item && typeof item === 'object' && typeof item.id === 'string' && item.data &&
            typeof item.data === 'object' && typeof item.data.cabang === 'string' &&
            item.data.jawaban && typeof item.data.jawaban === 'object';
        }).map((item) => ({ id: item.id.slice(0, 200), data: sanitizeForBackup(item.data) }))
          .filter((item) => item.data && typeof item.data === 'object');
      }

         function backupControls() {
        const sesi = getSession();
        return `
          <div class="card no-print backup-controls">
            <strong>Backup data</strong>
            <p class="text-sm muted" style="margin:6px 0 10px">
              ${sesi
                ? `Masuk sebagai <strong>${escapeHtml(sesi.hp)}</strong>. Data tersimpan online.`
                : 'Belum masuk. Data hanya tersimpan di HP ini.'}
            </p>
            <div class="btn-row">
              ${sesi
                ? `<button type="button" class="btn btn-outline" data-logout>Keluar / Ganti Akun</button>`
                : `<button type="button" class="btn btn-outline" data-logout>Masuk / Daftar</button>`}
              <button type="button" class="btn btn-outline" data-export-backup>Export Backup (JSON)</button>
              <button type="button" class="btn btn-outline" data-import-backup>Import Backup (JSON)</button>
              <input class="backup-file-input" type="file" accept="application/json,.json" data-backup-file hidden>
            </div>
          </div>
        `;
      }

      function exportBackup() {
        const backup = {
          version: 1,
          exportedAt: new Date().toISOString(),
          asesmen: sanitizeForBackup(state.asesmen),
          riwayat: sanitizeForBackup(state.riwayat)
        };
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `alat-ukur-kesuksesan-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      }

      async function importBackup(file) {
        try {
          if (!file || file.size > 5 * 1024 * 1024) throw new Error('Ukuran file backup tidak valid.');
          const parsed = JSON.parse(await file.text());
          if (!parsed || parsed.version !== 1 || typeof parsed !== 'object') throw new Error('Format backup tidak didukung.');
          const asesmen = sanitizeStoredAsesmen(parsed.asesmen);
          const riwayat = sanitizeStoredRiwayat(parsed.riwayat);
          if (!asesmen && !Array.isArray(parsed.riwayat)) throw new Error('Backup tidak memiliki data yang valid.');
          if (asesmen) {
            state.asesmen = asesmen;
            persistAsesmen();
          }
          if (Array.isArray(parsed.riwayat)) {
            persistRiwayat(riwayat);
            state.activeId = riwayat[0]?.id || null;
          }
          setAlert('success', 'Backup berhasil diimpor.');
          render();
        } catch (error) {
          setAlert('error', error instanceof Error ? error.message : 'Backup gagal diimpor.');
        }
      }

      function bindBackupControls(container) {
                container.querySelectorAll('[data-logout]').forEach((button) => {
          button.addEventListener('click', logoutAkun);
        });
          container.querySelectorAll('[data-export-backup]').forEach((button) => {
          button.addEventListener('click', exportBackup);
        });
        container.querySelectorAll('[data-import-backup]').forEach((button) => {
          button.addEventListener('click', () => button.closest('.backup-controls')?.querySelector('[data-backup-file]')?.click());
        });
        container.querySelectorAll('[data-backup-file]').forEach((input) => {
          input.addEventListener('change', () => {
            if (input.files?.[0]) importBackup(input.files[0]);
            input.value = '';
          });
        });
      }

      function setAlert(type, text) {
        state.alert = text ? { type, text } : null;
        renderAlert();
      }

      function clearAlert() {
        if (state.alert) {
          state.alert = null;
          renderAlert();
        }
      }

      // Analysis builder (keeps ALL relevant points, no truncation)
      function buildHasilBacaan(cabang, jawaban) {
        const str = (k) => (typeof jawaban?.[k] === 'string' ? jawaban[k] : '');
        const arr = (k) => (Array.isArray(jawaban?.[k]) ? jawaban[k] : []);
        const lines = [];

        if (cabang === 'A') {
          lines.push('Yang terlihat bukan sekadar soal uang. Ada kebiasaan yang ikut belanja setiap bulan — dan pelan-pelan menguras yang sebenarnya cukup.');
          if (str('q0').includes('gengsi')) {
            lines.push('Gengsi itu mahal. Barang yang dibeli karena malu tidak punya, harganya bukan di labelnya, tapi di hati yang pulang dengan sesak.');
          } else if (str('q0').includes('Tidak tahu')) {
            lines.push('Uang yang tidak pernah dicatat itu seperti ember yang bocor tanpa terlihat retaknya. Langkah pertama yang perlu dilakukan: melihat dulu ke mana perginya.');
          } else if (str('q0').includes('Membantu')) {
            lines.push('Hati yang suka membantu itu mulia. Tapi membantu sampai diri sendiri keteteran adalah tanda memberi yang perlu diimbangi dengan menjaga diri dulu.');
          } else {
            lines.push('Jajan dan keinginan sesaat itu kecil-kecil, tapi datang tiap hari. Yang kecil tapi terus-menerus, itulah yang paling menguras.');
          }
          if (str('q1') === 'Sering') {
            lines.push('Membeli barang karena malu tidak punya menunjukkan adanya tekanan dari lingkungan. Menyadarinya sekarang adalah langkah awal untuk bebas dari tekanan itu.');
          } else if (str('q1') === 'Kadang-kadang') {
            lines.push('Rasa malu sesekali itu wajar sebagai manusia. Kuncinya adalah berani memberi jeda sejenak sebelum memutuskan membeli.');
          } else if (str('q1')) {
            lines.push('Anda sudah cukup kuat menahan pembelian karena gengsi. Tinggal fokus merapikan catatan pengeluaran harian yang kecil-kecil.');
          }
          if (str('q2').includes('Ingin juga')) {
            lines.push('Rasa ingin yang muncul setiap melihat teman membeli sesuatu itu bukan salah. Yang perlu dilatih adalah jeda — memberi kesempatan pada kebutuhan untuk bicara sebelum keinginan.');
          } else if (str('q2').includes('Kesal')) {
            lines.push('Kesal pada keadaan sendiri adalah tanda hati sedang lelah membandingkan. Memberi ruang untuk bersyukur pelan-pelan membantu hati lebih lapang.');
          } else if (str('q2').includes('menahan diri')) {
            lines.push('Usaha Anda menahan diri saat melihat barang baru sudah menjadi modal yang baik. Teruskan dengan mencatat setiap keberhasilan kecil.');
          }
          lines.push('Rezeki yang ada sebenarnya bisa dicukupkan untuk yang butuh. Tugas kita sekarang: memantaskan diri mengelolanya — pelan-pelan, satu hari satu langkah.');
        } else if (cabang === 'B') {
          lines.push('Penghasilan kecil itu nyata, dan tidak perlu disangkal. Namun sering kali yang perlu ditumbuhkan lebih dulu adalah keberanian untuk memulai dari yang kecil.');
          if (str('q0').includes('Belum')) {
            lines.push('Rasa malu itu wajar, tapi kadang menjaga terlalu ketat — sampai peluang rezeki yang halal pun belum berani diketuk.');
          } else if (str('q0').includes('Pernah')) {
            lines.push('Berhenti di tengah jalan bukan kegagalan. Itu tanda langkahnya butuh ritme yang dijaga dengan kebiasaan kecil.');
          } else {
            lines.push('Sedang mencoba tapi belum ada hasil justru tanda pintu sudah diketuk. Tinggal dijaga ikhtiarnya sambil mengevaluasi caranya.');
          }
          if (str('q1').includes('modal besar')) {
            lines.push('Menunggu modal besar sambil melewatkan yang kecil terasa seperti menunggu hujan deras sambil membiarkan ladang kering.');
          } else if (str('q1').includes('Malu')) {
            lines.push('Malu dilihat orang adalah kekhawatiran yang berat di awal. Padahal orang yang sibuk dengan hidupnya sendiri biasanya cepat lupa.');
          } else if (str('q1').includes('Takut rugi')) {
            lines.push('Takut rugi itu wajar. Mulai dari skala paling kecil membuat risiko tetap terkendali dan mudah dipelajari.');
          } else {
            lines.push('Bakat sering kali tumbuh seiring proses setelah berani mulai. Yang perlu hadir duluan adalah langkah pertamanya.');
          }
          if (str('q2').includes('gengsi')) {
            lines.push('Gengsi pada pekerjaan halal bisa menjadi penghalang yang tidak terlihat. Selama halal dan bermartabat, langkah kecil pun bernilai mulia.');
          } else if (str('q2').includes('Ragu-ragu')) {
            lines.push('Ragu itu wajar saat menghadapi pilihan baru. Coba pertimbangkan dari sisi keberkahan dan apakah itu bisa menjadi batu loncatan.');
          } else if (str('q2').includes('Ambil saja')) {
            lines.push('Kesiapan Anda mengambil peluang yang penting halal adalah mentalitas yang kuat. Tinggal merapikan arah dan konsistensinya.');
          }
          lines.push('Allah tidak menilai besar kecilnya pintu, melainkan ketulusan ikhtiar kita. Mulai dari yang kecil, dari yang halal, dari yang bisa dilakukan hari ini.');
        } else if (cabang === 'C') {
          lines.push('Sepinya dagangan terasa di dompet, dan sering juga menguras energi di hati — di situlah perlu dijaga agar tidak ikut melemahkan langkah.');
          if (str('q0').includes('lesu')) {
            lines.push('Boleh jadi ekonomi memang sedang lesu. Namun terlalu lama fokus pada hal yang di luar kendali tanpa sadar menguras energi untuk memperbaiki apa yang masih bisa kita jangkau.');
          } else if (str('q0').includes('Harga naik')) {
            lines.push('Harga naik adalah kenyataan. Menjadikannya pengingat untuk beradaptasi jauh lebih ringan daripada terus mengulangnya menjadi beban pikiran.');
          } else if (str('q0').includes('kurang berusaha')) {
            lines.push('Mengakui bagian yang masih bisa diperbaiki adalah kejujuran yang menyehatkan. Dari situ, langkah perbaikan jadi lebih terarah.');
          } else {
            lines.push('Ingin berhenti adalah tanda hati sedang lelah, bukan tanda usaha sudah selesai. Istirahat sejenak boleh, menyerah jangan dulu.');
          }
          if (str('q1').includes('Hampir tiap hari')) {
            lines.push('Saat usaha sedang sepi, wajar ingin berbagi beban. Namun mengulang keluhan hampir tiap hari sering membuat hati makin terasa berat sebelum sempat melangkah.');
          } else if (str('q1').includes('Kadang-kadang')) {
            lines.push('Mengeluh sesekali itu manusiawi. Perlahan latih diri mengganti keluhan dengan doa pendek atau mencari satu solusi kecil.');
          } else if (str('q1')) {
            lines.push('Kemampuan Anda menahan keluhan di tengah sepi adalah modal ketenangan yang sangat berharga.');
          }
          if (str('q2').includes('Cemberut')) {
            lines.push('Pembeli yang datang sedikit adalah tamu yang patut disambut baik. Wajah yang ramah membantu menjaga pintu rezeki tetap hangat.');
          } else if (str('q2').includes('menggerutu')) {
            lines.push('Rasa menggerutu memang tidak selalu terlihat pembeli, tetapi terasa beratnya di dada sendiri. Menenangkannya membantu Anda tetap kuat.');
          } else {
            lines.push('Tetap ramah dan mendoakan di tengah sepi adalah tanda hati yang lapang. Pertahankan — itu modal pelayanan yang besar.');
          }
          lines.push('Bukan berarti menyangkal kenyataan sepi, melainkan memantaskan diri: wajah yang cerah, hati yang tenang, dan pelayanan yang terus diperbaiki.');
        } else if (cabang === 'D') {
          lines.push('Utang itu bebannya bukan cuma di kantong, tapi juga di tidur dan di dada. Mengakuinya dengan jujur adalah langkah pertama yang paling berat — sekaligus paling penting.');
          if (str('q0').includes('Bank')) {
            lines.push('Utang ke lembaga keuangan ada aturannya dan ada jalur komunikasinya — hadapi secara tertulis, terukur, dan tenang.');
          } else if (str('q0').includes('Orang')) {
            lines.push('Utang ke orang perorangan membawa beban ganda: uang dan hubungan baik. Menjaga komunikasi yang jujur membantu merawat keduanya.');
          } else if (str('q0').includes('Campuran')) {
            lines.push('Karena sumber utangnya campuran, Anda perlu memetakan prioritasnya satu per satu supaya tidak terasa seperti kabut yang menumpuk.');
          }
          if (str('q1').includes('takut')) {
            lines.push('Angka yang ditakuti justru yang paling perlu ditulis. Utang yang belum ditulis sering terasa lebih besar di pikiran daripada aslinya.');
          } else if (str('q1').includes('kepikiran')) {
            lines.push('Belum kepikiran menulisnya itu wajar. Begitu ditulis, utang berubah dari bayangan menakutkan menjadi daftar yang bisa dicicil.');
          } else {
            lines.push('Sudah menulis semua utang dengan jelas adalah keberanian besar. Banyak orang tertahan sebelum sampai di tahap ini.');
          }
          if (str('q2').includes('Menghindar')) {
            lines.push('Menghindar hanya menunda masalah dan menambah cemas. Pemberi utang yang diajak bicara jujur sering kali jauh lebih memahami daripada yang kita bayangkan.');
          } else if (str('q2').includes('Kesal')) {
            lines.push('Merasa kesal saat ditagih itu tanda beban sedang terasa sempit. Tagihan tidak hilang karena kesal, namun pelan-pelan ringan saat mulai dihadapi.');
          } else if (str('q2').includes('komunikasi baik')) {
            lines.push('Menjaga komunikasi baik dengan pemberi utang sudah meringankan separuh beban mental Anda. Teruskan kejujuran ini.');
          }
          lines.push('Rasulullah ﷺ menyebut utang dalam satu paket dengan gelisah, malas, dan pengecut — artinya jalan keluarnya juga satu paket: tulis, hadapi, cicil, dan berdoa.');
        } else if (cabang === 'E') {
          lines.push('Kalau usaha dan doa sudah berjalan tetapi seperti ada yang menahan, barangkali ada hal di dalam diri atau hubungan yang perlu ikut dirapikan.');
          if (str('q0').includes('dosa')) {
            lines.push('Kebiasaan kurang baik yang terus diulang sering membuat hati terasa berat dan sulit tenang. Menyadarinya adalah awal yang baik untuk perlahan memperbaiki diri dan memohon ampun kepada Allah.');
          } else if (str('q0').includes('hubungan')) {
            lines.push('Hubungan yang kurang harmonis dengan orang tua atau pasangan bisa membebani ketenangan hati dan langkah kita. Perlahan memperbaiki komunikasi dan memohon ridha mereka sangat berarti.');
          } else if (str('q0').includes('mengeluh')) {
            lines.push('Saat sedang terhimpit, wajar sekali hati ingin mengeluh. Namun keluhan yang terus dipelihara sering membuat dada semakin sempit. Sabar bukan berarti diam atau tidak boleh sedih — melainkan tetap melangkah perlahan sambil berharap pertolongan Allah (QS. Al-Baqarah: 155–156).');
          } else {
            lines.push('Belum tahu penghalangnya memang membuat gelisah. Namun rasa gelisah itu tanda hati masih peduli dan ingin berbenah — tinggal diarahkan menjadi muhasabah yang tenang.');
          }
          const gejala = arr('q1');
          if (gejala.length >= 3) {
            lines.push('Berbagai rasa berat yang sering muncul akhir-akhir ini (' + gejala.join(', ') + ') bukan vonis. Anggap itu peta yang menunjukkan bagian hati mana yang paling perlu ditenangkan dulu.');
          } else if (gejala.length > 0) {
            lines.push('Perasaan yang sedang sering muncul (' + gejala.join(', ') + ') layak dikenali tanpa menyalahkan diri. Mengenali pemicunya membuat hati lebih siap mengelolanya.');
          }
          if (str('q2') === 'Ada') {
            lines.push('Hak orang lain yang belum ditunaikan memang sering mengganjal hati. Menyelesaikannya pelan-pelan dapat membawa kelegaan yang besar.');
          } else if (str('q2') === 'Ragu-ragu') {
            lines.push('Rasa ragu itu tanda hati masih menimbang dengan hati-hati. Jika memang ada hak orang lain yang perlu diselesaikan, memastikannya akan membuat hati lebih ringan.');
          } else if (str('q2') === 'Tidak ada') {
            lines.push('Alhamdulillah, tidak adanya tanggungan hak orang lain yang mengganjal membuat Anda bisa lebih fokus menenangkan hati dan memperbaiki kualitas ibadah.');
          }
          lines.push('Rahmat Allah itu dekat — lebih dekat dari yang kita kira. Tugas kita adalah terus berbenah dengan lembut dan jujur, satu langkah kecil setiap hari.');
        } else {
          // Generik berbasis jawaban untuk seluruh cabang topik baru (tanpa pemotongan)
          const qs = PERTANYAAN[cabang] || [];
          const labelCabang = getBranchLabel(cabang);
          lines.push('Dari jawaban Anda pada kondisi “' + labelCabang + '”, berikut cermin sederhana yang bisa dijadikan titik mulai:');
          qs.forEach((qObj, idx) => {
            const ans = jawaban?.['q' + idx];
            if (!ans || (Array.isArray(ans) && ans.length === 0)) return;
            const ansText = Array.isArray(ans) ? ans.join(', ') : String(ans);
            lines.push('Pada bagian “' + qObj.q + '”, jawaban Anda (“' + ansText + '”) menunjukkan area yang paling layak diberi perhatian dengan lembut dan bertahap.');
          });
          lines.push('Tidak ada yang perlu dipaksakan sekaligus. Mulai dari satu langkah kecil yang paling realistis hari ini, jaga ketenangan hati, dan libatkan Allah dalam setiap ikhtiar.');
        }

        return lines;
      }

      // Summary Texts
    function buildSummaryText(journey) {
  if (!journey) return '';
  const lines = [];
  lines.push('*ALAT UKUR KESUKSESAN — Memantaskan Diri*');
  lines.push(`Mulai: ${formatDate(journey.tanggalMulai)}`);
  lines.push(`Kesulitan paling terasa: ${getBranchLabel(journey.cabang)}`);
  lines.push('');
  (PERTANYAAN[journey.cabang] || []).forEach((q, idx) => {
    const ans = journey.jawaban?.[`q${idx}`];
    lines.push(`- ${q.q}`);
    lines.push(`  Jawaban: ${Array.isArray(ans) ? ans.join(', ') : (ans || '-')}`);
  });
  lines.push('');
  lines.push(`Komitmen: ${journey.komitmen || '-'}`);
  lines.push(`Progres Langkah ${getLangkahInfo(journey).nomor} (${getLangkahInfo(journey).nama}): ${countCompleted(journey)}/${getTotalPekan(journey)} selesai`);
  if (journey.tindakLanjut) {
    lines.push(`Setelah sepekan — resah: ${journey.tindakLanjut.resah}`);
    lines.push(`Checklist paling berat: ${journey.tindakLanjut.berat}`);
  }
  lines.push('');
  lines.push('— Dibuat dengan Alat Ukur Kesuksesan oleh KaffahMedia');
  return lines.join('\n');
}

function copyToClipboard(text, flagKey, buttonEl) {
  const finish = (ok) => {
    state[flagKey] = ok;
    if (buttonEl) {
      const labelAsli = buttonEl.dataset.labelAsli || buttonEl.innerHTML;
      buttonEl.dataset.labelAsli = labelAsli;
      buttonEl.innerHTML = ok ? `${ICONS.check} Tersalin!` : 'Gagal menyalin';
      setTimeout(() => {
        state[flagKey] = false;
        if (buttonEl.isConnected) buttonEl.innerHTML = labelAsli;
      }, 2500);
      return;
    }
    render();
    setTimeout(() => {
      state[flagKey] = false;
      render();
    }, 2500);
  };
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(() => finish(true)).catch(() => fallbackCopy(text, finish));
  } else {
    fallbackCopy(text, finish);
  }
}

function finishQuestions() {
  const nowIso = new Date().toISOString();
  const newJourney = {
    cabang: state.draftCabang,
    jawaban: { ...state.draftJawaban },
    komitmen: '',
    checklist: {},
    tanggalMulai: nowIso,
    updatedAt: nowIso,
    langkah: 1,
    pekan: 1,
    mulaiPekan: nowIso,
    riwayatPekan: [],
    tugasMentor: null,
    pengajuanNaik: null
  };
  const newId = generateId();
  const nextList = [{ id: newId, data: newJourney }, ...state.riwayat];
  const ok = persistRiwayat(nextList);
  state.activeId = newId;
  if (!ok) {
    state.riwayat = nextList;
  } else {
    clearAlert();
  }
  state.activeDay = 1;
  state.refleksiResah = '';
  state.refleksiBerat = '';
  goTo('cermin');
}
function buildAsesmenSummaryText() {
  const lines = [];
  lines.push('*HASIL ALAT UKUR KESUKSESAN — LENGKAP*');
  if (state.asesmen.profil.nama) lines.push(`Nama: ${state.asesmen.profil.nama}`);
  if (state.asesmen.profil.alamat) lines.push(`Alamat: ${state.asesmen.profil.alamat}`);
  if (state.asesmen.profil.hp) lines.push(`HP: ${state.asesmen.profil.hp}`);
  if (state.asesmen.updatedAt) lines.push(`Diperbarui: ${formatDate(state.asesmen.updatedAt)}`);
  lines.push('');
  UKUR_MODUL.forEach((mod) => {
    const st = getModulStats(mod);
    const avgStr = st.count > 0 ? st.avg.toFixed(1) : '-';
    const ket = mod.direction === 'higher_better' ? '10 terbaik' : '1 terbaik';
    lines.push(`*${mod.title}* (${st.count}/${st.total} diisi · rata-rata: ${avgStr}/10 · ${ket})`);
    const top = [...st.items]
      .filter((it) => typeof state.asesmen.skor[it.key] === 'number')
      .sort((a, b) => mod.direction === 'higher_better'
        ? state.asesmen.skor[a.key] - state.asesmen.skor[b.key]
        : state.asesmen.skor[b.key] - state.asesmen.skor[a.key])
      .slice(0, 3);
    if (top.length > 0) {
      lines.push('  Prioritas perbaikan: ' + top.map((it) => `${it.label} (${state.asesmen.skor[it.key]})`).join(', '));
    }
    lines.push('');
  });
  const faktaDipilih = state.asesmen.terbawaFakta.map((i) => TERBAWA_FAKTA_ITEMS[i]).filter(Boolean);
  lines.push(`*Terbawa Fakta*: ${faktaDipilih.length > 0 ? faktaDipilih.join(', ') : 'Tidak ada yang dipilih'}`);
  lines.push('');
  lines.push('(Catatan muhasabah dosa tidak ikut disalin demi privasi Anda.)');
  lines.push('— Dibuat dengan Alat Ukur Kesuksesan oleh KaffahMedia');
  return lines.join('\n');
}

function fallbackCopy(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.classList.add('clipboard-proxy');
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  cb(ok);
}

function goTo(viewName) {
  state.view = viewName;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startNewJourney(resahId) {
  state.draftResah = (typeof resahId === 'string' && resahId) ? resahId : 'ekonomi';
  state.draftCabang = '';
  state.draftJawaban = {};
  state.qIndex = 0;
  state.privateNote = '';
  clearAlert();
  goTo('cabang');
}

function pickBranch(cabangId) {
  state.draftCabang = cabangId;
  state.draftJawaban = {};
  state.qIndex = 0;
  state.privateNote = '';
  goTo('tanya');
}

function updateActiveJourney(updater, successMessage) {
  const record = getActiveRecord();
  if (!record) return false;
  const updatedData = { ...updater(record.data), updatedAt: new Date().toISOString() };
  const nextList = state.riwayat.map((item) => item.id === record.id ? { ...item, data: updatedData } : item);
  const ok = persistRiwayat(nextList);
  if (ok) {
    if (successMessage) {
      setAlert('info', successMessage);
    } else if (state.alert?.type === 'error') {
      clearAlert();
    }
  }
  render();
  return ok;
}

function openJourney(id) {
  const found = state.riwayat.find((r) => r.id === id);
  if (!found) return;
  state.activeId = found.id;
  clearAlert();
  if (found.data.gerbang?.status === 'ragu') {
    goTo('jeda');
  } else if (found.data.gerbang?.status === 'yakin') {
    const unlocked = getUnlockedDay(found.data);
    let targetDay = 1;
    while (targetDay < unlocked && isDayDone(found.data, targetDay)) {
      targetDay += 1;
    }
    state.activeDay = targetDay;
    goTo('program');
  } else {
    goTo('cermin');
  }
}

function confirmDelete(id) {
  state.modal = { type: 'delete', id };
  renderModal();
}

function confirmResetAsesmen() {
  state.modal = { type: 'reset_asesmen' };
  renderModal();
}

function closeModal() {
  state.modal = null;
  renderModal();
}

function executeDelete(id) {
  const nextList = state.riwayat.filter((r) => r.id !== id);
  const ok = persistRiwayat(nextList);
  state.modal = null;
  if (ok) {
    clearAlert();
    if (state.activeId === id) {
      state.activeId = nextList.length > 0 ? nextList[0].id : null;
      state.view = 'resah';
    }
  }
  renderModal();
  render();
}
function executeResetAsesmen() {
  state.asesmen = {
    profil: { nama: '', alamat: '', hp: '' },
    skor: {},
    terbawaFakta: [],
    updatedAt: new Date().toISOString()
  };
  state.dosaBesar = ['', '', ''];
  state.dosaKecil = ['', '', ''];
  try {
    localStorage.setItem(ASESMEN_KEY, JSON.stringify(state.asesmen));
    syncToSheet();
    clearAlert();
  } catch {
    setAlert('error', 'Gagal menghapus data alat ukur dari browser.');
  }
  state.modal = null;
  renderModal();
  render();
}

      // Renderers
      function renderHeader() {
        const themeBtn = document.getElementById('btn-theme');
        themeBtn.innerHTML = state.dark ? ICONS.sun : ICONS.moon;
        themeBtn.setAttribute('aria-label', state.dark ? 'Mode terang' : 'Mode gelap');

        const navUkur = document.getElementById('nav-ukur');
        const navProgram = document.getElementById('nav-program');
        const isUkur = state.view === 'ukur' || state.view === 'hasil_ukur';
        navUkur.classList.toggle('active', isUkur);
        navProgram.classList.toggle('active', !isUkur);

        const progWrap = document.getElementById('header-progress');
        const progFill = document.getElementById('header-progress-fill');

        if (state.view === 'tanya' && state.draftCabang) {
          const totalQ = PERTANYAAN[state.draftCabang].length + (state.draftCabang === 'E' ? 1 : 0);
          const pct = Math.round(((state.qIndex + 1) / totalQ) * 100);
          progWrap.hidden = false;
          setProgress(progFill, pct);
        } else if (state.view === 'program') {
          const j = getActiveJourney();
          if (j) {
           const pct = Math.round((countCompleted(j) / getTotalPekan(j)) * 100);
            progWrap.hidden = false;
            setProgress(progFill, pct);
          } else {
            progWrap.hidden = true;
          }
        } else if (state.view === 'ukur') {
          const { total, done } = getTotalAsesmenProgress();
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          progWrap.hidden = false;
          setProgress(progFill, pct);
        } else {
          progWrap.hidden = true;
        }
      }

      function renderAlert() {
        const slot = document.getElementById('alert-slot');
        if (!state.alert) {
          slot.innerHTML = '';
          return;
        }
        const cls = state.alert.type === 'error' ? 'alert-error' : state.alert.type === 'warn' ? 'alert-warn' : 'alert-info';
        slot.innerHTML = `
          <div class="alert ${cls}" role="alert">
            <span>${escapeHtml(state.alert.text)}</span>
            <button type="button" class="alert-close" id="btn-close-alert" aria-label="Tutup pesan">&times;</button>
          </div>
        `;
        document.getElementById('btn-close-alert').addEventListener('click', clearAlert);
      }

      function renderModal() {
        const slot = document.getElementById('modal-slot');
        if (!state.modal) {
          slot.innerHTML = '';
          return;
        }
        if (state.modal.type === 'delete') {
          const target = state.riwayat.find((r) => r.id === state.modal.id);
          const label = target ? getBranchLabel(target.data.cabang) : 'perjalanan ini';
          slot.innerHTML = `
            <div class="modal-backdrop" id="modal-backdrop">
              <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-title-id">
                <h2 class="modal-title" id="modal-title-id">Hapus perjalanan ini?</h2>
                <p class="modal-desc">
                  Riwayat <strong>${escapeHtml(label)}</strong> beserta centang 7 hari dan refleksinya akan dihapus dari browser ini dan tidak bisa dikembalikan.
                </p>
                <div class="modal-actions">
                  <button type="button" class="btn btn-outline btn-sm" id="modal-cancel">Batal</button>
                  <button type="button" class="btn btn-primary btn-sm inline-df9e460372" id="modal-confirm">Ya, hapus</button>
                </div>
              </div>
            </div>
          `;
          document.getElementById('modal-cancel').addEventListener('click', closeModal);
          document.getElementById('modal-confirm').addEventListener('click', () => executeDelete(state.modal.id));
        } else if (state.modal.type === 'reset_asesmen') {
          slot.innerHTML = `
            <div class="modal-backdrop" id="modal-backdrop">
              <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-title-id">
                <h2 class="modal-title" id="modal-title-id">Ulangi semua skor alat ukur?</h2>
                <p class="modal-desc">
                  Semua skor skala 1–10, profil identitas, dan centang Terbawa Fakta akan dikosongkan dari browser ini.
                </p>
                <div class="modal-actions">
                  <button type="button" class="btn btn-outline btn-sm" id="modal-cancel">Batal</button>
                  <button type="button" class="btn btn-primary btn-sm inline-df9e460372" id="modal-confirm">Ya, kosongkan</button>
                </div>
              </div>
            </div>
          `;
          document.getElementById('modal-cancel').addEventListener('click', closeModal);
          document.getElementById('modal-confirm').addEventListener('click', executeResetAsesmen);
        }
        document.getElementById('modal-backdrop').addEventListener('click', (e) => {
          if (e.target.id === 'modal-backdrop') closeModal();
        });
      }

      function getPageTitle() {
        switch (state.view) {
          case 'resah': return 'Apa yang paling Anda resahkan atau inginkan saat ini?';
          case 'cabang': return (RESAH_LIST.find((r) => r.id === state.draftResah)?.subTitle) || 'Pilih situasi yang paling terasa saat ini:';
          case 'tanya': {
            const list = PERTANYAAN[state.draftCabang] || [];
            if (state.draftCabang === 'E' && state.qIndex === list.length) {
              return 'Satu bagian terakhir, khusus untuk Anda';
            }
            return `Pertanyaan ${state.qIndex + 1} dari ${list.length}`;
          }
          case 'cermin': return 'Hasil bacaan';
          case 'gerbang': return 'Berhenti Dulu. Jujur Dulu.';
          case 'jeda': return 'Baik. Berhenti di Sini Dulu.';
          case 'program': return 'Program 4 Langkah';
          case 'ukur': return 'Alat Ukur Kesuksesan — Lengkap';
          case 'hasil_ukur': return 'Ringkasan Skor Alat Ukur';
          default: return '';
        }
      }

      // ============================================================
      // HOME / RESAH
      // ============================================================
      function renderResah(container) {
        const active = getActiveJourney();
        const activeId = state.activeId;
        const doneCount = countCompleted(active);
        const otherHistory = state.riwayat.filter((r) => r.id !== activeId);
        const asesmenProg = getTotalAsesmenProgress();

        let html = '<div class="section-stack">';

        // Entry cards to Alat Ukur Lengkap (6 halaman docx) & Program 4 Langkah
        html += `
          <div class="mode-switch">
            <button type="button" class="mode-card primary" id="card-open-ukur">
              <div class="mode-card-title">${ICONS.sliders} Alat Ukur Lengkap (6 Bagian)</div>
              <div class="mode-card-desc">
                Karakter Sukses, Karakter Gagal, Thermostat Mental, Kemandirian, Sifat 20, Terbawa Fakta &amp; Muhasabah Dosa.
                <strong class="inline-f66ea48f1c">${asesmenProg.done}/${asesmenProg.total} indikator sudah diisi</strong>
              </div>
            </button>
            <button type="button" class="mode-card" id="card-open-hasil">
              <div class="mode-card-title">${ICONS.listChecks} Lihat Hasil Skor</div>
              <div class="mode-card-desc">
                Pantau rata-rata tiap bagian, prioritas perbaikan utama, salin ringkasan, atau cetak laporan untuk muhasabah pribadi.
              </div>
            </button>
          </div>
        `;

        if (active && PROGRAM[active.cabang]) {
          const btnText = active.gerbang?.status === 'ragu'
            ? 'Kembali ke layar jeda'
            : active.gerbang?.status === 'yakin'
              ? 'Lanjutkan program'
              : 'Lanjutkan perjalanan';
          html += `
            <div class="card-primary">
              <div class="inline-13783f24c9">Perjalanan Program 4 Langkah sedang berjalan</div>
              <div class="wrap-anywhere inline-926d085946">${escapeHtml(getBranchLabel(active.cabang))}</div>
              <div class="text-sm muted inline-ba3d84055f">Mulai ${escapeHtml(formatDate(active.tanggalMulai))} · ${doneCount} dari 42langkah selesai</div>
              ${active.komitmen ? `<div class="inline-beb759bead">Komitmen: <span class="text-primary">${escapeHtml(active.komitmen)}</span></div>` : ''}
              <div class="btn-row inline-0cf8f93b0e">
                <button type="button" class="btn btn-primary" id="btn-continue-active">${btnText} ${ICONS.arrowRight}</button>
                <button type="button" class="btn btn-outline" id="btn-new-journey">${ICONS.rotate} Mulai perjalanan baru</button>
                <button type="button" class="btn btn-danger-outline" id="btn-delete-active">${ICONS.trash} Hapus</button>
              </div>
            </div>
          `;
        }

        html += '<div class="list-stack">';
        RESAH_LIST.forEach((item) => {
          if (item.aktif) {
            html += `
              <button type="button" class="option-card" data-resah="${item.id}">
                <span class="wrap-anywhere">${escapeHtml(item.label)}</span>
                <span class="text-primary inline-f38a951c89">${ICONS.arrowRight}</span>
              </button>
            `;
          } else {
            html += `
              <div class="option-card-disabled" aria-disabled="true">
                <span class="wrap-anywhere">${escapeHtml(item.label)}</span>
                <span class="badge-soon">${ICONS.lock} Segera hadir</span>
              </div>
            `;
          }
        });
        html += '</div>';

        if (otherHistory.length > 0) {
          html += `
            <div class="card">
              <h2 class="font-display inline-9fe11fb9da">Perjalanan sebelumnya</h2>
              <div class="list-stack inline-9cc337615c">
                ${otherHistory.map((item) => {
                  const prog = countCompleted(item.data);
                  return `
                    <div class="history-item">
                      <div class="history-info">
                        <div class="wrap-anywhere inline-1c070fa7e3">${escapeHtml(getBranchLabel(item.data.cabang))}</div>
                        <div class="text-xs muted inline-ef44021827">${escapeHtml(formatDate(item.data.tanggalMulai))} · ${prog}/42selesai</div>
                      </div>
                      <div class="history-actions">
                        <button type="button" class="btn btn-outline btn-sm" data-open-history="${escapeHtml(item.id)}">${ICONS.folderOpen} Buka</button>
                        <button type="button" class="icon-btn inline-f0b0d35f15" data-delete-history="${escapeHtml(item.id)}" aria-label="Hapus perjalanan ini">${ICONS.trash}</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }

        html += '</div>';
        container.innerHTML = html;

        document.getElementById('card-open-ukur').addEventListener('click', () => goTo('ukur'));
        document.getElementById('card-open-hasil').addEventListener('click', () => goTo('hasil_ukur'));

        const btnContinue = document.getElementById('btn-continue-active');
        if (btnContinue) btnContinue.addEventListener('click', () => openJourney(activeId));
        const btnNew = document.getElementById('btn-new-journey');
        if (btnNew) btnNew.addEventListener('click', startNewJourney);
        const btnDel = document.getElementById('btn-delete-active');
        if (btnDel) btnDel.addEventListener('click', () => confirmDelete(activeId));

        container.querySelectorAll('[data-resah]').forEach((btn) => {
          btn.addEventListener('click', () => startNewJourney(btn.getAttribute('data-resah')));
        });
        container.querySelectorAll('[data-open-history]').forEach((btn) => {
          btn.addEventListener('click', () => openJourney(btn.getAttribute('data-open-history')));
        });
        container.querySelectorAll('[data-delete-history]').forEach((btn) => {
          btn.addEventListener('click', () => confirmDelete(btn.getAttribute('data-delete-history')));
        });
      }

      // ============================================================
      // ALAT UKUR LENGKAP (6 HALAMAN DARI .DOCX)
      // ============================================================
      function renderUkur(container) {
        const tabs = [
          ...UKUR_MODUL.map((m) => {
            const st = getModulStats(m);
            return { id: m.id, label: m.shortLabel, badge: `${st.count}/${st.total}` };
          }),
          { id: 'fakta', label: 'Fakta & Dosa', badge: `${state.asesmen.terbawaFakta.length}/6` }
        ];

        const { total, done } = getTotalAsesmenProgress();

        let html = '<div class="section-stack">';

        // Identitas opsional
        html += `
          <div class="card">
            <div class="inline-4226cbf9aa">Identitas Diri <span class="muted inline-be39d6e21a">(opsional, hanya tersimpan di browser Anda)</span></div>
            <div class="field-grid">
              <div>
                <label class="field-label" for="prof-nama">Nama</label>
                <input type="text" class="input-text" id="prof-nama" placeholder="Nama lengkap" value="${escapeHtml(state.asesmen.profil.nama)}">
              </div>
              <div>
                <label class="field-label" for="prof-alamat">Alamat</label>
                <input type="text" class="input-text" id="prof-alamat" placeholder="Kota / alamat" value="${escapeHtml(state.asesmen.profil.alamat)}">
              </div>
              <div>
                <label class="field-label" for="prof-hp">HP</label>
                <input type="text" class="input-text" id="prof-hp" placeholder="08..." value="${escapeHtml(state.asesmen.profil.hp)}">
              </div>
            </div>
          </div>
        `;

        // Tabs
        html += `
          <div class="tab-row" role="tablist" aria-label="Bagian alat ukur">
            ${tabs.map((t) => `
              <button type="button" role="tab" aria-selected="${state.ukurTab === t.id}" class="tab-pill ${state.ukurTab === t.id ? 'active' : ''}" data-ukur-tab="${t.id}">
                ${escapeHtml(t.label)} <span class="inline-791b5b264f">(${t.badge})</span>
              </button>
            `).join('')}
          </div>
        `;

        if (state.ukurTab === 'fakta') {
          html += `
            <div class="card-lg section-stack">
              <div>
                <h2 class="font-display inline-6fbc6a2327">Terbawa Fakta</h2>
                <p class="muted text-sm inline-04cdf78d3c">Apakah Anda termasuk yang sering terbawa kalimat-kalimat berikut? Centang yang terasa dekat dengan keseharian Anda.</p>
              </div>
              <div class="list-stack">
                ${TERBAWA_FAKTA_ITEMS.map((item, idx) => {
                  const checked = state.asesmen.terbawaFakta.includes(idx);
                  return `
                    <button type="button" class="quiz-option ${checked ? 'selected' : ''}" aria-pressed="${checked}" data-fakta-idx="${idx}">
                      <span class="check-circle">${checked ? ICONS.check : ''}</span>
                      <span>${escapeHtml(item)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              <p class="callout-primary text-sm">
                Rezeki sudah dijamin Allah sesuai kadar, ikhtiar, dan kepantasan kita (akar kata <em>razaqa</em> bermakna pemberian). Daripada habis tenaga meratapi keadaan di luar kendali, fokuslah memantaskan diri hari demi hari.
              </p>

              <div class="divider inline-b166fa93fc"></div>

              <div>
                <h2 class="font-display inline-6fbc6a2327">Muhasabah Dosa / Kemaksiatan</h2>
                <p class="muted text-sm inline-04cdf78d3c">
                  Ruang refleksi pribadi. <strong>Tulisan di bawah ini TIDAK disimpan ke browser dan TIDAK ikut tersalin</strong> di ringkasan mana pun.
                </p>
              </div>
              <div>
                <div class="sub-heading">Perbuatan besar yang sedang ingin dihentikan</div>
                <div class="list-stack">
                  ${[0, 1, 2].map((i) => `
                    <input type="text" class="input-text" data-dosa-besar="${i}" placeholder="${i + 1}. (Opsional — hanya untuk diri sendiri)" value="${escapeHtml(state.dosaBesar[i])}">
                  `).join('')}
                </div>
              </div>
              <div>
                <div class="sub-heading">Kebiasaan kecil yang sedang ingin dihentikan</div>
                <div class="list-stack">
                  ${[0, 1, 2].map((i) => `
                    <input type="text" class="input-text" data-dosa-kecil="${i}" placeholder="${i + 1}. (Opsional — hanya untuk diri sendiri)" value="${escapeHtml(state.dosaKecil[i])}">
                  `).join('')}
                </div>
              </div>
            </div>
          `;
        } else {
          const mod = UKUR_MODUL.find((m) => m.id === state.ukurTab);
          if (mod) {
            html += `<div class="card-lg section-stack">`;
            html += `
              <div>
                <h2 class="font-display inline-6fbc6a2327">${escapeHtml(mod.title)}</h2>
                <p class="muted text-sm inline-04cdf78d3c">${escapeHtml(mod.note)}</p>
              </div>
            `;
            if (mod.dalil) {
              html += `<p class="callout-accent text-sm">${escapeHtml(mod.dalil)}</p>`;
            }
            if (mod.groups) {
              mod.groups.forEach((g, gi) => {
                html += `<div>`;
                html += `<div class="sub-heading">${escapeHtml(g.title)}</div>`;
                html += `<div class="list-stack">`;
                g.items.forEach((label, ii) => {
                  const key = `${mod.id}:${gi}:${ii}`;
                  const val = state.asesmen.skor[key];
                  html += renderScaleItem(key, `${ii + 1}. ${label}`, val, mod.direction);
                });
                html += `</div></div>`;
              });
            } else {
              html += `<div class="list-stack">`;
              mod.items.forEach((label, ii) => {
                const key = `${mod.id}:${ii}`;
                const val = state.asesmen.skor[key];
                html += renderScaleItem(key, `${ii + 1}. ${label}`, val, mod.direction);
              });
              html += `</div>`;
            }
            if (mod.catatan) {
              html += `<p class="callout-primary text-sm">${escapeHtml(mod.catatan)}</p>`;
            }
            html += `</div>`;
          }
        }

        // Bottom nav
        const tabIds = tabs.map((t) => t.id);
        const curIdx = tabIds.indexOf(state.ukurTab);
        html += `
          <div class="btn-between no-print">
            <button type="button" class="btn btn-outline" id="btn-ukur-prev" ${curIdx <= 0 ? 'disabled' : ''}>${ICONS.chevronLeft} Bagian sebelumnya</button>
            ${curIdx < tabIds.length - 1
              ? `<button type="button" class="btn btn-primary" id="btn-ukur-next">Bagian berikutnya ${ICONS.arrowRight}</button>`
              : `<button type="button" class="btn btn-primary" id="btn-ukur-finish">Lihat Ringkasan Skor ${ICONS.arrowRight}</button>`}
          </div>
          <div class="btn-row no-print inline-0869e5ef73">
           <span class="text-xs muted">Total progres alat ukur: <strong id="ukur-total-progress">${done}/${total}</strong> indikator terisi</span>
            <div class="btn-row">
              <button type="button" class="btn btn-outline btn-sm" id="btn-ukur-hasil">${ICONS.listChecks} Ringkasan Skor</button>
              <button type="button" class="btn btn-danger-outline btn-sm" id="btn-ukur-reset">${ICONS.trash} Ulangi</button>
            </div>
          </div>
        `;

        html += '</div>';
        container.innerHTML = html;

        // Bind profile inputs
        ['nama', 'alamat', 'hp'].forEach((field) => {
          const el = document.getElementById(`prof-${field}`);
          if (el) {
            el.addEventListener('change', (e) => {
              state.asesmen.profil[field] = e.target.value;
              persistAsesmen();
            });
          }
        });

        // Bind tabs
        container.querySelectorAll('[data-ukur-tab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.ukurTab = btn.getAttribute('data-ukur-tab');
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
        });

        // Bind scale buttons
        container.querySelectorAll('[data-score-key]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-score-key');
            const val = Number(btn.getAttribute('data-score-val'));
            state.asesmen.skor[key] = val;
            persistAsesmen();
            renderHeader();
            // Lightweight DOM update for active state inside the same item
            const parent = btn.closest('.scale-item');
            if (parent) {
              const dir = parent.getAttribute('data-direction');
              const isWarn = dir === 'lower_better' && val >= 7;
              parent.querySelectorAll('.scale-btn').forEach((b) => {
                b.classList.remove('selected', 'selected-warn');
                b.setAttribute('aria-pressed', 'false');
              });
              btn.classList.add(isWarn ? 'selected-warn' : 'selected');
              btn.setAttribute('aria-pressed', 'true');
              const valBadge = parent.querySelector('.scale-item-val');
              if (valBadge) valBadge.textContent = `Skor: ${val}`;
            }
            // Update tab badge counts
            const mod = UKUR_MODUL.find((m) => m.id === state.ukurTab);
            if (mod) {
              const st = getModulStats(mod);
              const tabBtn = container.querySelector(`[data-ukur-tab="${mod.id}"] span`);
              if (tabBtn) tabBtn.textContent = `(${st.count}/${st.total})`;
            }
            const { total: t2, done: d2 } = getTotalAsesmenProgress();
           const footerCount = document.getElementById('ukur-total-progress');
if (footerCount) footerCount.textContent = `${d2}/${t2}`;
          });
        });

        // Bind Terbawa Fakta
        container.querySelectorAll('[data-fakta-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-fakta-idx'));
            const prev = state.asesmen.terbawaFakta;
            state.asesmen.terbawaFakta = prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx];
            persistAsesmen();
            renderUkur(container);
          });
        });

        // Bind private Kemaksiatan inputs (memory only!)
        container.querySelectorAll('[data-dosa-besar]').forEach((inp) => {
          inp.addEventListener('input', (e) => {
            state.dosaBesar[Number(inp.getAttribute('data-dosa-besar'))] = e.target.value;
          });
        });
        container.querySelectorAll('[data-dosa-kecil]').forEach((inp) => {
          inp.addEventListener('input', (e) => {
            state.dosaKecil[Number(inp.getAttribute('data-dosa-kecil'))] = e.target.value;
          });
        });

        const btnPrev = document.getElementById('btn-ukur-prev');
        if (btnPrev) {
          btnPrev.addEventListener('click', () => {
            if (curIdx > 0) {
              state.ukurTab = tabIds[curIdx - 1];
              render();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          });
        }
        const btnNext = document.getElementById('btn-ukur-next');
        if (btnNext) {
          btnNext.addEventListener('click', () => {
            if (curIdx < tabIds.length - 1) {
              state.ukurTab = tabIds[curIdx + 1];
              render();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          });
        }
        const btnFinish = document.getElementById('btn-ukur-finish');
        if (btnFinish) btnFinish.addEventListener('click', () => goTo('hasil_ukur'));
        document.getElementById('btn-ukur-hasil').addEventListener('click', () => goTo('hasil_ukur'));
        document.getElementById('btn-ukur-reset').addEventListener('click', confirmResetAsesmen);
      }

      function renderScaleItem(key, label, value, direction) {
        const hasVal = typeof value === 'number';
        const btns = [];
        for (let n = 1; n <= 10; n++) {
          const isSel = hasVal && value === n;
          const selCls = isSel ? (direction === 'lower_better' && n >= 7 ? 'selected-warn' : 'selected') : '';
          btns.push(`<button type="button" class="scale-btn ${selCls}" data-score-key="${key}" data-score-val="${n}" aria-pressed="${isSel}">${n}</button>`);
        }
        return `
          <div class="scale-item" data-direction="${direction}">
            <div class="scale-item-head">
              <span class="scale-item-label">${escapeHtml(label)}</span>
              <span class="scale-item-val">${hasVal ? `Skor: ${value}` : 'Belum diisi'}</span>
            </div>
            <div class="scale-buttons">${btns.join('')}</div>
          </div>
        `;
      }

      // ============================================================
      // HASIL ALAT UKUR LENGKAP
      // ============================================================
      function renderHasilUkur(container) {
        const summary = buildAsesmenSummaryText();
        const faktaDipilih = state.asesmen.terbawaFakta.map((i) => TERBAWA_FAKTA_ITEMS[i]).filter(Boolean);

        let html = '<div class="section-stack">';

        html += `
          <div class="score-grid">
            ${UKUR_MODUL.map((mod) => {
              const st = getModulStats(mod);
              const avgStr = st.count > 0 ? st.avg.toFixed(1) : '-';
              const pct = st.count > 0 ? Math.round((st.avg / 10) * 100) : 0;
              const isLower = mod.direction === 'lower_better';
              let barCls = '';
              if (st.count > 0) {
                if (isLower) {
                  if (st.avg >= 7) barCls = 'danger';
                  else if (st.avg >= 4.5) barCls = 'warn';
                } else {
                  if (st.avg <= 4) barCls = 'danger';
                  else if (st.avg <= 6.5) barCls = 'warn';
                }
              }
              const priorities = [...st.items]
                .filter((it) => typeof state.asesmen.skor[it.key] === 'number')
                .sort((a, b) => isLower
                  ? state.asesmen.skor[b.key] - state.asesmen.skor[a.key]
                  : state.asesmen.skor[a.key] - state.asesmen.skor[b.key])
                .slice(0, 3);
              return `
                <div class="score-card">
                  <div class="score-card-top">
                    <strong class="inline-b9289ed497">${escapeHtml(mod.title)}</strong>
                    <span class="text-primary inline-327eeaf745">${avgStr}/10</span>
                  </div>
                  <div class="score-bar-track"><div class="score-bar-fill ${barCls} progress-pct-${pct}"></div></div>
                  <div class="text-xs muted">${st.count}/${st.total} indikator diisi · ${isLower ? 'Skala 1 lebih baik' : 'Skala 10 lebih baik'}</div>
                  ${priorities.length > 0 ? `
                    <div class="text-xs inline-592f022c1f">
                      <strong>Prioritas dibenahi:</strong> ${priorities.map((p) => `${escapeHtml(p.label)} (${state.asesmen.skor[p.key]})`).join(', ')}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
            <div class="score-card">
              <div class="score-card-top">
                <strong class="inline-b9289ed497">Terbawa Fakta</strong>
                <span class="text-primary inline-327eeaf745">${faktaDipilih.length}/6</span>
              </div>
              <div class="score-bar-track"><div class="score-bar-fill ${faktaDipilih.length >= 4 ? 'danger' : (faktaDipilih.length >= 2 ? 'warn' : '')} progress-pct-${Math.round((faktaDipilih.length / 6) * 100)}" ></div></div>
              <div class="text-xs muted">
                ${faktaDipilih.length > 0 ? escapeHtml(faktaDipilih.join(', ')) : 'Belum ada kalimat fakta yang dicentang.'}
              </div>
            </div>
          </div>
        `;

        html += `
          <div class="card">
            <h2 class="font-display inline-81c78a0e6c">
              <span class="text-primary">${ICONS.listChecks}</span> Ringkasan teks alat ukur
            </h2>
            <textarea class="textarea textarea-mono inline-21d8fb5d75" readonly rows="10" aria-label="Ringkasan alat ukur">${escapeHtml(summary)}</textarea>
            <div class="btn-row no-print inline-9cc337615c">
              <button type="button" class="btn btn-primary" id="btn-copy-ukur">
                ${state.copiedUkur ? ICONS.check : ICONS.copy} ${state.copiedUkur ? 'Tersalin!' : 'Salin ringkasan'}
              </button>
              <button type="button" class="btn btn-outline" id="btn-print-ukur">${ICONS.printer} Cetak / Simpan PDF</button>
              <button type="button" class="btn btn-outline" id="btn-back-ukur">${ICONS.chevronLeft} Edit skor</button>
              <button type="button" class="btn btn-outline" id="btn-hasil-to-program">Lanjut Program 4 Langkah ${ICONS.arrowRight}</button>
            </div>
          </div>
        `;

        html += backupControls();
        html += '</div>';
        container.innerHTML = html;
        bindBackupControls(container);

      document.getElementById('btn-copy-ukur').addEventListener('click', (e) => copyToClipboard(summary, 'copiedUkur', e.currentTarget));
        document.getElementById('btn-print-ukur').addEventListener('click', () => window.print());
        document.getElementById('btn-back-ukur').addEventListener('click', () => goTo('ukur'));
        document.getElementById('btn-hasil-to-program').addEventListener('click', () => {
          if (state.activeId) openJourney(state.activeId);
          else goTo('resah');
        });
      }

      // ============================================================
      // Program 4 Langkah VIEWS
      // ============================================================
      function renderCabang(container) {
        container.innerHTML = `
          <div class="section-stack">
            <p class="callout-primary">
              Kita urai pelan-pelan. Tidak ada jawaban yang salah. Pilih yang paling mirip keadaan Anda sebenarnya, bukan yang seharusnya.
            </p>
            <div class="list-stack">
              ${CABANG_LIST.filter((c) => (c.resah || 'ekonomi') === state.draftResah).map((c) => `
                <button type="button" class="branch-btn" data-branch="${c.id}">
                  <span class="branch-letter">${escapeHtml(c.kode || c.id)}</span>
                  <span class="wrap-anywhere">${escapeHtml(c.label)}</span>
                </button>
              `).join('')}
            </div>
            <div>
              <button type="button" class="btn btn-outline" id="btn-back-resah">${ICONS.chevronLeft} Kembali</button>
            </div>
          </div>
        `;
        container.querySelectorAll('[data-branch]').forEach((btn) => {
          btn.addEventListener('click', () => pickBranch(btn.getAttribute('data-branch')));
        });
        document.getElementById('btn-back-resah').addEventListener('click', () => goTo('resah'));
      }

      function renderTanya(container) {
        const list = PERTANYAAN[state.draftCabang] || [];
        const total = list.length + (state.draftCabang === 'E' ? 1 : 0);
        const isPrivateStep = state.draftCabang === 'E' && state.qIndex === list.length;

        if (isPrivateStep) {
          container.innerHTML = `
            <div class="section-stack">
              <div class="card-lg">
                <p class="font-display inline-3143a2214a">
                  Bagian ini hanya untuk Anda sendiri. Adakah perbuatan atau kebiasaan yang sedang sulit dihentikan? Tulis untuk diri sendiri.
                </p>
                <textarea class="textarea inline-0cf8f93b0e" id="private-note" rows="4" placeholder="Tulis di sini… (boleh kosong)">${escapeHtml(state.privateNote)}</textarea>
                <p class="text-sm muted inline-c9ef2a58eb">Tulisan ini tidak disimpan ke browser dan tidak ikut tersalin di ringkasan mana pun.</p>
              </div>
              <div class="btn-between">
                <button type="button" class="btn btn-outline" id="btn-q-prev">${ICONS.chevronLeft} Kembali</button>
                <button type="button" class="btn btn-primary" id="btn-q-finish">Lihat hasil bacaan ${ICONS.arrowRight}</button>
              </div>
            </div>
          `;
          document.getElementById('private-note').addEventListener('input', (e) => {
            state.privateNote = e.target.value;
          });
          document.getElementById('btn-q-prev').addEventListener('click', () => {
            state.qIndex = list.length - 1;
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
          document.getElementById('btn-q-finish').addEventListener('click', finishQuestions);
          return;
        }

        const qObj = list[state.qIndex];
        const key = `q${state.qIndex}`;
        const currentAns = state.draftJawaban[key];
        const hasAnswer = qObj.multi ? (Array.isArray(currentAns) && currentAns.length > 0) : Boolean(currentAns);

        container.innerHTML = `
          <div class="section-stack">
            <p class="font-display inline-6d07a36fe7">${escapeHtml(qObj.q)}</p>
            <div class="list-stack">
              ${qObj.opsi.map((opt, idx) => {
                const selected = qObj.multi ? (Array.isArray(currentAns) && currentAns.includes(opt)) : currentAns === opt;
                return `
                  <button type="button" class="quiz-option ${selected ? 'selected' : ''}" aria-pressed="${selected}" data-opt-idx="${idx}">
                    <span class="check-circle">${selected ? ICONS.check : ''}</span>
                    <span class="wrap-anywhere">${escapeHtml(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="btn-between">
              <button type="button" class="btn btn-outline" id="btn-q-prev">${ICONS.chevronLeft} Kembali</button>
              <button type="button" class="btn btn-primary" id="btn-q-next" ${hasAnswer ? '' : 'disabled'}>
                ${state.qIndex === total - 1 ? 'Lihat hasil bacaan' : 'Lanjut'} ${ICONS.arrowRight}
              </button>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-opt-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const optText = qObj.opsi[Number(btn.getAttribute('data-opt-idx'))];
            if (qObj.multi) {
              const prev = Array.isArray(state.draftJawaban[key]) ? state.draftJawaban[key] : [];
              state.draftJawaban[key] = prev.includes(optText) ? prev.filter((x) => x !== optText) : [...prev, optText];
            } else {
              state.draftJawaban[key] = optText;
            }
            renderTanya(container);
          });
        });

        document.getElementById('btn-q-prev').addEventListener('click', () => {
          if (state.qIndex === 0) {
            goTo('cabang');
          } else {
            state.qIndex -= 1;
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });

        document.getElementById('btn-q-next').addEventListener('click', () => {
          if (state.qIndex < total - 1) {
            state.qIndex += 1;
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            finishQuestions();
          }
        });
      }

      function renderCermin(container) {
        const journey = getActiveJourney();
        if (!journey) {
          goTo('resah');
          return;
        }
        const lines = buildHasilBacaan(journey.cabang, journey.jawaban);

        container.innerHTML = `
          <div class="section-stack">
            <div class="card-lg">
              <p class="muted wrap-anywhere inline-4dca4bfadf">${escapeHtml(getBranchLabel(journey.cabang))}</p>
              <div class="section-stack">
                ${lines.map((line) => `
                  <p class="font-display inline-46b499fd80">${escapeHtml(line)}</p>
                `).join('')}
              </div>
            </div>
            <p class="muted inline-8b2a2bbb28">
              Tidak ada nilai di sini, tidak ada peringkat. Ini hanya cermin — supaya penghalangnya lebih terlihat, dan kita tahu bagian mana yang bisa mulai dibenahi dulu.
            </p>
            <div class="btn-row">
              <button type="button" class="btn btn-primary" id="btn-to-program">Lihat Program 4 Langkah ${ICONS.arrowRight}</button>
              <button type="button" class="btn btn-outline" id="btn-to-home">${ICONS.chevronLeft} Kembali ke awal</button>
            </div>
          </div>
        `;

        document.getElementById('btn-to-program').addEventListener('click', () => {
          if (journey.gerbang?.status === 'yakin') {
            goTo('program');
          } else {
            goTo('gerbang');
          }
        });
        document.getElementById('btn-to-home').addEventListener('click', () => goTo('resah'));
      }

      function renderGerbang(container) {
        const journey = getActiveJourney();
        if (!journey) {
          goTo('resah');
          return;
        }
        container.innerHTML = `
          <div class="card-gate">
            <div class="section-stack font-display inline-22a94d020c">
              <p>Jangan lanjutkan bila Anda masih ragu untuk berubah.</p>
              <p>Jangan lanjutkan bila Anda belum siap memulainya pelan-pelan.</p>
              <p>Ambil keputusan dengan tenang — karena perubahan dimulai dari diri sendiri, bukan menunggu keadaan sempurna.</p>
            </div>
            <div class="divider"></div>
            <p class="inline-178a3d7192">
              Checklist setelah ini bukan sekadar formalitas. Tidak banyak gunanya dicentang kalau hati belum berniat menjalaninya.
              <em>Allah tidak mengubah keadaan suatu kaum sampai mereka mengubah apa yang ada pada diri mereka sendiri. (QS. Ar-Ra’d: 11)</em>
            </p>
            <p class="font-display inline-4c5842c671">
              Jadi jawab dengan jujur, bukan dengan sopan.
            </p>
            <div class="list-stack inline-3d561be2a9">
              <button type="button" class="btn btn-primary btn-block-lg" id="btn-yakin">
                Saya yakin. Saya ingin berubah, dan Saya siap menjalani langkah ini sepekan.
              </button>
              <button type="button" class="btn btn-outline btn-block-lg inline-b1f9c302fe" id="btn-ragu">
                Saya masih ragu. Saya belum siap.
              </button>
            </div>
          </div>
        `;

        document.getElementById('btn-yakin').addEventListener('click', () => {
          updateActiveJourney((j) => ({
            ...j,
                      gerbang: { status: 'yakin', tanggal: new Date().toISOString() },
            mulaiPekan: new Date().toISOString()
          }));
          const updated = getActiveJourney();
          state.activeDay = getUnlockedDay(updated);
          goTo('program');
        });

        document.getElementById('btn-ragu').addEventListener('click', () => {
          updateActiveJourney((j) => ({
            ...j,
            gerbang: { status: 'ragu', tanggal: new Date().toISOString() }
          }));
          goTo('jeda');
        });
      }

      function renderJeda(container) {
        container.innerHTML = `
          <div class="card-gate">
            <div class="section-stack inline-d7673a2c0e">
              <p class="font-display inline-c8844e7c21">
                Tidak apa-apa. Kejujuran Anda barusan jauh lebih berharga daripada centang yang dipaksakan selama sepekan
              </p>
              <p>
                Berhenti sejenak untuk menenangkan hati adalah hal yang wajar. Saat belum siap, tidak perlu memaksa diri.
              </p>
              <p>
                Pintu ini tetap terbuka. Kapan pun Anda sudah merasa lebih siap, kembalilah — bukan untuk mengisi aplikasi, melainkan untuk mulai melangkah.
              </p>
            </div>
            <div class="list-stack inline-3d561be2a9">
              <button type="button" class="btn btn-outline btn-block-lg" id="btn-jeda-cermin">Saya mau membaca ulang cermin saya</button>
              <button type="button" class="btn btn-primary btn-block-lg" id="btn-jeda-gerbang">Saya sudah lebih siap, kembali ke keputusan</button>
            </div>
          </div>
        `;
        document.getElementById('btn-jeda-cermin').addEventListener('click', () => goTo('cermin'));
        document.getElementById('btn-jeda-gerbang').addEventListener('click', () => goTo('gerbang'));
      }

  function renderProgram(container) {
  const journey = getActiveJourney();
  if (!journey) {
    goTo('resah');
    return;
  }
  const prog = PROGRAM[journey.cabang];
  if (!prog) {
    goTo('resah');
    return;
  }
  const komitmenOpts = getKomitmenForJourney(journey);
  const langkahInfo = getLangkahInfo(journey);
  const capaian = getCapaianPekan(journey);
  const tugasMentorAktif = (journey.tugasMentor
    && Number(journey.tugasMentor.untukLangkah) === langkahInfo.nomor
    && Number(journey.tugasMentor.untukPekan) === (Number(journey.pekan) || 1))
    ? journey.tugasMentor
    : null;
  const tugasPekan = tugasMentorAktif?.teks || journey.komitmen || 'Pilih satu komitmen di atas, itulah tugas yang diulang setiap hari pekan ini.';
  const unlockedDay = getUnlockedDay(journey);
  if (state.activeDay > unlockedDay) {
    state.activeDay = unlockedDay;
  }
  const isPastDay = state.activeDay < unlockedDay;
  const doneCount = countCompleted(journey);
  const allDone = doneCount >= capaian.total;
  const summary = buildSummaryText(journey);

  const dayChecked = journey.checklist?.[String(state.activeDay)] || [];
       

        let html = '<div class="section-stack">';

        if (journey.gerbang?.status === 'yakin') {
          html += `
            <p class="callout-accent">
              Anda sudah menyatakan yakin ingin berubah pada ${escapeHtml(formatDate(journey.gerbang.tanggal))}. Mari jaga keputusan ini, satu langkah kecil setiap hari.
            </p>
          `;
        }

        html += `
          <p class="muted wrap-anywhere inline-5f91e54969">
            ${escapeHtml(getBranchLabel(journey.cabang))} · mulai ${escapeHtml(formatDate(journey.tanggalMulai))} · ${doneCount} dari ${capaian.total} langkah selesai.
            Hari berikutnya terbuka otomatis sesuai tanggal agar ritme 7 hari berjalan bertahap.
          </p>
        `;
        html += `
          <div class="card-primary">
            <div class="inline-13783f24c9">Langkah ${langkahInfo.nomor} dari 4 · Pekan ke-${journey.pekan || 1}</div>
            <div class="wrap-anywhere inline-926d085946">${escapeHtml(langkahInfo.nama)}</div>
            <div class="text-sm muted inline-ba3d84055f">${escapeHtml(langkahInfo.keterangan)}</div>
            <div class="text-sm inline-ba3d84055f">Capaian pekan ini: <strong>${capaian.persen}%</strong> (${capaian.selesai} dari ${capaian.total}) · target naik langkah 70%</div>
                        ${tugasMentorAktif?.catatan ? `<div class="text-sm inline-ba3d84055f"><em>Pesan mentor: ${escapeHtml(tugasMentorAktif.catatan)}</em></div>` : ''}
          </div>
        `;
        // Komitmen Card
        html += `<div class="card">`;
        html += `<h2 class="font-display inline-83ea3d80b7">Dari langkah ini, mana satu yang paling sanggup dimulai besok pagi? Pilih satu saja.</h2>`;
        if (journey.komitmen) {
          html += `
            <div class="inline-9ff192209a">
              <div class="inline-ae2328582a">
                <span class="inline-f38a951c89">${ICONS.heart}</span>
                <span class="wrap-anywhere">${escapeHtml(journey.komitmen)}</span>
              </div>
            ${capaian.selesai === 0
  ? `<button type="button" class="btn btn-outline btn-sm" id="btn-change-komitmen">Ganti</button>`
  : `<span class="text-xs muted">Terkunci selama pekan berjalan</span>`}
            </div>
          `;
        } else {
          html += `
            <div class="grid-komitmen">
              ${komitmenOpts.map((k, idx) => `
                <button type="button" class="komitmen-choice" data-komitmen-idx="${idx}">
                  <span class="wrap-anywhere">${escapeHtml(k)}</span>
                </button>
              `).join('')}
            </div>
          `;
        }
        html += `</div>`;

        // Day Selector
        html += `</div>`;
if (isPastDay) {
  html += `<p class="text-xs muted inline-c3bfa196f6">Hari ${state.activeDay} sudah lewat dan hanya bisa dilihat.</p>`;
}
if (unlockedDay < 7) {
  html += `<p class="text-xs muted inline-c3bfa196f6">Hari ${unlockedDay + 1} terbuka otomatis pada <strong>${escapeHtml(getUnlockDateForDay(journey, unlockedDay + 1))}</strong>.</p>`;
}
        html += `<div class="day-pills" role="group" aria-label="Pilih hari">`;
        for (let d = 1; d <= 7; d++) {
          const isLocked = d > unlockedDay;
          if (state.activeDay < unlockedDay) {
  html += `<p class="text-xs muted inline-c3bfa196f6">Hari ${state.activeDay} sudah lewat dan hanya bisa dilihat.</p>`;
}
          const isComplete = isDayDone(journey, d);
          const isActive = d === state.activeDay;
          const classes = ['day-pill'];
          if (isActive) classes.push('active');
          if (isLocked) classes.push('locked');
          html += `
            <button type="button" class="${classes.join(' ')}" data-day="${d}" ${isLocked ? 'disabled' : ''} aria-pressed="${isActive}" title="${isLocked ? 'Terbuka ' + escapeHtml(getUnlockDateForDay(journey, d)) : 'Hari ' + d}">
              ${isLocked ? ICONS.lock : (isComplete ? ICONS.check : '')} Hari ${d}
            </button>
          `;
        }
        html += `</div>`;
        if (unlockedDay < 7) {
          html += `<p class="text-xs muted inline-c3bfa196f6">Hari ${unlockedDay + 1} terbuka otomatis pada <strong>${escapeHtml(getUnlockDateForDay(journey, unlockedDay + 1))}</strong>.</p>`;
        }
        html += `</div>`;

        // Checklist Items for Active Day
        html += `<div class="list-stack">`;
              getItemPekan(journey).forEach((item) => {
          const key = item.key;
          const checked = dayChecked.includes(key);
          html += `
            <div class="checklist-card ${checked ? 'done' : ''}">
             <button type="button" class="checklist-trigger" data-check="${key}" aria-pressed="${checked}" ${isPastDay ? 'disabled' : ''}>
                <span class="check-square">${checked ? ICONS.check : ''}</span>
                <span class="inline-ec92352525">
                  <span class="inline-bc47d9a3c3">
                <span class="text-primary">${ITEM_ICONS[key] || ICONS.check}</span>
                    ${escapeHtml(item.label || ITEM_LABELS[key] || key)}
                  </span>
                  ${key === 'doa' ? prog.doa.map((doaItem) => `
                    <span class="doa-box inline-21d91b7027">
                      <span class="doa-label inline-21d91b7027">${escapeHtml(doaItem.judul)}</span>
                      <span class="doa-latin inline-21d91b7027">${escapeHtml(doaItem.teks)}</span>
                      <span class="doa-arti inline-21d91b7027"><strong>Artinya:</strong> ${escapeHtml(doaItem.arti)}</span>
                      <span class="doa-sumber inline-21d91b7027">${escapeHtml(doaItem.sumber)}</span>
                      ${doaItem.catatan ? `<span class="doa-catatan inline-21d91b7027">${escapeHtml(doaItem.catatan)}</span>` : ''}
                    </span>
                  `).join('') : ''}
                                 ${key === 'langkah' ? `<span class="wrap-anywhere inline-479fac01dd">${escapeHtml(tugasPekan)}</span>` : ''}
                  ${key === 'amalan' ? `<span class="wrap-anywhere inline-479fac01dd">${escapeHtml(prog.amalan)}</span>` : ''}
                  ${key === 'muhasabah' ? `<span class="wrap-anywhere inline-479fac01dd">${escapeHtml(prog.muhasabah)}</span>` : ''}
                 ${item.isi ? `<span class="wrap-anywhere inline-479fac01dd">${escapeHtml(item.isi)}</span>` : ''}
                </span>
              </button>
            </div>
          `;
        });
        html += `</div>`;

        // Final Reflection
        if (allDone && !journey.tindakLanjut) {
          html += `
            <div class="card-primary">
              <h2 class="font-display inline-cd610d6df7">Sepekan sudah dilewati. Jujur ya…</h2>
              <p class="inline-f7294a838b">Bagaimana resah Anda sekarang dibanding seminggu lalu?</p>
              <div class="grid-3">
                ${['Lebih ringan', 'Sama saja', 'Lebih berat'].map((opt) => `
                  <button type="button" class="chip-choice ${state.refleksiResah === opt ? 'selected' : ''}" data-ref-resah="${opt}">${opt}</button>
                `).join('')}
              </div>
              <p class="inline-b1fefd0aa5">Checklist mana yang paling berat dijalani?</p>
              <div class="grid-2">
                 ${getItemPekan(journey).map((item) => {
                  const lbl = item.label;
                  return `<button type="button" class="chip-choice ${state.refleksiBerat === lbl ? 'selected' : ''}" data-ref-berat="${lbl}">${lbl}</button>`;
                }).join('')}
              </div>
              <button type="button" class="btn btn-primary inline-0cf8f93b0e" id="btn-save-refleksi" ${(!state.refleksiResah || !state.refleksiBerat) ? 'disabled' : ''}>
                ${ICONS.check} Simpan refleksi
              </button>
            </div>
          `;
        }

        if (journey.tindakLanjut) {
          html += `
            <div class="card-primary">
              <h2 class="font-display inline-81c78a0e6c">
                <span class="text-primary">${ICONS.book}</span> Refleksi setelah sepekan
              </h2>
              <p class="inline-beb759bead">Resah ekonomi sekarang: <span class="text-primary">${escapeHtml(journey.tindakLanjut.resah)}</span></p>
              <p class="inline-37b2831bea">Checklist paling berat: <span class="text-primary">${escapeHtml(journey.tindakLanjut.berat)}</span></p>
              <p class="muted inline-3cf126afed">
                Yang paling berat memang yang paling perlu dijaga pelan-pelan. Ulangi langkah ini sepekan lagi bila perlu — memantaskan diri itu bukan lomba, melainkan kebiasaan.
              </p>
            </div>
          `;
        }
       const pengajuan = journey.pengajuanNaik;
const pengajuanAktif = !!(pengajuan
  && Number(pengajuan.langkah) === langkahInfo.nomor
  && Number(pengajuan.pekan) === (Number(journey.pekan) || 1));
const disetujuiMentor = pengajuanAktif && pengajuan.status === 'disetujui';
const ditolakMentor = pengajuanAktif && pengajuan.status === 'ulang';
const menungguTerlaluLama = pengajuanAktif
  && pengajuan.status === 'menunggu'
  && (Date.now() - parseTimeMs(pengajuan.tanggal)) > 3 * 24 * 60 * 60 * 1000;
const sedangMenunggu = pengajuanAktif
  && pengajuan.status === 'menunggu'
  && !menungguTerlaluLama;
const perluAjukan = capaian.layakNaik && langkahInfo.nomor < 4
  && !disetujuiMentor && !ditolakMentor && !sedangMenunggu && !menungguTerlaluLama;

if (unlockedDay >= 7) {
  html += `
    <div class="card-primary">
      <h2 class="font-display inline-cd610d6df7">Pekan ini sudah selesai</h2>
      <p class="inline-f7294a838b">
        Capaian Anda ${capaian.persen}% (${capaian.selesai} dari ${capaian.total}).
        ${ditolakMentor
          ? 'Mentor Anda meminta langkah ini diulangi sepekan lagi. Bukan karena Anda gagal, tapi supaya fondasinya benar-benar kuat sebelum naik.'
          : disetujuiMentor
            ? 'Mentor Anda sudah menyetujui. Silakan naik ke langkah berikutnya.'
            : sedangMenunggu
              ? `Pengajuan naik langkah sudah dikirim ke mentor pada ${escapeHtml(formatDate(pengajuan.tanggal))}. Menunggu tinjauan mentor (maksimal 3 hari).`
              : menungguTerlaluLama
                ? 'Pengajuan Anda belum sempat ditinjau mentor. Anda boleh lanjut dulu, mentor akan menyusul.'
                : perluAjukan
                  ? 'Cukup untuk naik ke langkah berikutnya. Ajukan dulu ke mentor Anda, beliau yang akan menyetujui dan memberi tugas berikutnya.'
                  : capaian.layakNaik
                    ? 'Anda sudah menyelesaikan Langkah 4. Ini bukan akhir, ini awal menjaga sendiri.'
                    : 'Belum waktunya naik, dan itu tidak apa-apa. Kita ulangi langkah ini sepekan lagi.'}
      </p>
      <button type="button" class="btn btn-primary" id="btn-evaluasi-pekan" ${sedangMenunggu ? 'disabled' : ''}>
        ${sedangMenunggu
          ? 'Menunggu persetujuan mentor...'
          : perluAjukan
            ? 'Ajukan naik langkah ke mentor'
            : (capaian.layakNaik && !ditolakMentor && langkahInfo.nomor < 4
                ? 'Naik ke Langkah ' + (langkahInfo.nomor + 1)
                : 'Mulai pekan berikutnya')}
      </button>
    </div>
  `;
}
        // Summary Card
        html += `
          <div class="card">
            <h2 class="font-display inline-81c78a0e6c">
              <span class="text-primary">${ICONS.listChecks}</span> Ringkasan perjalanan
            </h2>
            <textarea class="textarea textarea-mono inline-21d8fb5d75" readonly rows="10" aria-label="Ringkasan perjalanan">${escapeHtml(summary)}</textarea>
            <div class="btn-row no-print inline-9cc337615c">
              <button type="button" class="btn btn-outline" id="btn-copy-summary">
                ${state.copied ? ICONS.check : ICONS.copy} ${state.copied ? 'Tersalin!' : 'Salin ringkasan'}
              </button>
              <button type="button" class="btn btn-outline" id="btn-read-cermin">Baca lagi cerminnya</button>
              <button type="button" class="btn btn-outline" id="btn-prog-new">${ICONS.rotate} Mulai perjalanan baru</button>
            </div>
          </div>
        `;

        html += backupControls();
        // Prev/Next Day
        html += `
          <div class="btn-between no-print">
            <button type="button" class="btn btn-outline" id="btn-day-prev" ${state.activeDay <= 1 ? 'disabled' : ''}>${ICONS.chevronLeft} Hari sebelumnya</button>
            <button type="button" class="btn btn-primary" id="btn-day-next" ${state.activeDay >= unlockedDay ? 'disabled' : ''}>Hari berikutnya ${ICONS.arrowRight}</button>
          </div>
        `;

        html += '</div>';
        container.innerHTML = html;
        bindBackupControls(container);

        const btnChangeKom = document.getElementById('btn-change-komitmen');
        if (btnChangeKom) {
          btnChangeKom.addEventListener('click', () => {
            updateActiveJourney((j) => ({ ...j, komitmen: '' }));
          });
        }
        container.querySelectorAll('[data-komitmen-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const val = komitmenOpts[Number(btn.getAttribute('data-komitmen-idx'))];
            updateActiveJourney((j) => ({ ...j, komitmen: val }));
          });
        });
        container.querySelectorAll('[data-day]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const d = Number(btn.getAttribute('data-day'));
            if (d <= unlockedDay) {
              state.activeDay = d;
              renderProgram(container);
            }
          });
        });
       container.querySelectorAll('[data-check]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (isPastDay) return;
    const key = btn.getAttribute('data-check');
            const dStr = String(state.activeDay);
            updateActiveJourney((j) => {
              const prev = j.checklist?.[dStr] || [];
              const next = prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key];
              return { ...j, checklist: { ...j.checklist, [dStr]: next } };
            });
          });
        });
        container.querySelectorAll('[data-ref-resah]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.refleksiResah = btn.getAttribute('data-ref-resah');
            renderProgram(container);
          });
        });
        container.querySelectorAll('[data-ref-berat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.refleksiBerat = btn.getAttribute('data-ref-berat');
            renderProgram(container);
          });
        });
        const btnSaveRef = document.getElementById('btn-save-refleksi');
        if (btnSaveRef) {
          btnSaveRef.addEventListener('click', () => {
            if (!state.refleksiResah || !state.refleksiBerat) return;
            updateActiveJourney(
              (j) => ({
                ...j,
                tindakLanjut: { resah: state.refleksiResah, berat: state.refleksiBerat }
              }),
              'Refleksi tersimpan. Terima kasih sudah jujur sampai akhir.'
            );
          });
        }
      const btnEvaluasi = document.getElementById('btn-evaluasi-pekan');
if (btnEvaluasi) {
  btnEvaluasi.addEventListener('click', () => {
    if (sedangMenunggu) return;
    if (perluAjukan) {
      updateActiveJourney((j) => ({
        ...j,
        pengajuanNaik: {
          langkah: langkahInfo.nomor,
          pekan: Number(j.pekan) || 1,
          persen: capaian.persen,
          status: 'menunggu',
          tanggal: new Date().toISOString()
        }
      }));
      return;
    }
    updateActiveJourney((j) => {
      const cap = getCapaianPekan(j);
      const langkahSekarang = Math.min(4, Math.max(1, Number(j.langkah) || 1));
      const pekanSekarang = Number(j.pekan) || 1;
      const pAktif = j.pengajuanNaik
        && Number(j.pengajuanNaik.langkah) === langkahSekarang
        && Number(j.pengajuanNaik.pekan) === pekanSekarang;
      const keputusan = pAktif ? j.pengajuanNaik.status : null;
      const naik = cap.layakNaik && langkahSekarang < 4 && keputusan !== 'ulang';
      return {
        ...j,
        langkah: naik ? langkahSekarang + 1 : langkahSekarang,
        pekan: pekanSekarang + 1,
        mulaiPekan: new Date().toISOString(),
        checklist: {},
        tindakLanjut: null,
        pengajuanNaik: null,
        riwayatPekan: [
          ...(Array.isArray(j.riwayatPekan) ? j.riwayatPekan : []),
          {
            langkah: langkahSekarang,
            pekan: pekanSekarang,
            selesai: cap.selesai,
            total: cap.total,
            persen: cap.persen,
            naik,
            tanggal: new Date().toISOString()
          }
        ]
      };
    });
    state.activeDay = 1;
    render();
  });
}
document.getElementById('btn-copy-summary').addEventListener('click', (e) => copyToClipboard(summary, 'copied', e.currentTarget));
document.getElementById('btn-read-cermin').addEventListener('click', () => goTo('cermin'));
document.getElementById('btn-prog-new').addEventListener('click', () => startNewJourney());
        document.getElementById('btn-day-prev').addEventListener('click', () => {
          if (state.activeDay > 1) {
            state.activeDay -= 1;
            renderProgram(container);
          }
        });
        document.getElementById('btn-day-next').addEventListener('click', () => {
          if (state.activeDay < unlockedDay) {
            state.activeDay += 1;
            renderProgram(container);
          }
        });
      }

      function render() {
        renderHeader();
        renderAlert();
        document.getElementById('page-title').textContent = getPageTitle();
        const content = document.getElementById('app-content');
        switch (state.view) {
          case 'resah': renderResah(content); break;
          case 'cabang': renderCabang(content); break;
          case 'tanya': renderTanya(content); break;
          case 'cermin': renderCermin(content); break;
          case 'gerbang': renderGerbang(content); break;
          case 'jeda': renderJeda(content); break;
          case 'program': renderProgram(content); break;
          case 'ukur': renderUkur(content); break;
          case 'hasil_ukur': renderHasilUkur(content); break;
          default: renderResah(content);
        }
      }

      // Global Header Events
      document.getElementById('btn-home').addEventListener('click', () => goTo('resah'));
      document.getElementById('nav-ukur').addEventListener('click', () => goTo('ukur'));
      document.getElementById('nav-program').addEventListener('click', () => {
        if (state.activeId && getActiveJourney()?.gerbang?.status === 'yakin') {
          openJourney(state.activeId);
        } else {
          goTo('resah');
        }
      });
      document.getElementById('btn-theme').addEventListener('click', () => {
        state.dark = !state.dark;
        document.body.classList.toggle('theme-dark', state.dark);
        try {
          localStorage.setItem(THEME_KEY, state.dark ? 'dark' : 'light');
        } catch {
          // ignore
        }
        renderHeader();
      });
function showLogin() {
  if (document.getElementById('login-overlay')) return;
  const div = document.createElement('div');
  div.id = 'login-overlay';
  div.innerHTML = `
    <div style="position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;overflow-y:auto">
      <div style="background:#fff;color:#111;width:100%;max-width:380px;box-sizing:border-box;border-radius:16px;padding:24px;margin:auto">
        <h2 style="margin:0 0 6px">Masuk / Daftar</h2>
        <p style="margin:0 0 16px;font-size:14px;opacity:.75">
          Pakai nomor HP dan PIN buatan Anda sendiri. Nomor yang sama bisa dipakai di HP lain, data Anda tetap nyambung.
        </p>
        <input id="login-nama" class="input-text" placeholder="Nama (untuk pendaftar baru)" style="margin-bottom:10px;width:100%;max-width:100%;box-sizing:border-box;font-size:16px">
        <input id="login-hp" class="input-text" inputmode="tel" placeholder="No HP, contoh 0857..." style="margin-bottom:10px;width:100%;max-width:100%;box-sizing:border-box;font-size:16px">
        <input id="login-pin" class="input-text" inputmode="numeric" type="password" maxlength="6" placeholder="PIN 4-6 angka" style="margin-bottom:10px;width:100%;max-width:100%;box-sizing:border-box;font-size:16px">
        <p id="login-error" style="color:#c0392b;font-size:14px;min-height:20px;margin:0 0 8px"></p>
        <button id="login-btn" class="btn btn-primary" style="width:100%;box-sizing:border-box">Masuk</button>
        <button id="login-skip" class="btn btn-outline" style="width:100%;box-sizing:border-box;margin-top:8px">Nanti saja, pakai di HP ini saja</button>
                <button id="login-lupa" type="button" style="width:100%;box-sizing:border-box;margin-top:10px;background:none;border:0;color:inherit;opacity:.75;font-size:14px;cursor:pointer;text-decoration:underline">Lupa PIN?</button>
        <div id="reset-box" hidden style="margin-top:12px;border-top:1px solid #ddd;padding-top:12px">
          <p style="margin:0 0 10px;font-size:14px;opacity:.75">
            Hubungi mentor Anda lewat WhatsApp dan minta kode reset. Setelah dapat kodenya, isi di bawah ini.
          </p>
          <input id="reset-kode" class="input-text" inputmode="numeric" maxlength="6" placeholder="Kode reset 6 angka dari mentor" style="margin-bottom:10px;width:100%;max-width:100%;box-sizing:border-box;font-size:16px">
          <input id="reset-pin" class="input-text" inputmode="numeric" type="password" maxlength="6" placeholder="PIN baru 4-6 angka" style="margin-bottom:10px;width:100%;max-width:100%;box-sizing:border-box;font-size:16px">
          <button id="reset-btn" class="btn btn-primary" style="width:100%;box-sizing:border-box">Atur PIN baru</button>
        </div>
        <div style="display:flex;align-items:center;gap:10px;margin:16px 0 12px;opacity:.6;font-size:12px">
          <span style="flex:1;height:1px;background:#ccc"></span>atau<span style="flex:1;height:1px;background:#ccc"></span>
        </div>
        <a href="dashboard.html" class="btn btn-outline" style="width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-decoration:none;text-align:center">Masuk sebagai Mentor</a>
      </div>
        </div>`;
  document.body.appendChild(div);

  document.getElementById('login-skip')
    .addEventListener('click', () => div.remove());

  const btnLupa = document.getElementById('login-lupa');
  const boxReset = document.getElementById('reset-box');
  if (btnLupa && boxReset) {
    btnLupa.addEventListener('click', () => {
      boxReset.hidden = !boxReset.hidden;
      if (!boxReset.hidden) document.getElementById('reset-kode').focus();
    });
  }

  const btnReset = document.getElementById('reset-btn');
  if (btnReset) {
    btnReset.addEventListener('click', async () => {
      const hp = document.getElementById('login-hp').value.trim();
      const kode = document.getElementById('reset-kode').value.trim();
      const pin = document.getElementById('reset-pin').value.trim();
      const err = document.getElementById('login-error');
      err.style.color = '#c0392b';
      if (!hp) { err.textContent = 'Isi nomor HP Anda dulu di atas.'; return; }
      if (!/^\d{6}$/.test(kode)) { err.textContent = 'Kode reset harus 6 angka dari mentor.'; return; }
      if (!/^\d{4,6}$/.test(pin)) { err.textContent = 'PIN baru harus 4-6 angka.'; return; }
      btnReset.disabled = true;
      err.textContent = '';
      try {
        const r = await apiSheet({ action: 'resetPin', hp, kode, pin });
        if (!r.ok) { err.textContent = r.error || 'Gagal mengatur PIN baru.'; return; }
        err.style.color = '#1f6b4f';
        err.textContent = 'PIN baru berhasil dibuat. Silakan masuk dengan PIN baru Anda.';
        document.getElementById('login-pin').value = '';
        boxReset.hidden = true;
      } catch (e) {
        err.textContent = 'Gagal terhubung. Periksa internet lalu coba lagi.';
      } finally {
        btnReset.disabled = false;
      }
    });
  }
    const btnLogin = document.getElementById('login-btn');
  btnLogin.addEventListener('click', async () => {
    const nama = document.getElementById('login-nama').value.trim();
    const hp = document.getElementById('login-hp').value.trim();
    const pin = document.getElementById('login-pin').value.trim();
    const err = document.getElementById('login-error');
    err.style.color = '#c0392b';
    if (!hp) { err.textContent = 'Isi nomor HP Anda dulu.'; return; }
    if (!/^\d{4,6}$/.test(pin)) { err.textContent = 'PIN harus 4-6 angka.'; return; }
    btnLogin.disabled = true;
    btnLogin.textContent = 'Memproses...';
    err.textContent = '';
    try {
  let mentorId = '';
  try { mentorId = localStorage.getItem('auk_mentor') || ''; } catch { mentorId = ''; }
  const r = await apiSheet({
    action: 'auth', nama, hp, pin,
    mentor_id: mentorId
  });
  if (!r.ok) { err.textContent = r.error || 'Gagal masuk. Periksa nomor HP dan PIN.'; return; }
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ hp: r.hp || hp, token: r.token }));
  } catch {
    err.textContent = 'Browser memblokir penyimpanan sesi.';
    return;
  }
  div.remove();

  const adaDataLokal = state.riwayat.length > 0
    || Object.keys(state.asesmen.skor || {}).length > 0;
  let preferSheet = false;
  if (adaDataLokal) {
    const gabung = confirm(
      'Di HP ini sudah ada data lokal.\n\n' +
      'OK = Gabungkan data lokal ke akun ' + (r.hp || hp) + '\n' +
      'Batal = Gunakan data akun saja (data lokal di HP ini diganti)'
    );
    preferSheet = !gabung;
  }

  if (r.asesmen || r.riwayat) gabungDataDariSheet(r, { preferSheet });
  else loadFromSheet();
} catch (e) {
  err.textContent = 'Gagal terhubung. Periksa internet lalu coba lagi.';
} finally {
  btnLogin.disabled = false;
  btnLogin.textContent = 'Masuk';
}
  });
}

async function logoutAkun() {
  const sesi = getSession();
  if (!sesi) { showLogin(); return; } // belum login: jangan hapus apa pun
  if (!confirm('Keluar dari akun ' + sesi.hp + '?')) return;

  clearTimeout(syncTimer);
  try {
    const r = await apiSheet({
      action: 'save', hp: sesi.hp, token: sesi.token,
      asesmen: sanitizeForBackup(state.asesmen),
      riwayat: sanitizeForBackup(state.riwayat)
    });
    if (r.needLogin) { localStorage.removeItem(SESSION_KEY); showLogin(); return; }
    if (!r.ok) throw new Error(r.error);
  } catch {
    setAlert('error', 'Data belum terkirim, jadi Anda belum dikeluarkan. Coba lagi.');
    return;
  }
  // lanjutkan dengan kode penghapusan yang lama

  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(ASESMEN_KEY);

  state.riwayat = [];
  state.activeId = null;
  state.asesmen = {
    profil: { nama: '', alamat: '', hp: '' },
    skor: {},
    terbawaFakta: [],
    updatedAt: null
  };
  state.view = 'resah';

  render();
  showLogin();
}
      // Boot
      loadFromStorage();
      render();
      loadFromSheet();
    })();
    
