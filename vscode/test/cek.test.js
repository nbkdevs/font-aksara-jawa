'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const cek = require('../lib/cek.js');
const lib = require(path.join(__dirname, '..', '..', '..', 'alih-aksara-jawa', 'src', 'index.js'));

test('91 karakter ditetapkan di blok dan daftar karakter', () => {
  assert.equal(cek.daftarKarakter().length, 91);
});

test('hitung: karakter Jawa, lain, dan tak ditetapkan', () => {
  const h = cek.hitung('ꦩꦠꦸꦂ abc ꯍ');
  assert.equal(h.jumlahJawa, 4);
  assert.ok(h.karakterLain.some((k) => k.karakter === 'a'));
  const t2 = cek.hitung('\uA9CE');
  assert.equal(t2.takDitetapkan, 1);
});

test('konversi sama dengan pustaka JS pada banyak masukan dan opsi', () => {
  const kata = ['hanacaraka', 'matur nuwun', 'Sugeng enjang, kula Budi saking Surabaya 2026.', 'kraton', 'yogyakarta', 'sampun', 'fatwa', 'kréta', 'putra', 'aksara jawa', 'Surabaya', 'ibu', 'bahasa', ''];
  for (const w of kata) {
    for (const opsi of [{}, { murda: true }, { swara: true }, { murda: true, swara: true }]) {
      assert.equal(cek.latinKeJawa(w, opsi), lib.keAksara(w, opsi), w + JSON.stringify(opsi));
    }
    const j = lib.keAksara(w);
    assert.equal(cek.jawaKeLatin(j), lib.keLatin(j), 'balik ' + w);
  }
  // acak
  const huruf = 'abcdeghijklmnoprstuwyéè ,.0123';
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 500; i++) {
    let s = '';
    const n = Math.floor(rnd() * 20);
    for (let k = 0; k < n; k++) s += huruf[Math.floor(rnd() * huruf.length)];
    const opsi = { murda: rnd() < 0.5, swara: rnd() < 0.5 };
    assert.equal(cek.latinKeJawa(s, opsi), lib.keAksara(s, opsi));
    assert.equal(cek.jawaKeLatin(cek.latinKeJawa(s, opsi)), lib.keLatin(lib.keAksara(s, opsi)));
  }
});

test('tidakDitetapkan menemukan U+A9CE', () => {
  assert.equal(cek.tidakDitetapkan('ꦏ\uA9CE').length, 1);
  assert.equal(cek.tidakDitetapkan('ꦏ').length, 0);
});
