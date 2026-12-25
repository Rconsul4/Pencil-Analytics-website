Pencil Analytics website (pencilanalytics.org)

GitHub Pages serves the branch main: whatever is merged into main is live within minutes.

The site is one page. The visitor scrolls, and the same dots build one hollow object after the other.

To change something:
1. Words: source/index.html. Each part is a <section class="step">: data-dots names its object, data-words the words
   beside the object, data-name what the "Next" line at the bottom calls it. A new part is a new section.
   Look: assets/site.css. Scroll: assets/site.js. Objects: OBJECTS in assets/dots.js.
2. Run: python3 source/build.py   It writes index.html into this folder.
3. To look at the site as one file first: python3 source/build.py --preview draft.html

The colours are those of the Hexagon System. Light is the start; pressing the logo switches to dark and is remembered.
Home.dc.html, FMCG-Retail.dc.html, Insurance-Support.dc.html and Reach-Out.dc.html are the addresses of the site
before December 2026 and lead to the new page. The old pages themselves are in the history (commit 33bcebc).
