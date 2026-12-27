"""Writes the website into the root folder.

    python3 source/build.py                    index.html, hexagon-cell.html, both in Arabic in ar/, and the old addresses
    python3 source/build.py --preview FILE     the home page as one file, to look at before it goes live
    python3 source/build.py --preview FILE cell   the page of the cell as one file

The words are in source/index.html and, for the page of the cell, in source/hexagon-cell.html (its parts only:
the frame around them is the one of index.html), the look in assets/site.css, the scroll in assets/site.js and the
hollow objects made of dots in assets/dots.js. The Arabic of each text is in source/arabic.json, under its English:
an English text that has no Arabic stops the build. Python 3 only, nothing to install.
"""
import base64
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = (ROOT / "source/index.html").read_text("utf8")
# addresses of the site before this one: they lead to the part of the page that replaced them
MOVED = {
    "Home.dc.html": "",
    "FMCG-Retail.dc.html": "#industries",
    "Insurance-Support.dc.html": "#industries",
    "Reach-Out.dc.html": "#contact",
    "fmcg-retail.html": "#industries",
    "insurance.html": "#industries",
    "reach.html": "#contact",
}


CELL_NAME = "Hexagon as a living cell"
CELL_ABOUT = "The Hexagon System shown as a living cell: the membrane is access, the nucleus holds your rules, the mitochondria turn data into figures, and the Golgi reviews what leaves. Beside it: DNA, the defence of the body, neurons, the octopus, squid, sharks, jellyfish and the orca."


def cell_page():
    """The page of the cell: the frame of the home page around its own parts."""
    parts = (ROOT / "source/hexagon-cell.html").read_text("utf8")
    head, rest = PAGE.split('<div class="steps">\n')
    page = head + '<div class="steps">\n' + parts + rest[rest.index('</div>\n<div class="way">'):]
    page = page.replace('<main id="story">', '<main id="story" data-fine="1.4">')
    page = re.sub(r"<title>.*?</title>", f"<title>{CELL_NAME} | Pencil Analytics</title>", page)
    page = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda m: m[1] + CELL_ABOUT, page)
    page = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + CELL_NAME, page)
    page = re.sub(r'href="https://pencilanalytics.org/(ar/)?"', r'href="https://pencilanalytics.org/\1hexagon-cell.html"', page).replace('href="ar/"', 'href="ar/hexagon-cell.html"')
    head, rest = page.split('<main id="story"')  # the menu leads back to the website; the parts of this page keep their own addresses
    page = re.sub(r'<a href="(#\w+)">', r'<a href="index.html\1">', head).replace('<a href="hexagon-cell.html">', '<a href="#nucleus" aria-current="page">') + '<main id="story"' + rest
    return page.replace('<script src="assets/site.js">', '<script src="assets/cell.js"></script>\n<script src="assets/sea.js"></script>\n<script src="assets/body.js"></script>\n<script src="assets/site.js">')


ARABIC = json.loads((ROOT / "source/arabic.json").read_text("utf8"))
READ = r'\b(data-panel|data-short|data-why|data-did|data-name|data-chapter|data-tools|data-where|content|title|aria-label|alt)="([^"]*)"'  # attributes that a user reads
missing = set()


def arabic(page):
    """The same page in Arabic, from right to left, for the folder ar/."""
    def say(text):
        if not re.search("[A-Za-z]{2}", text) or re.match("width=|https?:", text) or text in ARABIC.values():
            return text
        if text not in ARABIC:
            missing.add(text)
        return ARABIC.get(text, text)

    def piece(m):
        t = m[0]
        if t.startswith(("<script", "<style", "<svg")):
            return t
        if t[0] == "<":
            return re.sub(READ, lambda a: f'{a[1]}="{say(a[2])}"', t)
        return t.replace(t.strip(), say(t.strip())) if t.strip() else t

    page = re.sub(r"<(script|style|svg)\b.*?</\1>|<[^>]*>|[^<]+", piece, page, flags=re.S)
    page = page.replace('<html lang="en">', '<html lang="ar" dir="rtl">')
    page = re.sub(r'<a class="tongue"[^>]*>.*?</a>', lambda m: '<a class="tongue" href="%s" lang="en" hreflang="en" dir="ltr">English</a>' % ("../hexagon-cell.html" if "hexagon-cell" in m[0] else "../"), page)
    page = re.sub(r'(<link rel="canonical" href="https://pencilanalytics.org/)', r"\1ar/", page)
    page = re.sub(r'(href|src)="assets/', r'\1="../assets/', page)
    if missing:
        sys.exit("No Arabic in source/arabic.json for:\n" + "\n".join(sorted(missing)))
    return page


def site():
    (ROOT / "ar").mkdir(exist_ok=True)
    (ROOT / "ar/index.html").write_text(arabic(PAGE), "utf8")
    (ROOT / "ar/hexagon-cell.html").write_text(arabic(cell_page()), "utf8")
    (ROOT / "hexagon-cell.html").write_text(cell_page(), "utf8")
    (ROOT / "index.html").write_text(PAGE, "utf8")
    for old, part in MOVED.items():
        (ROOT / old).write_text(
            f'<!DOCTYPE html>\n<meta charset="utf-8">\n<title>Pencil Analytics</title>\n'
            f'<link rel="canonical" href="https://pencilanalytics.org/">\n'
            f'<meta http-equiv="refresh" content="0; url=index.html{part}">\n<a href="index.html{part}">This page has moved</a>\n',
            "utf8",
        )


def preview(target, cell=False):
    """One file that holds the page in both languages: the button of the language writes the other one in its place."""
    text = lambda name: (ROOT / "assets" / name).read_text("utf8")
    style = re.sub(r"url\((fonts/[^)]*)\)", lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode((ROOT / "assets" / m[1]).read_bytes()).decode(), text("site.css"))

    def one(page):
        page = re.sub(r'<link rel="stylesheet" href="(\.\./)?assets/site.css">', lambda m: f"<style>{style}</style>", page)
        scripts = "\n".join(text(n) for n in ("dots.js", "cell.js", "sea.js", "body.js", "site.js") if f"assets/{n}" in page)
        page = re.sub(r'<script src="[^"]*assets/[^"]*"></script>\n?', "", page)
        page = re.sub(r'<link rel="(icon|canonical|alternate)"[^>]*>\n?', "", page)
        live = "https://pencilanalytics.org/" + ("ar/" if 'dir="rtl">\n<head' in page else "")  # one file has no neighbours: its links lead to the live site
        page = page.replace('href="index.html', f'href="{live}') if cell else page.replace('href="hexagon-cell.html"', f'href="{live}hexagon-cell.html"')
        if not cell:
            page = re.sub(r"<title>.*?</title>", '<title>New Pencil Analytics website</title>\n<meta name="claude:search" content="A draft of the new Pencil Analytics website, in English and Arabic: one continuous scroll where dots build hollow objects for portfolio management, price and brand positioning, pricing tools and engines, dashboards, simulation, forecasts, the Hexagon System, industries and contact.">', page, count=1)
        scripts = scripts.replace("partOf(location.hash); requestAnimationFrame", "partOf(window.START || location.hash); requestAnimationFrame")
        return page.replace("</body>", "<script>\n{\n" + scripts + "\n" + swap + "}\n</script>\n</body>")

    # the page keeps its window: what still runs for the old language is stopped first
    swap = """document.querySelector('.tongue').onclick = e => {
  e.preventDefault(); window.START = e.currentTarget.hash; const other = PAGES[document.documentElement.lang === 'ar' ? 'en' : 'ar'];
  setTimeout(() => { for (let i = requestAnimationFrame(() => {}); i; i--) cancelAnimationFrame(i); for (let i = setTimeout(() => {}); i; i--) clearTimeout(i); document.open(); document.write(other); document.close(); });
};
"""
    english, other = (cell_page() if cell else PAGE), {}
    other["en"], other["ar"] = one(english), one(arabic(english))
    held = json.dumps(other, ensure_ascii=False).replace("<", "\\u003c")
    Path(target).write_text(other["en"].replace("<body>", f"<body>\n<script>window.PAGES = {held}</script>", 1), "utf8")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--preview"]:
        preview(sys.argv[2], sys.argv[3:] == ["cell"])
    else:
        site()
