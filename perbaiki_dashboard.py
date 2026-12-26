import re, shutil, sys

FILE = 'dashboard.html'
s = open(FILE, encoding='utf-8').read()
gagal = []

def ganti(nama, lama, baru):
    """Cocokkan teks dengan mengabaikan perbedaan spasi/indentasi."""
    global s
    pola = r'\s*'.join(re.escape(x) for x in lama.split())
    s, n = re.subn(pola, lambda m: baru, s, count=1)
    if not n:
        gagal.append(nama)

ganti('variabel kini',
  "Math.floor((kini - mulai) / 864e5) + 1",
  "Math.floor((new Date().setHours(0,0,0,0) - mulai) / 864e5) + 1")

ganti('urutan prioritas',
  "const bobot = { sapa:0, jalan:1, belum:2, selesai:3 };",
  "const bobot = { naik:0, sapa:1, jalan:2, belum:3, selesai:4 };")

ganti('nomor tanpa nol',
  "if (nomor.startsWith('0')) nomor = '62' + nomor.slice(1);",
  "if (nomor.startsWith('0')) nomor = '62' + nomor.slice(1);\n  else if (nomor.startsWith('8')) nomor = '62' + nomor;")

# Ketikan mentor tidak hilang saat daftar digambar ulang
ganti('wadah draf',
  "let data = [], kunci = '';",
  "let data = [], kunci = '';\nconst draf = {};")
ganti('isi draf tugas',
  "${esc(u.teks)}</textarea>",
  "${esc(draf['tugas|' + p.hp] ?? u.teks)}</textarea>")
ganti('isi draf catatan',
  "${esc(u.catatan || '')}</textarea>",
  "${esc(draf['catatan|' + p.hp] ?? u.catatan ?? '')}</textarea>")
ganti('simpan draf',
  "$('buka').onclick = $('segar').onclick = muat;",
  """$('daftar').addEventListener('input', e => {
  const d = e.target.dataset;
  if (d.tugas !== undefined) draf['tugas|' + d.tugas] = e.target.value;
  if (d.catatan !== undefined) draf['catatan|' + d.catatan] = e.target.value;
});
$('buka').onclick = $('segar').onclick = muat;""")

# Tombol Setujui/Ulangi hanya untuk yang mengajukan
ganti('tombol setujui',
  """<button data-aksi="disetujui" data-hp="${esc(p.hp)}">Setujui naik + kirim tugas</button>
     <button class="sekunder" data-aksi="ulang" data-hp="${esc(p.hp)}">Minta ulangi + kirim tugas</button>""",
  """${s.kode === 'naik' ? `<button data-aksi="disetujui" data-hp="${esc(p.hp)}">Setujui naik + kirim tugas</button>
          <button class="sekunder" data-aksi="ulang" data-hp="${esc(p.hp)}">Minta ulangi + kirim tugas</button>` : ''}""")

# Kode reset PIN juga untuk peserta yang belum mulai program
ganti('pindah tombol reset (hapus)',
  """<button class="sekunder" data-reset="${esc(p.hp)}">Buat kode reset PIN</button>""",
  "")
ganti('pindah tombol reset (pasang)',
  "${skor}${fakta}${riwayat}",
  """<button class="sekunder" data-reset="${esc(p.hp)}">Buat kode reset PIN</button>
      ${skor}${fakta}${riwayat}""")

# Pesan "Terkirim" tidak langsung terhapus
ganti('muat berhasil',
  "isiTopik(); tampil(); } catch (e) {",
  "isiTopik();\n    tampil();\n    return true;\n  } catch (e) {")
ganti('pesan terkirim',
  "$('pesan').textContent = 'Terkirim.'; await muat();",
  """delete draf['tugas|' + hp];
    delete draf['catatan|' + hp];
    if (await muat()) $('pesan').textContent = 'Terkirim.';""")

if gagal:
    sys.exit('Tidak ada yang diubah. Bagian ini tidak ditemukan: ' + ', '.join(gagal))
shutil.copy(FILE, FILE + '.bak')
open(FILE, 'w', encoding='utf-8').write(s)
print('Selesai. Cadangan: dashboard.html.bak')