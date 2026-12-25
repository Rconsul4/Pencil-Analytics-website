Pencil Analytics website (pencilanalytics.org)

GitHub Pages serves the branch main: whatever is merged into main is live within minutes.

To change something:
1. Words: source/pages/ (one file per page; the first line is the title, the second the description).
   The bar, the footer and the menu: source/layout.html and the list PAGES in source/build.py.
   Look: assets/site.css. Movement: assets/site.js.
   The dots and the hollow objects they build: OBJECTS in assets/dots.js. {{dots:tag}} in a page draws the object tag.
2. Run: python3 source/build.py   It writes the pages into this folder.
3. To look at the whole site as one file first: python3 source/build.py --preview draft.html

The colours are those of the Hexagon System. Light is the start; pressing the logo switches to dark and is remembered.
Home.dc.html, FMCG-Retail.dc.html, Insurance-Support.dc.html and Reach-Out.dc.html are the addresses of the site
before December 2026 and lead to the new pages. The old pages themselves are in the history (commit 33bcebc).
