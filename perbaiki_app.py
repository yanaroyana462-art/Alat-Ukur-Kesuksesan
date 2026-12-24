import re, shutil, sys

src = open('app.js', encoding='utf-8').read()
hasil, gagal = src, []

def pola(teks):  # cocokkan tanpa peduli beda spasi/enter
    return r'\s*'.join(re.escape(x) for x in teks.split())

def ganti(nama, lama, baru, regex=None):
    global hasil
    p = regex or pola(lama)
    if len(re.findall(p, hasil)) != 1:
        gagal.append(nama)
        return
    hasil = re.sub(p, lambda m: baru, hasil)

LOGOUT = """async function logoutAkun() {
  const sesi = getSession();
  if (!sesi) { showLogin(); return; } // tamu: jangan hapus data

  if (!confirm('Keluar dari akun ' + sesi.hp + '?\\n\\nData di HP ini akan dibersihkan.')) return;

  clearTimeout(syncTimer); // cegah data kosong terkirim ke akun lama
  try {
    const r = await apiSheet({
      action: 'save', hp: sesi.hp, token: sesi.token,
      asesmen: sanitizeForBackup(state.asesmen),
      riwayat: sanitizeForBackup(state.riwayat)
    });
    if (!r.ok) throw new Error('gagal simpan');
  } catch (e) {
    if (!confirm('Data terakhir belum tersimpan online. Tetap keluar? Perubahan itu akan hilang.')) return;
  }

  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(ASESMEN_KEY);

  state.riwayat = [];
  state.activeId = null;
  state.asesmen = { profil: { nama: '', alamat: '', hp: '' }, skor: {}, terbawaFakta: [], updatedAt: null };
  state.dosaBesar = ['', '', ''];
  state.dosaKecil = ['', '', ''];
  state.privateNote = '';
  state.view = 'resah';

  render();
  showLogin();
}
      """

ganti('logout', None, LOGOUT, r'function logoutAkun\(\)[\s\S]*?(?=// Boot)')

ganti('tombol Batal',
  "function closeModal() { state.asesmen.updatedAt = new Date().toISOString(); syncToSheet();",
  "function closeModal() {")

ganti('reset skor',
  "try { localStorage.removeItem(ASESMEN_KEY); clearAlert(); } catch { setAlert('error', 'Gagal menghapus data alat ukur dari browser.'); }",
  "if (persistAsesmen()) clearAlert();")

ganti('gabung riwayat',
  "[...riwayatSheet, ...state.riwayat].forEach(r => peta.set(r.id, r));",
  """[...riwayatSheet, ...state.riwayat].forEach(r => {
    const lama = peta.get(r.id);
    if (!lama || String(r.data.updatedAt || '') >= String(lama.data.updatedAt || '')) peta.set(r.id, r);
  });""")

ganti('perjalanan aktif',
  "state.activeId = state.riwayat[0]?.id || null; localStorage.setItem(ASESMEN_KEY",
  """if (!state.riwayat.some(r => r.id === state.activeId)) state.activeId = state.riwayat[0]?.id || null;

  localStorage.setItem(ASESMEN_KEY""")

ganti('waktu ubah',
  "const updatedData = updater(record.data);",
  "const updatedData = { ...updater(record.data), updatedAt: new Date().toISOString() };")

ganti('validasi cabang',
  "typeof item.data.cabang === 'string' &&",
  "typeof item.data.cabang === 'string' && Object.prototype.hasOwnProperty.call(PROGRAM, item.data.cabang) &&")

ganti('mulai baru (beranda)',
  "if (btnNew) btnNew.addEventListener('click', startNewJourney);",
  "if (btnNew) btnNew.addEventListener('click', () => container.querySelector('[data-resah]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));")

ganti('mulai baru (program)',
  "document.getElementById('btn-prog-new').addEventListener('click', startNewJourney);",
  "document.getElementById('btn-prog-new').addEventListener('click', () => goTo('resah'));")

ganti('teks refleksi 1', "Bagaimana resah ekonomi Anda sekarang", "Bagaimana resah Anda sekarang")
ganti('teks refleksi 2', "Resah ekonomi sekarang:", "Resah sekarang:")
ganti('teks refleksi 3', "Setelah 7 hari — resah ekonomi:", "Setelah 7 hari — resah:")

ganti('label tombol header',
  "themeBtn.setAttribute('aria-label', state.dark ? 'Mode terang' : 'Mode gelap');",
  """themeBtn.setAttribute('aria-label', state.dark ? 'Mode terang' : 'Mode gelap');
        const akunBtn = document.querySelector('.app-header [data-logout]');
        if (akunBtn) akunBtn.textContent = getSession() ? 'Keluar / Ganti Akun' : 'Masuk / Daftar';""")

ganti('tombol header',
  "document.getElementById('btn-home').addEventListener('click', () => goTo('resah'));",
  """document.getElementById('btn-home').addEventListener('click', () => goTo('resah'));
      document.querySelector('.app-header [data-logout]')?.addEventListener('click', logoutAkun);""")

if gagal:
    sys.exit('Tidak ada yang diubah. Bagian tidak cocok: ' + ', '.join(gagal))

shutil.copy('app.js', 'app.js.bak')
open('app.js', 'w', encoding='utf-8').write(hasil)
print('Berhasil. Cadangan lama: app.js.bak')