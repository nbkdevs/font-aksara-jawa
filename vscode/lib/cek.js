'use strict';
// Pemeriksaan teks Aksara Jawa (blok Unicode Javanese U+A980–U+A9DF). Tanpa dependensi.
const { keAksara, keLatin } = require('./alih.js');

const AWAL = 0xA980, AKHIR = 0xA9DF;

// Nama Unicode (bagian setelah "JAVANESE ") untuk 91 karakter yang ditetapkan.
const NAMA = {
  0xA980: 'SIGN PANYANGGA', 0xA981: 'SIGN CECAK', 0xA982: 'SIGN LAYAR', 0xA983: 'SIGN WIGNYAN',
  0xA984: 'LETTER A', 0xA985: 'LETTER I KAWI', 0xA986: 'LETTER I', 0xA987: 'LETTER II', 0xA988: 'LETTER U',
  0xA989: 'LETTER PA CEREK', 0xA98A: 'LETTER NGA LELET', 0xA98B: 'LETTER NGA LELET RASWADI', 0xA98C: 'LETTER E',
  0xA98D: 'LETTER AI', 0xA98E: 'LETTER O', 0xA98F: 'LETTER KA', 0xA990: 'LETTER KA SASAK', 0xA991: 'LETTER KA MURDA',
  0xA992: 'LETTER GA', 0xA993: 'LETTER GA MURDA', 0xA994: 'LETTER NGA', 0xA995: 'LETTER CA', 0xA996: 'LETTER CA MURDA',
  0xA997: 'LETTER JA', 0xA998: 'LETTER NYA MURDA', 0xA999: 'LETTER JA MAHAPRANA', 0xA99A: 'LETTER NYA',
  0xA99B: 'LETTER TTA', 0xA99C: 'LETTER TTA MAHAPRANA', 0xA99D: 'LETTER DDA', 0xA99E: 'LETTER DDA MAHAPRANA',
  0xA99F: 'LETTER NA MURDA', 0xA9A0: 'LETTER TA', 0xA9A1: 'LETTER TA MURDA', 0xA9A2: 'LETTER DA',
  0xA9A3: 'LETTER DA MAHAPRANA', 0xA9A4: 'LETTER NA', 0xA9A5: 'LETTER PA', 0xA9A6: 'LETTER PA MURDA',
  0xA9A7: 'LETTER BA', 0xA9A8: 'LETTER BA MURDA', 0xA9A9: 'LETTER MA', 0xA9AA: 'LETTER YA', 0xA9AB: 'LETTER RA',
  0xA9AC: 'LETTER RA AGUNG', 0xA9AD: 'LETTER LA', 0xA9AE: 'LETTER WA', 0xA9AF: 'LETTER SA MURDA',
  0xA9B0: 'LETTER SA MAHAPRANA', 0xA9B1: 'LETTER SA', 0xA9B2: 'LETTER HA', 0xA9B3: 'SIGN CECAK TELU',
  0xA9B4: 'VOWEL SIGN TARUNG', 0xA9B5: 'VOWEL SIGN TOLONG', 0xA9B6: 'VOWEL SIGN WULU', 0xA9B7: 'VOWEL SIGN WULU MELIK',
  0xA9B8: 'VOWEL SIGN SUKU', 0xA9B9: 'VOWEL SIGN SUKU MENDUT', 0xA9BA: 'VOWEL SIGN TALING', 0xA9BB: 'VOWEL SIGN DIRGA MURE',
  0xA9BC: 'VOWEL SIGN PEPET', 0xA9BD: 'CONSONANT SIGN KERET', 0xA9BE: 'CONSONANT SIGN PENGKAL', 0xA9BF: 'CONSONANT SIGN CAKRA',
  0xA9C0: 'PANGKON', 0xA9C1: 'LEFT RERENGGAN', 0xA9C2: 'RIGHT RERENGGAN', 0xA9C3: 'PADA ANDAP', 0xA9C4: 'PADA MADYA',
  0xA9C5: 'PADA LUHUR', 0xA9C6: 'PADA WINDU', 0xA9C7: 'PADA PANGKAT', 0xA9C8: 'PADA LINGSA', 0xA9C9: 'PADA LUNGSI',
  0xA9CA: 'PADA ADEG', 0xA9CB: 'PADA ADEG ADEG', 0xA9CC: 'PADA PISELEH', 0xA9CD: 'TURNED PADA PISELEH', 0xA9CF: 'PANGRANGKEP',
  0xA9D0: 'DIGIT ZERO', 0xA9D1: 'DIGIT ONE', 0xA9D2: 'DIGIT TWO', 0xA9D3: 'DIGIT THREE', 0xA9D4: 'DIGIT FOUR',
  0xA9D5: 'DIGIT FIVE', 0xA9D6: 'DIGIT SIX', 0xA9D7: 'DIGIT SEVEN', 0xA9D8: 'DIGIT EIGHT', 0xA9D9: 'DIGIT NINE',
  0xA9DE: 'PADA TIRTA TUMETES', 0xA9DF: 'PADA ISEN-ISEN',
};

const GABUNG = new Set([0xA980, 0xA981, 0xA982, 0xA983, 0xA9B3, 0xA9B4, 0xA9B5, 0xA9B6, 0xA9B7, 0xA9B8, 0xA9B9, 0xA9BA, 0xA9BB, 0xA9BC, 0xA9BD, 0xA9BE, 0xA9BF, 0xA9C0]);

function hex(cp) { return 'U+' + cp.toString(16).toUpperCase().padStart(4, '0'); }
function diBlok(cp) { return cp >= AWAL && cp <= AKHIR; }

function jenis(cp) {
  if (!diBlok(cp)) return 'di luar blok';
  if (NAMA[cp] === undefined) return 'tidak ditetapkan';
  if (cp >= 0xA9D0 && cp <= 0xA9D9) return 'angka';
  if (cp >= 0xA9C1) return 'tanda baca';
  if (GABUNG.has(cp)) return 'sandhangan/tanda gabung';
  return 'aksara';
}

function namaUnicode(cp) {
  if (NAMA[cp] !== undefined) return 'JAVANESE ' + NAMA[cp];
  if (diBlok(cp)) return '(tidak ditetapkan di blok Javanese)';
  return '';
}

/** Karakter yang ditetapkan di blok Javanese: daftar {cp, kode, karakter, nama, jenis}. */
function daftarKarakter() {
  return Object.keys(NAMA).map(Number).sort((a, b) => a - b).map((cp) => ({
    cp, kode: hex(cp), karakter: String.fromCodePoint(cp), nama: namaUnicode(cp), jenis: jenis(cp),
  }));
}

/**
 * Hitung karakter dalam teks.
 * Mengembalikan total titik kode, jumlah karakter blok Javanese, jumlah yang ditetapkan,
 * titik kode di dalam blok yang tidak ditetapkan, rincian per karakter Jawa, dan
 * karakter lain (di luar blok) yang bukan spasi/baris baru.
 */
function hitung(teks) {
  const cps = Array.from(String(teks).normalize('NFC'), (c) => c.codePointAt(0));
  const jawa = new Map();
  const lain = new Map();
  let jumlahJawa = 0, ditetapkan = 0, takDitetapkan = 0, gugus = 0;
  for (const cp of cps) {
    if (diBlok(cp)) {
      jumlahJawa++;
      if (NAMA[cp] === undefined) takDitetapkan++; else ditetapkan++;
      jawa.set(cp, (jawa.get(cp) || 0) + 1);
      if (!GABUNG.has(cp)) gugus++;
    } else if (cp !== 0x20 && cp !== 0x09 && cp !== 0x0A && cp !== 0x0D && cp !== 0xA0) {
      lain.set(cp, (lain.get(cp) || 0) + 1);
    }
  }
  const urut = (m) => Array.from(m.entries()).sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([cp, n]) => ({
    cp, kode: hex(cp), karakter: String.fromCodePoint(cp), jumlah: n, nama: namaUnicode(cp), jenis: jenis(cp),
  }));
  return {
    totalTitikKode: cps.length,
    jumlahJawa,
    ditetapkan,
    takDitetapkan,
    gugusPerkiraan: gugus,
    karakterJawa: urut(jawa),
    karakterLain: urut(lain),
  };
}

/** Titik kode di dalam blok Javanese yang tidak ditetapkan Unicode (U+A9CE, U+A9DA–U+A9DD). */
function tidakDitetapkan(teks) {
  const out = [];
  let i = 0;
  for (const c of String(teks)) {
    const cp = c.codePointAt(0);
    if (diBlok(cp) && NAMA[cp] === undefined) out.push({ indeks: i, cp, kode: hex(cp) });
    i += c.length;
  }
  return out;
}

function latinKeJawa(teks, opsi) { return keAksara(teks, opsi || {}); }
function jawaKeLatin(teks) { return keLatin(teks); }

/** Apakah teks memuat setidaknya satu karakter blok Javanese. */
function adaJawa(teks) { return /[\uA980-\uA9DF]/.test(String(teks)); }

module.exports = { AWAL, AKHIR, NAMA, hex, diBlok, jenis, namaUnicode, daftarKarakter, hitung, tidakDitetapkan, latinKeJawa, jawaKeLatin, adaJawa };
