"""Builds the shipped fonts in src/assets/fonts from the untouched originals in fonts/original.

Only characters are removed: every glyph that stays has exactly the outline it had, and both variable axes of Instrument
Sans (wght 400-700, wdth 75-100) are kept in full, so the page renders pixel for pixel as before. Run it again after the
site gets characters outside the ranges below (python3 scripts/subset-fonts.py; needs fonttools and brotli).

Ranges: Basic Latin, Latin-1 (umlauts, §, ©, ·), general punctuation used in running text, EUR, minus, and for the
latin-ext file the Turkish letters. They sit inside the unicode-range of the @font-face rules in src/styles.scss, so a
character outside them falls back to the system font as it would for any font that lacks the glyph.
"""
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
ORIGINAL = ROOT / "fonts" / "original"
TARGET = ROOT / "src" / "assets" / "fonts"

LATIN = [(0x20, 0x7E), (0xA0, 0xFF), (0x131, 0x131), (0x152, 0x153), (0x2C6, 0x2C6), (0x2DA, 0x2DA), (0x2DC, 0x2DC),
         (0x2010, 0x2015), (0x2018, 0x201E), (0x2020, 0x2022), (0x2026, 0x2026), (0x2030, 0x2030), (0x2039, 0x203A),
         (0x20AC, 0x20AC), (0x2122, 0x2122), (0x2212, 0x2212)]
EXT = [(0x11E, 0x11F), (0x130, 0x131), (0x15E, 0x15F)]   # Turkish: Ğ ğ İ ı Ş ş (the site needs the ğ of "Doğan")

JOBS = {
    "instrument-sans-latin-standard-normal.woff2": LATIN,
    "instrument-sans-latin-ext-standard-normal.woff2": EXT,
    "commit-mono-latin-400-normal.woff2": LATIN,
}


def codepoints(ranges):
    return [cp for low, high in ranges for cp in range(low, high + 1)]


for name, ranges in JOBS.items():
    options = subset.Options()
    options.flavor = "woff2"
    # Layout features stay at the fontTools default (kern, liga, calt, ccmp, locl, mark, mkmk ...). Stylistic sets and the
    # like are never switched on by the CSS (no font-feature-settings anywhere), so dropping them changes nothing on screen.
    options.name_IDs = ["*"]             # keep the license and copyright records (SIL OFL 1.1)
    options.notdef_outline = True
    options.glyph_names = False
    options.hinting = True
    options.drop_tables = []             # keep variation tables (fvar, gvar, avar, STAT, HVAR, MVAR)
    font = subset.load_font(str(ORIGINAL / name), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints(ranges))
    subsetter.subset(font)
    subset.save_font(font, str(TARGET / name), options)
    before, after = (ORIGINAL / name).stat().st_size, (TARGET / name).stat().st_size
    print(f"{name}: {before} -> {after} bytes")
