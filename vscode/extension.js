'use strict';
// Ekstensi VS Code "Aksara Jawa": cek/hitung karakter Jawa, deteksi karakter tak ditetapkan,
// alih aksara pilihan Latin <-> Aksara Jawa, sisipkan karakter. Semua berjalan lokal.
const cek = require('./lib/cek.js');

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Ambil teks yang akan diperiksa: gabungan semua seleksi yang tidak kosong, atau seluruh dokumen. */
function ambilTeks(editor) {
  const sels = editor.selections.filter((s) => !s.isEmpty);
  if (sels.length) return { teks: sels.map((s) => editor.document.getText(s)).join('\n'), sumber: 'pilihan' };
  return { teks: editor.document.getText(), sumber: 'seluruh berkas' };
}

function tabelKarakter(daftar, denganNama) {
  if (!daftar.length) return '<p class="kosong">Tidak ada.</p>';
  const rows = daftar.map((k) => '<tr><td class="aksara">' + esc(k.karakter) + '</td><td><code>' + esc(k.kode) + '</code></td>' +
    (denganNama ? '<td>' + esc(k.nama || '—') + '</td><td>' + esc(k.jenis) + '</td>' : '') +
    '<td class="angka">' + k.jumlah + '</td></tr>').join('');
  return '<table><thead><tr><th>Karakter</th><th>Kode</th>' + (denganNama ? '<th>Nama Unicode</th><th>Jenis</th>' : '') + '<th>Jumlah</th></tr></thead><tbody>' + rows + '</tbody></table>';
}

function halamanLaporan(judul, isi) {
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\';">' +
    '<style>' +
    'body{font-family:var(--vscode-font-family);color:var(--vscode-foreground);padding:12px 20px;line-height:1.5}' +
    '.aksara{font-family:"Noto Sans Javanese","Javanese Text","Tuladha Jejeg",serif;font-size:1.8em}' +
    'table{border-collapse:collapse;margin:8px 0 16px}th,td{border:1px solid var(--vscode-panel-border,#6664);padding:4px 10px;text-align:left}' +
    '.angka{text-align:right}.kartu{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0}.kartu div{border:1px solid var(--vscode-panel-border,#6664);border-radius:6px;padding:8px 14px;min-width:120px}' +
    '.kartu b{display:block;font-size:1.6em}.kosong{opacity:.7}.catatan{opacity:.8;font-size:.92em}' +
    '</style></head><body><h1>' + esc(judul) + '</h1>' + isi +
    '<p class="catatan">Hasil berupa saran; periksa kembali untuk keperluan penting. Bila aksara tampil sebagai kotak, pasang font Aksara Jawa (misalnya Noto Sans Javanese).</p>' +
    '</body></html>';
}

function buatLaporan(hasil, sumber, namaBerkas) {
  const isi =
    '<p>Sumber: <b>' + esc(sumber) + '</b> pada <code>' + esc(namaBerkas) + '</code></p>' +
    '<div class="kartu">' +
    '<div><b>' + hasil.jumlahJawa + '</b>karakter blok Javanese</div>' +
    '<div><b>' + hasil.gugusPerkiraan + '</b>aksara dasar/angka/tanda (perkiraan gugus)</div>' +
    '<div><b>' + hasil.takDitetapkan + '</b>titik kode tak ditetapkan di blok</div>' +
    '<div><b>' + hasil.totalTitikKode + '</b>total titik kode</div>' +
    '</div>' +
    '<h2>Karakter Aksara Jawa (U+A980–U+A9DF)</h2>' + tabelKarakter(hasil.karakterJawa, true) +
    '<h2>Karakter lain di luar blok (tanpa spasi)</h2>' + tabelKarakter(hasil.karakterLain, false);
  return halamanLaporan('Laporan karakter Aksara Jawa', isi);
}

function activate(vscode, context) {
  const panels = {};
  function tampilkanPanel(id, judul, html) {
    if (panels[id]) { panels[id].webview.html = html; panels[id].reveal(vscode.ViewColumn.Beside, true); return; }
    const p = vscode.window.createWebviewPanel(id, judul, { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true }, { enableScripts: false });
    p.webview.html = html;
    p.onDidDispose(() => { delete panels[id]; });
    panels[id] = p;
  }

  function perluEditor() {
    const e = vscode.window.activeTextEditor;
    if (!e) vscode.window.showInformationMessage('Buka berkas teks terlebih dahulu.');
    return e;
  }

  async function ubahPilihan(arah) {
    const editor = perluEditor();
    if (!editor) return;
    const sels = editor.selections.filter((s) => !s.isEmpty);
    if (!sels.length) {
      vscode.window.showInformationMessage('Pilih (sorot) teks yang ingin diubah terlebih dahulu.');
      return;
    }
    let opsi = {};
    if (arah === 'keJawa') {
      const pilih = await vscode.window.showQuickPick([
        { label: 'Biasa', description: 'tanpa aksara murda dan swara', opsi: {} },
        { label: 'Aksara murda', description: 'huruf kapital N, K, T, S, P, G, B ditulis dengan aksara murda', opsi: { murda: true } },
        { label: 'Aksara swara', description: 'vokal di awal kata ditulis dengan aksara swara', opsi: { swara: true } },
        { label: 'Murda + swara', description: 'kedua opsi', opsi: { murda: true, swara: true } },
      ], { title: 'Ubah pilihan Latin ke Aksara Jawa', placeHolder: 'Pilih cara penulisan' });
      if (!pilih) return;
      opsi = pilih.opsi;
    }
    let jumlah = 0;
    await editor.edit((eb) => {
      for (const s of sels) {
        const asli = editor.document.getText(s);
        const baru = arah === 'keJawa' ? cek.latinKeJawa(asli, opsi) : cek.jawaKeLatin(asli);
        if (baru !== asli) { eb.replace(s, baru); jumlah++; }
      }
    });
    vscode.window.setStatusBarMessage(jumlah ? 'Aksara Jawa: ' + jumlah + ' pilihan diubah' : 'Aksara Jawa: tidak ada perubahan', 3000);
  }

  const cmds = {
    'aksaraJawa.hitungKarakter': () => {
      const editor = perluEditor();
      if (!editor) return;
      const { teks, sumber } = ambilTeks(editor);
      const h = cek.hitung(teks);
      const nama = editor.document.fileName.split(/[\\/]/).pop();
      tampilkanPanel('aksaraJawa.laporan', 'Laporan Aksara Jawa', buatLaporan(h, sumber, nama));
      vscode.window.setStatusBarMessage('Aksara Jawa (' + sumber + '): ' + h.jumlahJawa + ' karakter blok Javanese', 5000);
    },

    'aksaraJawa.deteksiDiLuarBlok': async () => {
      const editor = perluEditor();
      if (!editor) return;
      const sels = editor.selections.filter((x) => !x.isEmpty);
      const sumber = sels.length ? 'pilihan' : 'seluruh berkas';
      const teks = sels.length ? sels.map((x) => editor.document.getText(x)).join('\n') : editor.document.getText();
      const h = cek.hitung(teks);
      // posisi tiap titik kode tak ditetapkan di dokumen (offset dokumen)
      const tak = [];
      const bagian = sels.length ? sels.map((x) => [editor.document.offsetAt(x.start), editor.document.getText(x)]) : [[0, teks]];
      for (const [dasar, isi] of bagian) for (const t of cek.tidakDitetapkan(isi)) tak.push(Object.assign({}, t, { offset: dasar + t.indeks }));
      const lain = h.karakterLain;
      const pilih = [];
      if (tak.length) pilih.push({ label: '$(warning) Titik kode tak ditetapkan di blok Javanese', description: tak.length + ' ditemukan', aksi: 'tak' });
      if (lain.length) pilih.push({ label: '$(symbol-text) Karakter di luar blok Javanese', description: lain.reduce((a, k) => a + k.jumlah, 0) + ' karakter, ' + lain.length + ' jenis', aksi: 'lain' });
      if (!pilih.length) { vscode.window.showInformationMessage('Aksara Jawa: ' + sumber + ' hanya berisi karakter blok Javanese yang ditetapkan (dan spasi).'); return; }
      const k = pilih.length === 1 ? pilih[0] : await vscode.window.showQuickPick(pilih, { title: 'Deteksi karakter (' + sumber + ')' });
      if (!k) return;
      if (k.aksi === 'tak') {
        const posisi = editor.document.positionAt(tak[0].offset);
        editor.selection = new vscode.Selection(posisi, posisi.translate(0, 1));
        editor.revealRange(editor.selection);
        vscode.window.showWarningMessage('Ditemukan ' + tak.length + ' titik kode tak ditetapkan: ' + Array.from(new Set(tak.map((t) => t.kode))).join(', ') + '. Kursor dipindah ke yang pertama.');
      } else {
        const html = '<p>Sumber: <b>' + esc(sumber) + '</b>. Karakter blok Javanese: ' + h.jumlahJawa + '.</p><h2>Karakter di luar blok U+A980–U+A9DF</h2>' + tabelKarakter(lain, false);
        tampilkanPanel('aksaraJawa.luar', 'Karakter di luar blok Javanese', halamanLaporan('Karakter di luar blok Javanese', html));
      }
    },

    'aksaraJawa.latinKeJawa': () => ubahPilihan('keJawa'),
    'aksaraJawa.jawaKeLatin': () => ubahPilihan('keLatin'),

    'aksaraJawa.sisipkanKarakter': async () => {
      const editor = perluEditor();
      if (!editor) return;
      const grup = [
        { label: 'Semua karakter', filter: () => true },
        { label: 'Aksara dasar dan swara', filter: (k) => k.jenis === 'aksara' },
        { label: 'Sandhangan dan tanda gabung', filter: (k) => k.jenis === 'sandhangan/tanda gabung' },
        { label: 'Angka Jawa', filter: (k) => k.jenis === 'angka' },
        { label: 'Tanda baca (pada)', filter: (k) => k.jenis === 'tanda baca' },
      ];
      const g = await vscode.window.showQuickPick(grup, { title: 'Sisipkan karakter Aksara Jawa', placeHolder: 'Pilih kelompok' });
      if (!g) return;
      const items = cek.daftarKarakter().filter(g.filter).map((k) => ({ label: k.karakter + '  ' + k.kode, description: k.nama, detail: k.jenis, karakter: k.karakter }));
      const pilih = await vscode.window.showQuickPick(items, { title: 'Sisipkan karakter Aksara Jawa: ' + g.label, placeHolder: 'Ketik kode (misalnya A98F) atau nama', matchOnDescription: true });
      if (!pilih) return;
      await editor.edit((eb) => { for (const s of editor.selections) eb.replace(s, pilih.karakter); });
    },

    'aksaraJawa.salinSebagaiJawa': async () => {
      const editor = perluEditor();
      if (!editor) return;
      const { teks } = ambilTeks(editor);
      await vscode.env.clipboard.writeText(cek.latinKeJawa(teks));
      vscode.window.setStatusBarMessage('Aksara Jawa: hasil alih aksara disalin ke papan klip', 3000);
    },
  };

  for (const [id, fn] of Object.entries(cmds)) context.subscriptions.push(vscode.commands.registerCommand(id, fn));
  return cmds;
}

function deactivate() {}

module.exports = {
  activate: (context) => activate(require('vscode'), context),
  deactivate,
  _test: { activate, ambilTeks, buatLaporan, halamanLaporan },
};
