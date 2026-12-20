'use strict';
// Uji alur perintah ekstensi dengan modul 'vscode' tiruan.
const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('module');
const path = require('path');
const lib = require(path.join(__dirname, '..', '..', '..', 'alih-aksara-jawa', 'src', 'index.js'));

function pos(line, character) { return { line, character, translate(dl, dc) { return pos(this.line + dl, this.character + dc); } }; }

function buatVscode(docText, selections, jawabanQuickPick) {
  const state = { text: docText, panels: [], pesan: [], clipboard: '', quickpickJudul: [] };
  const doc = {
    fileName: '/tmp/contoh.txt',
    getText(range) {
      if (!range) return state.text;
      const lines = state.text.split('\n');
      const off = (p) => lines.slice(0, p.line).reduce((a, l) => a + l.length + 1, 0) + p.character;
      return state.text.slice(off(range.start), off(range.end));
    },
    offsetAt(p) { const lines = state.text.split('\n'); return lines.slice(0, p.line).reduce((a, l) => a + l.length + 1, 0) + p.character; },
    positionAt(o) { const before = state.text.slice(0, o).split('\n'); return pos(before.length - 1, before[before.length - 1].length); },
    lineAt(n) { return { range: {} }; },
  };
  const editor = {
    document: doc,
    selections,
    selection: selections[0],
    revealRange() {},
    async edit(fn) {
      const edits = [];
      fn({ replace(range, text) { edits.push({ range, text }); } });
      // terapkan dari belakang
      const lines = state.text.split('\n');
      const off = (p) => lines.slice(0, p.line).reduce((a, l) => a + l.length + 1, 0) + p.character;
      edits.sort((a, b) => off(b.range.start) - off(a.range.start));
      for (const e of edits) state.text = state.text.slice(0, off(e.range.start)) + e.text + state.text.slice(off(e.range.end));
    },
  };
  const vscode = {
    ViewColumn: { Beside: 2 },
    Selection: function (a, b) { this.start = a; this.end = b; this.isEmpty = a.line === b.line && a.character === b.character; },
    Uri: { file: (f) => f },
    window: {
      activeTextEditor: editor,
      showInformationMessage: (m) => state.pesan.push(m),
      showWarningMessage: (m) => state.pesan.push(m),
      setStatusBarMessage: (m) => state.pesan.push(m),
      showQuickPick: async (items, o) => { state.quickpickJudul.push(o && o.title); const j = jawabanQuickPick.shift(); return j === undefined ? items[0] : items[j]; },
      createWebviewPanel: (id, judul) => { const p = { id, judul, webview: { html: '' }, reveal() {}, onDidDispose() {} }; state.panels.push(p); return p; },
    },
    commands: { registerCommand: (id, fn) => { state.cmds = state.cmds || {}; state.cmds[id] = fn; return { dispose() {} }; } },
    env: { clipboard: { writeText: async (t) => { state.clipboard = t; } } },
  };
  return { vscode, state, editor };
}

function muat(vscode) {
  const ext = require('../extension.js');
  const context = { subscriptions: [] };
  const cmds = ext._test.activate(vscode, context);
  return cmds;
}

const sel = (l1, c1, l2, c2) => ({ start: pos(l1, c1), end: pos(l2, c2), isEmpty: l1 === l2 && c1 === c2 });

test('semua perintah terdaftar sesuai package.json', () => {
  const { vscode, state } = buatVscode('', [sel(0, 0, 0, 0)], []);
  muat(vscode);
  const pkg = require('../package.json');
  assert.deepEqual(Object.keys(state.cmds).sort(), pkg.contributes.commands.map((c) => c.command).sort());
});

test('ubah pilihan Latin ke Aksara Jawa (opsi biasa) sama dengan pustaka', async () => {
  const teks = 'matur nuwun\nlain';
  const { vscode, state } = buatVscode(teks, [sel(0, 0, 0, 11)], [0]);
  const cmds = muat(vscode);
  await cmds['aksaraJawa.latinKeJawa']();
  assert.equal(state.text, lib.keAksara('matur nuwun') + '\nlain');
});

test('ubah pilihan dengan murda', async () => {
  const { vscode, state } = buatVscode('Surabaya', [sel(0, 0, 0, 8)], [1]);
  const cmds = muat(vscode);
  await cmds['aksaraJawa.latinKeJawa']();
  assert.equal(state.text, lib.keAksara('Surabaya', { murda: true }));
});

test('ubah pilihan Aksara Jawa ke Latin', async () => {
  const j = lib.keAksara('hanacaraka');
  const { vscode, state } = buatVscode(j, [sel(0, 0, 0, j.length)], []);
  const cmds = muat(vscode);
  await cmds['aksaraJawa.jawaKeLatin']();
  assert.equal(state.text, 'hanacaraka');
});

test('tanpa pilihan: ubah tidak mengubah apa pun', async () => {
  const { vscode, state } = buatVscode('abc', [sel(0, 1, 0, 1)], []);
  const cmds = muat(vscode);
  await cmds['aksaraJawa.latinKeJawa']();
  assert.equal(state.text, 'abc');
  assert.ok(state.pesan.some((p) => /Pilih/.test(p)));
});

test('laporan hitung menampilkan jumlah dan lolos HTML', async () => {
  const { vscode, state } = buatVscode('<b>ꦏꦏ</b>', [sel(0, 0, 0, 0)], []);
  const cmds = muat(vscode);
  await cmds['aksaraJawa.hitungKarakter']();
  const html = state.panels[0].webview.html;
  assert.match(html, /<b>2<\/b>karakter blok Javanese/);
  assert.ok(html.includes('JAVANESE LETTER KA'));
  assert.ok(html.includes('lang="id"'));
});

test('deteksi titik kode tak ditetapkan memindah kursor', async () => {
  const { vscode, state, editor } = buatVscode('ꦏ\uA9CE', [sel(0, 0, 0, 0)], []);
  const cmds = muat(vscode);
  await cmds['aksaraJawa.deteksiDiLuarBlok']();
  assert.equal(editor.selection.start.character, 1);
  assert.ok(state.pesan.some((p) => /A9CE/.test(p)));
});

test('sisipkan karakter menambah karakter di kursor', async () => {
  const { vscode, state } = buatVscode('', [sel(0, 0, 0, 0)], [3, 0]);
  const cmds = muat(vscode);
  await cmds['aksaraJawa.sisipkanKarakter']();
  assert.equal(state.text, '꧐');
});

test('salin sebagai Aksara Jawa', async () => {
  const { vscode, state } = buatVscode('hanacaraka', [sel(0, 0, 0, 0)], []);
  const cmds = muat(vscode);
  await cmds['aksaraJawa.salinSebagaiJawa']();
  assert.equal(state.clipboard, 'ꦲꦤꦕꦫꦏ');
});
