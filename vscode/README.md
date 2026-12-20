# Aksara Jawa

Ekstensi VS Code untuk memeriksa dan menulis **Aksara Jawa** (blok Unicode Javanese, U+A980–U+A9DF) langsung di editor. Hitung karakter Jawa di berkas atau pilihan, temukan karakter yang tidak biasa, ubah teks Latin yang dipilih menjadi Aksara Jawa dan sebaliknya, lalu sisipkan karakter yang dibutuhkan. Semua berjalan offline, tanpa pelacakan.

## Fitur

- **Hitung karakter Aksara Jawa**: laporan untuk seluruh berkas, atau hanya teks yang dipilih, berisi jumlah karakter blok Javanese, perkiraan jumlah gugus aksara, titik kode di dalam blok yang tidak ditetapkan Unicode, dan tabel tiap karakter (kode, nama Unicode, jenis, jumlah).
- **Deteksi karakter di luar blok Javanese**: daftar karakter Latin atau simbol lain yang tercampur di teks Jawa, serta titik kode tak ditetapkan (U+A9CE, U+A9DA–U+A9DD) dengan kursor yang langsung dipindah ke yang pertama.
- **Ubah pilihan**: *Latin ke Aksara Jawa* (dengan pilihan aksara murda untuk huruf kapital dan aksara swara untuk vokal awal kata) dan *Aksara Jawa ke Latin*. Tersedia juga di menu klik kanan saat ada teks yang dipilih.
- **Sisipkan karakter Aksara Jawa**: pilih dari 91 karakter yang ditetapkan, dikelompokkan menjadi aksara, sandhangan, angka, dan tanda baca; bisa dicari lewat kode atau nama Unicode.
- **Salin sebagai Aksara Jawa**: menyalin hasil alih aksara berkas atau pilihan ke papan klip tanpa mengubah teks asli.

## Cara pakai

1. Buka berkas teks.
2. Buka Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) dan ketik **Aksara Jawa**.
3. Pilih perintah yang diinginkan. Untuk mengubah teks, sorot teks terlebih dahulu.

| Perintah | Fungsi |
|---|---|
| Aksara Jawa: Hitung karakter Aksara Jawa (berkas/pilihan) | Laporan jumlah dan rincian karakter |
| Aksara Jawa: Deteksi karakter di luar blok Javanese | Karakter lain dan titik kode tak ditetapkan |
| Aksara Jawa: Ubah pilihan: Latin ke Aksara Jawa | Mengganti teks Latin yang dipilih |
| Aksara Jawa: Ubah pilihan: Aksara Jawa ke Latin | Mengganti teks Aksara Jawa yang dipilih |
| Aksara Jawa: Sisipkan karakter Aksara Jawa | Menyisipkan satu karakter di kursor |
| Aksara Jawa: Salin berkas/pilihan sebagai Aksara Jawa | Menyalin hasil alih aksara |

## Catatan penulisan

Alih aksara hanya mengubah sistem tulisan, bukan menerjemahkan makna. Huruf **e** tanpa tanda dibaca pepet; tulis **é** atau **è** untuk taling. Arah balik membaca vokal awal kata yang ditulis dengan aksara ha sebagai `ha…`. Hasil adalah saran; pilihan ejaan untuk nama dan kata serapan dapat berbeda, jadi periksa kembali untuk keperluan penting.

Agar aksara tampil benar di editor, pasang font yang mendukung Aksara Jawa, misalnya Noto Sans Javanese. Panduan memilih [font Jawa Unicode](https://alihaksarajawa.id/blog/font-aksara-jawa/) menjelaskan cara mengatasi aksara yang tampil sebagai kotak.

## Privasi

Tidak ada permintaan jaringan, telemetri, atau akun.

## Lisensi

MIT. Dibuat oleh Alih Aksara Jawa.
