#!/usr/bin/env python3
"""Membuat font pembanding kecil: setiap titik kode blok Javanese (U+A980-U+A9DF)
dipetakan ke satu glyph berbentuk kotak silang (X dalam kotak). Dipakai oleh
cek-font-aksara-jawa.html sebagai pembanding terakhir dalam rantai font."""
import base64
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

UPEM = 1000
fb = FontBuilder(UPEM, isTTF=True)
nama = {0xA980 + i: f"j{i:02d}" for i in range(0x60)}
DASAR = 0xE000  # aksara dasar buatan (Private Use Area) untuk menguji tanda gabung
urutan = [".notdef", "dasar"] + list(nama.values())
fb.setupGlyphOrder(urutan)
fb.setupCharacterMap({**{cp: g for cp, g in nama.items()}, DASAR: "dasar"})

def kotak_silang():
    p = TTGlyphPen(None)
    # kotak luar 100..600 x 0..700, lubang dalam, lalu dua diagonal
    p.moveTo((100, 0)); p.lineTo((100, 700)); p.lineTo((600, 700)); p.lineTo((600, 0)); p.closePath()
    p.moveTo((160, 60)); p.lineTo((540, 60)); p.lineTo((540, 640)); p.lineTo((160, 640)); p.closePath()
    p.moveTo((160, 100)); p.lineTo((500, 640)); p.lineTo((540, 600)); p.lineTo((200, 60)); p.closePath()
    p.moveTo((540, 100)); p.lineTo((200, 640)); p.lineTo((160, 600)); p.lineTo((500, 60)); p.closePath()
    return p.glyph()

def dasar():
    # persegi kecil di garis dasar, tanpa jangkauan ke atas/bawah
    p = TTGlyphPen(None)
    p.moveTo((250, 0)); p.lineTo((250, 120)); p.lineTo((450, 120)); p.lineTo((450, 0)); p.closePath()
    return p.glyph()

glyphs = {g: kotak_silang() for g in urutan}
glyphs["dasar"] = dasar()
glyphs[".notdef"] = kotak_silang()
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({g: (700, 100 if g != ".notdef" else 100) for g in urutan})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({"familyName": "CekFontPembanding", "styleName": "Regular",
                   "uniqueFontIdentifier": "CekFontPembanding Regular 1.0",
                   "fullName": "CekFontPembanding Regular", "psName": "CekFontPembanding-Regular",
                   "version": "Version 1.0"})
fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200,
            sxHeight=500, sCapHeight=700)
fb.setupPost()
fb.setupHead(created=3800000000, modified=3800000000)
fb.save("pembanding.ttf")
data = open("pembanding.ttf", "rb").read()
open("pembanding.b64", "w").write(base64.b64encode(data).decode())
print(len(data), "bita;", len(base64.b64encode(data)), "bita base64")
