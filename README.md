# font-aksara-jawa

Alat untuk memeriksa apakah sebuah font dapat menampilkan **Aksara Jawa** (blok Unicode Javanese, U+A980–U+A9DF) atau hanya menampilkan kotak kosong (tofu). Berupa satu berkas HTML yang berjalan offline di peramban, tanpa pemasangan dan tanpa pelacakan.

Panduan memilih font dan mengatasi aksara yang tampil kotak ada di halaman [Font Aksara Jawa](https://alihaksarajawa.id/blog/font-aksara-jawa/) milik Alih Aksara Jawa.

## Cek Font Aksara Jawa (`html/cek-font-aksara-jawa.html`)

Unduh berkas dari [rilis v1.0.0](https://github.com/nbkdevs/font-aksara-jawa/releases/tag/v1.0.0) atau dari folder `html/`, lalu buka di peramban (Chrome, Edge, Firefox, atau Safari).

Fitur:
- Pilih font yang terpasang dari daftar, ketik nama font, atau buka berkas font (.ttf, .otf, .woff, .woff2) dari komputer
- Ringkasan jumlah karakter yang didukung dan tidak didukung dari 91 karakter yang ditetapkan di blok Javanese
- Kisi seluruh blok U+A980–U+A9DF: karakter yang tidak dimiliki font tampil sebagai kotak silang dari font pembanding dan ditandai merah
- Tabel rinci berisi kode, karakter, nama Unicode, jenis, dan status
- Daftar font umum yang biasa memuat Aksara Jawa (misalnya Noto Sans Javanese, Javanese Text, Tuladha Jejeg)
- Uji susunan untuk sandhangan, pasangan, cakra, keret, pengkal, rekan, angka, dan tanda baca, dibandingkan dengan tampilan biasa peramban

### Cara kerja
Peramban biasanya mengganti karakter yang tidak ada di font yang dipilih dengan font lain di perangkat, sehingga aksara bisa tetap tampil walau font itu tidak memuatnya. Alat ini menaruh font pembanding kecil di akhir rantai font. Font pembanding memetakan setiap titik kode Javanese ke kotak silang. Bila gambar karakter dengan font yang diperiksa + pembanding sama persis dengan gambar memakai pembanding saja, berarti font yang diperiksa tidak menyediakan glyph itu. Tanda gabung (sandhangan) diuji setelah aksara dasar buatan milik font pembanding (U+E000), karena tanda gabung tanpa dasar tidak selalu digambar.

Font pembanding dibuat dengan `tools/buat_font_pembanding.py` (fontTools) dan disertakan di dalam berkas HTML sebagai data base64, sehingga berkas tetap berdiri sendiri.

Hasil pemeriksaan adalah petunjuk, bukan jaminan; tampilan akhir tetap bergantung pada peramban, sistem operasi, dan aplikasi tujuan.

## Ekstensi VS Code

Untuk memeriksa dukungan font langsung di editor, tersedia ekstensi [Aksara Jawa di Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=nbkdevs.aksara-jawa).

## Struktur
- `html/cek-font-aksara-jawa.html` — alat pemeriksa font (satu berkas)
- `tools/buat_font_pembanding.py` — pembuat font pembanding (`pembanding.ttf`)

## Lisensi
MIT. Font pembanding dibuat sendiri untuk alat ini. Dibuat oleh Alih Aksara Jawa. Kontak: nbkdevs@gmail.com.
