    (() => {
      const STORAGE_KEY = 'auk_perjalanan_v1';
      const THEME_KEY = 'auk_theme_v1';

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
        folderOpen: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/></svg>'
      };

      const RESAH_LIST = [
        { id: 'ekonomi', label: 'Kesulitan ekonomi — rezeki terasa seret', aktif: true },
        { id: 'usaha', label: 'Usaha jalan di tempat' },
        { id: 'rumah', label: 'Rumah tangga tidak tenang' },
        { id: 'anak', label: 'Anak sulit diarahkan' },
        { id: 'hati', label: 'Hati gelisah' },
        { id: 'ibadah', label: 'Ibadah sulit istiqamah' },
        { id: 'doa', label: 'Doa terasa belum dikabulkan' },
        { id: 'utang', label: 'Utang menumpuk' }
      ];

      const CABANG_LIST = [
        { id: 'A', label: 'Penghasilan ada tapi selalu habis entah ke mana' },
        { id: 'B', label: 'Penghasilan memang kecil, tidak cukup' },
        { id: 'C', label: 'Usaha sepi, pembeli berkurang' },
        { id: 'D', label: 'Terbebani utang dan cicilan' },
        { id: 'E', label: 'Sudah berusaha macam-macam tapi seperti ada saja penghalangnya' }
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
          amalan: 'Rapikan tempat tidur dan kamar saat bangun; lakukan satu kebaikan kecil untuk orang lain.',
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
        }
      };

      const ITEM_KEYS = ['doa', 'langkah', 'amalan', 'muhasabah'];
      const ITEM_LABELS = {
        doa: 'Doa pagi',
        langkah: 'Langkah nyata',
        amalan: 'Amalan kebiasaan',
        muhasabah: 'Muhasabah malam'
      };
      const ITEM_ICONS = {
        doa: ICONS.sunrise,
        langkah: ICONS.trending,
        amalan: ICONS.heart,
        muhasabah: ICONS.moonStar
      };

      // App State
      const state = {
        dark: false,
        view: 'resah', // resah | cabang | tanya | cermin | gerbang | jeda | program
        riwayat: [],   // array of { id, data }
        activeId: null,
        draftCabang: '',
        draftJawaban: {},
        qIndex: 0,
        privateNote: '',
        activeDay: 1,
        copied: false,
        alert: null,   // { type: 'info' | 'warn' | 'error', text: string }
        modal: null,   // { type: 'delete', id: string }
        refleksiResah: '',
        refleksiBerat: ''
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
        const start = getLocalDayStart(journey.tanggalMulai);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const diffDays = Math.floor((today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
        return Math.min(7, Math.max(1, diffDays + 1));
      }

      function getUnlockDateForDay(journey, dayNum) {
        const start = getLocalDayStart(journey.tanggalMulai);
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
        return Object.values(journey.checklist).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
      }

      function isDayDone(journey, dayNum) {
        const done = journey?.checklist?.[String(dayNum)] || [];
        return ITEM_KEYS.every((k) => done.includes(k));
      }

      function getStepsForJourney(journey) {
        const prog = PROGRAM[journey.cabang];
        if (journey.cabang === 'E' && journey.jawaban?.q2 === 'Tidak ada' && prog.langkahTanpaHak) {
          return prog.langkahTanpaHak;
        }
        return prog.langkah;
      }

      function getKomitmenForJourney(journey) {
        const prog = PROGRAM[journey.cabang];
        if (journey.cabang === 'E' && journey.jawaban?.q2 === 'Tidak ada' && prog.komitmenTanpaHak) {
          return prog.komitmenTanpaHak;
        }
        return prog.komitmen;
      }

      function generateId() {
        return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
      }

      // Persistence (localStorage with safe error handling)
      function loadFromStorage() {
        try {
          const savedTheme = localStorage.getItem(THEME_KEY);
          if (savedTheme === 'dark') {
            state.dark = true;
            document.body.classList.add('theme-dark');
          }
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return;
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            state.riwayat = parsed
              .filter((item) => item && item.id && item.data && item.data.cabang && item.data.jawaban && Object.keys(item.data.jawaban).length > 0)
              .sort((a, b) => String(b.data.tanggalMulai).localeCompare(String(a.data.tanggalMulai)));
            if (state.riwayat.length > 0) {
              state.activeId = state.riwayat[0].id;
              if (state.riwayat[0].data.gerbang?.status === 'ragu') {
                state.view = 'jeda';
              }
            }
          }
        } catch {
          setAlert('warn', 'Penyimpanan browser tidak tersedia saat ini. Progres hanya akan tersimpan selama halaman terbuka.');
        }
      }

      function persistRiwayat(nextRiwayat) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRiwayat));
          state.riwayat = nextRiwayat;
          return true;
        } catch {
          setAlert('error', 'Perubahan gagal disimpan ke penyimpanan browser. Pastikan ruang penyimpanan tidak penuh atau mode privat tidak memblokir penyimpanan.');
          return false;
        }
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
        } else {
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
        }

        return lines;
      }

      // Copy summary text
      function buildSummaryText(journey) {
        if (!journey) return '';
        const lines = [];
        lines.push('*ALAT UKUR KESUKSESAN — Memantaskan Diri*');
        lines.push(`Mulai: ${formatDate(journey.tanggalMulai)}`);
        lines.push(`Kesulitan paling terasa: ${getBranchLabel(journey.cabang)}`);
        lines.push('');
        PERTANYAAN[journey.cabang].forEach((q, idx) => {
          const ans = journey.jawaban?.[`q${idx}`];
          lines.push(`- ${q.q}`);
          lines.push(`  Jawaban: ${Array.isArray(ans) ? ans.join(', ') : (ans || '-')}`);
        });
        lines.push('');
        lines.push(`Komitmen: ${journey.komitmen || '-'}`);
        lines.push(`Progres program 7 hari: ${countCompleted(journey)}/28 langkah selesai`);
        if (journey.tindakLanjut) {
          lines.push(`Setelah 7 hari — resah ekonomi: ${journey.tindakLanjut.resah}`);
          lines.push(`Checklist paling berat: ${journey.tindakLanjut.berat}`);
        }
        lines.push('');
        lines.push('— Dibuat dengan Alat Ukur Kesuksesan oleh KaffahMedia');
        return lines.join('\n');
      }

      function copyToClipboard(text) {
        const finish = (ok) => {
          state.copied = ok;
          render();
          setTimeout(() => {
            state.copied = false;
            render();
          }, 2500);
        };

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(() => finish(true)).catch(() => fallbackCopy(text, finish));
        } else {
          fallbackCopy(text, finish);
        }
      }

      function fallbackCopy(text, cb) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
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

      // Actions
      function goTo(viewName) {
        state.view = viewName;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function startNewJourney() {
        state.draftCabang = '';
        state.draftJawaban = {};
        state.qIndex = 0;
        state.privateNote = '';
        clearAlert();
        goTo('cabang');
      }

      function pickBranch(cabangId) {
        // Keep in draft state — do NOT save empty journey yet!
        state.draftCabang = cabangId;
        state.draftJawaban = {};
        state.qIndex = 0;
        state.privateNote = '';
        goTo('tanya');
      }

      function finishQuestions() {
        const newJourney = {
          cabang: state.draftCabang,
          jawaban: { ...state.draftJawaban },
          komitmen: '',
          checklist: {},
          tanggalMulai: new Date().toISOString()
        };
        const newId = generateId();
        const nextList = [{ id: newId, data: newJourney }, ...state.riwayat];
        const ok = persistRiwayat(nextList);
        state.activeId = newId;
        if (!ok) {
          // Keep in memory so user can still read results
          state.riwayat = nextList;
        } else {
          clearAlert();
        }
        state.activeDay = 1;
        state.refleksiResah = '';
        state.refleksiBerat = '';
        goTo('cermin');
      }

      function updateActiveJourney(updater, successMessage) {
        const record = getActiveRecord();
        if (!record) return false;
        const updatedData = updater(record.data);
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

      // Renderers
      function renderHeader() {
        const themeBtn = document.getElementById('btn-theme');
        themeBtn.innerHTML = state.dark ? ICONS.sun : ICONS.moon;
        themeBtn.setAttribute('aria-label', state.dark ? 'Mode terang' : 'Mode gelap');

        const progWrap = document.getElementById('header-progress');
        const progFill = document.getElementById('header-progress-fill');

        if (state.view === 'tanya' && state.draftCabang) {
          const totalQ = PERTANYAAN[state.draftCabang].length + (state.draftCabang === 'E' ? 1 : 0);
          const pct = Math.round(((state.qIndex + 1) / totalQ) * 100);
          progWrap.hidden = false;
          progFill.style.width = `${pct}%`;
        } else if (state.view === 'program') {
          const j = getActiveJourney();
          if (j) {
            const pct = Math.round((countCompleted(j) / 28) * 100);
            progWrap.hidden = false;
            progFill.style.width = `${pct}%`;
          } else {
            progWrap.hidden = true;
          }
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
        if (!state.modal || state.modal.type !== 'delete') {
          slot.innerHTML = '';
          return;
        }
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
                <button type="button" class="btn btn-primary btn-sm" style="background-color: var(--danger); color: #fff;" id="modal-confirm">Ya, hapus</button>
              </div>
            </div>
          </div>
        `;
        document.getElementById('modal-cancel').addEventListener('click', closeModal);
        document.getElementById('modal-confirm').addEventListener('click', () => executeDelete(state.modal.id));
        document.getElementById('modal-backdrop').addEventListener('click', (e) => {
          if (e.target.id === 'modal-backdrop') closeModal();
        });
      }

      function getPageTitle() {
        switch (state.view) {
          case 'resah': return 'Apa yang paling Anda resahkan atau inginkan saat ini?';
          case 'cabang': return 'Kesulitan ekonominya paling terasa di mana?';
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
          case 'program': return 'Program 7 Hari';
          default: return '';
        }
      }

      function renderResah(container) {
        const active = getActiveJourney();
        const activeId = state.activeId;
        const doneCount = countCompleted(active);
        const otherHistory = state.riwayat.filter((r) => r.id !== activeId);

        let html = '<div class="section-stack">';

        if (active && PROGRAM[active.cabang]) {
          const btnText = active.gerbang?.status === 'ragu'
            ? 'Kembali ke layar jeda'
            : active.gerbang?.status === 'yakin'
              ? 'Lanjutkan program'
              : 'Lanjutkan perjalanan';
          html += `
            <div class="card-primary">
              <div style="font-weight:800;color:var(--primary);">Perjalanan Anda sedang berjalan</div>
              <div style="margin-top:0.25rem;font-weight:700;" class="wrap-anywhere">${escapeHtml(getBranchLabel(active.cabang))}</div>
              <div class="text-sm muted" style="margin-top:0.2rem;">Mulai ${escapeHtml(formatDate(active.tanggalMulai))} · ${doneCount} dari 28 langkah selesai</div>
              ${active.komitmen ? `<div style="margin-top:0.5rem;font-weight:600;">Komitmen: <span class="text-primary">${escapeHtml(active.komitmen)}</span></div>` : ''}
              <div class="btn-row" style="margin-top:1rem;">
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
                <span class="text-primary" style="flex-shrink:0;">${ICONS.arrowRight}</span>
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
              <h2 class="font-display" style="font-size:1.15rem;font-weight:700;">Perjalanan sebelumnya</h2>
              <div class="list-stack" style="margin-top:0.85rem;">
                ${otherHistory.map((item) => {
                  const prog = countCompleted(item.data);
                  return `
                    <div class="history-item">
                      <div class="history-info">
                        <div style="font-weight:700;line-height:1.35;" class="wrap-anywhere">${escapeHtml(getBranchLabel(item.data.cabang))}</div>
                        <div class="text-xs muted" style="margin-top:0.15rem;">${escapeHtml(formatDate(item.data.tanggalMulai))} · ${prog}/28 selesai</div>
                      </div>
                      <div class="history-actions">
                        <button type="button" class="btn btn-outline btn-sm" data-open-history="${escapeHtml(item.id)}">${ICONS.folderOpen} Buka</button>
                        <button type="button" class="icon-btn" style="width:2.2rem;height:2.2rem;color:var(--danger);" data-delete-history="${escapeHtml(item.id)}" aria-label="Hapus perjalanan ini">${ICONS.trash}</button>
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

        const btnContinue = document.getElementById('btn-continue-active');
        if (btnContinue) btnContinue.addEventListener('click', () => openJourney(activeId));
        const btnNew = document.getElementById('btn-new-journey');
        if (btnNew) btnNew.addEventListener('click', startNewJourney);
        const btnDel = document.getElementById('btn-delete-active');
        if (btnDel) btnDel.addEventListener('click', () => confirmDelete(activeId));

        container.querySelectorAll('[data-resah]').forEach((btn) => {
          btn.addEventListener('click', startNewJourney);
        });
        container.querySelectorAll('[data-open-history]').forEach((btn) => {
          btn.addEventListener('click', () => openJourney(btn.getAttribute('data-open-history')));
        });
        container.querySelectorAll('[data-delete-history]').forEach((btn) => {
          btn.addEventListener('click', () => confirmDelete(btn.getAttribute('data-delete-history')));
        });
      }

      function renderCabang(container) {
        container.innerHTML = `
          <div class="section-stack">
            <p class="callout-primary">
              Kita urai pelan-pelan. Tidak ada jawaban yang salah. Pilih yang paling mirip keadaan Anda sebenarnya, bukan yang seharusnya.
            </p>
            <div class="list-stack">
              ${CABANG_LIST.map((c) => `
                <button type="button" class="branch-btn" data-branch="${c.id}">
                  <span class="branch-letter">${c.id}</span>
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
                <p class="font-display" style="font-size:1.25rem;font-weight:700;line-height:1.4;">
                  Bagian ini hanya untuk Anda sendiri. Adakah perbuatan atau kebiasaan yang sedang sulit dihentikan? Tulis untuk diri sendiri.
                </p>
                <textarea class="textarea" id="private-note" rows="4" style="margin-top:1rem;" placeholder="Tulis di sini… (boleh kosong)">${escapeHtml(state.privateNote)}</textarea>
                <p class="text-sm muted" style="margin-top:0.5rem;">Tulisan ini tidak disimpan ke browser dan tidak ikut tersalin di ringkasan mana pun.</p>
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
            <p class="font-display" style="font-size:clamp(1.25rem,4vw,1.6rem);font-weight:700;line-height:1.35;">${escapeHtml(qObj.q)}</p>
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
              <p class="muted wrap-anywhere" style="font-weight:700;margin-bottom:1rem;">${escapeHtml(getBranchLabel(journey.cabang))}</p>
              <div class="section-stack">
                ${lines.map((line) => `
                  <p class="font-display" style="font-size:clamp(1.08rem,3.6vw,1.35rem);font-weight:600;line-height:1.45;">${escapeHtml(line)}</p>
                `).join('')}
              </div>
            </div>
            <p class="muted" style="line-height:1.6;">
              Tidak ada nilai di sini, tidak ada peringkat. Ini hanya cermin — supaya penghalangnya lebih terlihat, dan kita tahu bagian mana yang bisa mulai dibenahi dulu.
            </p>
            <div class="btn-row">
              <button type="button" class="btn btn-primary" id="btn-to-program">Lihat program 7 hari ${ICONS.arrowRight}</button>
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
            <div class="section-stack font-display" style="font-size:clamp(1.25rem,4.5vw,1.75rem);font-weight:600;line-height:1.4;">
              <p>Jangan lanjutkan bila Anda masih ragu untuk berubah.</p>
              <p>Jangan lanjutkan bila Anda belum siap memulainya pelan-pelan.</p>
              <p>Ambil keputusan dengan tenang — karena perubahan dimulai dari diri sendiri, bukan menunggu keadaan sempurna.</p>
            </div>
            <div class="divider"></div>
            <p style="font-size:1.05rem;line-height:1.65;">
              Checklist setelah ini bukan sekadar formalitas. Tidak banyak gunanya dicentang kalau hati belum berniat menjalaninya.
              <em>Allah tidak mengubah keadaan suatu kaum sampai mereka mengubah apa yang ada pada diri mereka sendiri. (QS. Ar-Ra’d: 11)</em>
            </p>
            <p class="font-display" style="margin-top:1.35rem;font-size:clamp(1.3rem,4.5vw,1.8rem);font-weight:700;line-height:1.35;">
              Jadi jawab dengan jujur, bukan dengan sopan.
            </p>
            <div class="list-stack" style="margin-top:1.75rem;">
              <button type="button" class="btn btn-primary btn-block-lg" id="btn-yakin">
                Saya yakin. Saya ingin berubah, dan saya siap menjalani 7 hari ini.
              </button>
              <button type="button" class="btn btn-outline btn-block-lg" style="background-color:var(--surface2);color:var(--muted);" id="btn-ragu">
                Saya masih ragu. Saya belum siap.
              </button>
            </div>
          </div>
        `;

        document.getElementById('btn-yakin').addEventListener('click', () => {
          updateActiveJourney((j) => ({
            ...j,
            gerbang: { status: 'yakin', tanggal: new Date().toISOString() }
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
            <div class="section-stack" style="font-size:1.06rem;line-height:1.65;">
              <p class="font-display" style="font-size:clamp(1.25rem,4.2vw,1.65rem);font-weight:600;line-height:1.4;">
                Tidak apa-apa. Kejujuran Anda barusan jauh lebih berharga daripada centang yang dipaksakan selama 7 hari.
              </p>
              <p>
                Berhenti sejenak untuk menenangkan hati adalah hal yang wajar. Saat belum siap, tidak perlu memaksa diri.
              </p>
              <p>
                Pintu ini tetap terbuka. Kapan pun Anda sudah merasa lebih siap, kembalilah — bukan untuk mengisi aplikasi, melainkan untuk mulai melangkah.
              </p>
            </div>
            <div class="list-stack" style="margin-top:1.75rem;">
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
        const steps = getStepsForJourney(journey);
        const komitmenOpts = getKomitmenForJourney(journey);
        const unlockedDay = getUnlockedDay(journey);
        if (state.activeDay > unlockedDay) {
          state.activeDay = unlockedDay;
        }
        const doneCount = countCompleted(journey);
        const allDone = doneCount >= 28;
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
          <p class="muted wrap-anywhere" style="line-height:1.55;">
            ${escapeHtml(getBranchLabel(journey.cabang))} · mulai ${escapeHtml(formatDate(journey.tanggalMulai))} · ${doneCount} dari 28 langkah selesai.
            Hari berikutnya terbuka otomatis sesuai tanggal agar ritme 7 hari berjalan bertahap.
          </p>
        `;

        // Komitmen Card
        html += `<div class="card">`;
        html += `<h2 class="font-display" style="font-size:1.2rem;font-weight:700;line-height:1.35;">Dari langkah ini, mana satu yang paling sanggup dimulai besok pagi? Pilih satu saja.</h2>`;
        if (journey.komitmen) {
          html += `
            <div style="margin-top:0.9rem;display:flex;flex-wrap:wrap;align-items:center;gap:0.65rem;">
              <div style="flex:1;min-width:0;display:flex;align-items:center;gap:0.55rem;padding:0.8rem 0.95rem;border-radius:0.75rem;background-color:var(--primary-soft);color:var(--primary);font-weight:700;">
                <span style="flex-shrink:0;">${ICONS.heart}</span>
                <span class="wrap-anywhere">${escapeHtml(journey.komitmen)}</span>
              </div>
              <button type="button" class="btn btn-outline btn-sm" id="btn-change-komitmen">Ganti</button>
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
        html += `<div>`;
        html += `<div class="day-pills" role="group" aria-label="Pilih hari">`;
        for (let d = 1; d <= 7; d++) {
          const isLocked = d > unlockedDay;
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
          html += `<p class="text-xs muted" style="margin-top:0.55rem;">Hari ${unlockedDay + 1} terbuka otomatis pada <strong>${escapeHtml(getUnlockDateForDay(journey, unlockedDay + 1))}</strong>.</p>`;
        }
        html += `</div>`;

        // Checklist Items for Active Day
        html += `<div class="list-stack">`;
        ITEM_KEYS.forEach((key) => {
          const checked = dayChecked.includes(key);
          html += `
            <div class="checklist-card ${checked ? 'done' : ''}">
              <button type="button" class="checklist-trigger" data-check="${key}" aria-pressed="${checked}">
                <span class="check-square">${checked ? ICONS.check : ''}</span>
                <span style="min-width:0;flex:1;">
                  <span style="display:flex;align-items:center;gap:0.45rem;font-weight:800;">
                    <span class="text-primary">${ITEM_ICONS[key]}</span>
                    ${ITEM_LABELS[key]}
                  </span>
                  ${key === 'doa' ? prog.doa.map((doaItem) => `
                    <span class="doa-box" style="display:block;">
                      <span class="doa-label" style="display:block;">${escapeHtml(doaItem.judul)}</span>
                      <span class="doa-latin" style="display:block;">${escapeHtml(doaItem.teks)}</span>
                      <span class="doa-arti" style="display:block;"><strong>Artinya:</strong> ${escapeHtml(doaItem.arti)}</span>
                      <span class="doa-sumber" style="display:block;">${escapeHtml(doaItem.sumber)}</span>
                      ${doaItem.catatan ? `<span class="doa-catatan" style="display:block;">${escapeHtml(doaItem.catatan)}</span>` : ''}
                    </span>
                  `).join('') : ''}
                  ${key === 'langkah' ? `<span style="display:block;margin-top:0.4rem;font-weight:600;line-height:1.45;" class="wrap-anywhere">${escapeHtml(steps[state.activeDay - 1])}</span>` : ''}
                  ${key === 'amalan' ? `<span style="display:block;margin-top:0.4rem;font-weight:600;line-height:1.45;" class="wrap-anywhere">${escapeHtml(prog.amalan)}</span>` : ''}
                  ${key === 'muhasabah' ? `<span style="display:block;margin-top:0.4rem;font-weight:600;line-height:1.45;" class="wrap-anywhere">${escapeHtml(prog.muhasabah)}</span>` : ''}
                </span>
              </button>
            </div>
          `;
        });
        html += `</div>`;

        // Final Reflection (shown when all 28 items completed)
        if (allDone && !journey.tindakLanjut) {
          html += `
            <div class="card-primary">
              <h2 class="font-display" style="font-size:1.25rem;font-weight:700;">Tujuh hari sudah dilewati. Jujur ya…</h2>
              <p style="margin-top:0.75rem;font-weight:600;">Bagaimana resah ekonomi Anda sekarang dibanding seminggu lalu?</p>
              <div class="grid-3">
                ${['Lebih ringan', 'Sama saja', 'Lebih berat'].map((opt) => `
                  <button type="button" class="chip-choice ${state.refleksiResah === opt ? 'selected' : ''}" data-ref-resah="${opt}">${opt}</button>
                `).join('')}
              </div>
              <p style="margin-top:1rem;font-weight:600;">Checklist mana yang paling berat dijalani?</p>
              <div class="grid-2">
                ${ITEM_KEYS.map((k) => {
                  const lbl = ITEM_LABELS[k];
                  return `<button type="button" class="chip-choice ${state.refleksiBerat === lbl ? 'selected' : ''}" data-ref-berat="${lbl}">${lbl}</button>`;
                }).join('')}
              </div>
              <button type="button" class="btn btn-primary" id="btn-save-refleksi" style="margin-top:1rem;" ${(!state.refleksiResah || !state.refleksiBerat) ? 'disabled' : ''}>
                ${ICONS.check} Simpan refleksi
              </button>
            </div>
          `;
        }

        if (journey.tindakLanjut) {
          html += `
            <div class="card-primary">
              <h2 class="font-display" style="display:flex;align-items:center;gap:0.5rem;font-size:1.2rem;font-weight:700;">
                <span class="text-primary">${ICONS.book}</span> Refleksi setelah 7 hari
              </h2>
              <p style="margin-top:0.5rem;font-weight:600;">Resah ekonomi sekarang: <span class="text-primary">${escapeHtml(journey.tindakLanjut.resah)}</span></p>
              <p style="margin-top:0.25rem;font-weight:600;">Checklist paling berat: <span class="text-primary">${escapeHtml(journey.tindakLanjut.berat)}</span></p>
              <p class="muted" style="margin-top:0.65rem;line-height:1.55;">
                Yang paling berat memang yang paling perlu dijaga pelan-pelan. Ulangi program ini dari Hari 1 bila perlu — memantaskan diri itu bukan lomba, melainkan kebiasaan.
              </p>
            </div>
          `;
        }

        // Summary Card
        html += `
          <div class="card">
            <h2 class="font-display" style="display:flex;align-items:center;gap:0.5rem;font-size:1.2rem;font-weight:700;">
              <span class="text-primary">${ICONS.listChecks}</span> Ringkasan perjalanan
            </h2>
            <textarea class="textarea textarea-mono" readonly rows="10" aria-label="Ringkasan perjalanan" style="margin-top:0.75rem;">${escapeHtml(summary)}</textarea>
            <div class="btn-row" style="margin-top:0.85rem;">
              <button type="button" class="btn btn-outline" id="btn-copy-summary">
                ${state.copied ? ICONS.check : ICONS.copy} ${state.copied ? 'Tersalin!' : 'Salin ringkasan'}
              </button>
              <button type="button" class="btn btn-outline" id="btn-read-cermin">Baca lagi cerminnya</button>
              <button type="button" class="btn btn-outline" id="btn-prog-new">${ICONS.rotate} Mulai perjalanan baru</button>
            </div>
          </div>
        `;

        // Prev/Next Day
        html += `
          <div class="btn-between">
            <button type="button" class="btn btn-outline" id="btn-day-prev" ${state.activeDay <= 1 ? 'disabled' : ''}>${ICONS.chevronLeft} Hari sebelumnya</button>
            <button type="button" class="btn btn-primary" id="btn-day-next" ${state.activeDay >= unlockedDay ? 'disabled' : ''}>Hari berikutnya ${ICONS.arrowRight}</button>
          </div>
        `;

        html += '</div>';
        container.innerHTML = html;

        // Bind events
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

        document.getElementById('btn-copy-summary').addEventListener('click', () => copyToClipboard(summary));
        document.getElementById('btn-read-cermin').addEventListener('click', () => goTo('cermin'));
        document.getElementById('btn-prog-new').addEventListener('click', startNewJourney);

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
          default: renderResah(content);
        }
      }

      // Global Header Events
      document.getElementById('btn-home').addEventListener('click', () => goTo('resah'));
      document.getElementById('btn-theme').addEventListener('click', () => {
        state.dark = !state.dark;
        document.body.classList.toggle('theme-dark', state.dark);
        try {
          localStorage.setItem(THEME_KEY, state.dark ? 'dark' : 'light');
        } catch {
          // ignore storage error for theme toggle
        }
        renderHeader();
      });

      // Boot
      loadFromStorage();
      render();
    })();
