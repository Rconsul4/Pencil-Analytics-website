Pencil Analytics website (pencilanalytics.org)

GitHub Pages serves the branch main: whatever is merged into main is live within minutes.

The site is one page. The visitor scrolls, and the same dots build one hollow object after the other.

To change something:
1. Words: source/index.html. Each part is a <section class="step">: data-dots names its object, data-name what the
   "Next" line at the bottom calls it. Its list "parts" holds the labels on the object, in the order of the object's
   parts: the name, the short line that shows when a visitor points at it, and the details that a click opens.
   "What Hexagon offers" says what works today, what is in progress and what is planned: keep it true.
   Look: assets/site.css. Scroll: assets/site.js. Objects: OBJECTS in assets/dots.js.
2. Run: python3 source/build.py   It writes index.html and hexagon-cell.html into this folder.
3. To look at the site as one file first: python3 source/build.py --preview draft.html
   For the cell page: python3 source/build.py --preview draft.html cell
   Its words are in source/hexagon-cell.html. Each tab starts at a section with data-panel. The objects are in assets/cell.js
   (the living cell), assets/body.js (DNA, defence, neurons) and assets/sea.js (octopus to orca).

Arabic: ar/index.html and ar/hexagon-cell.html are written by the same command from the English pages and
source/arabic.json, which holds each English text with its Arabic. After a change of words, add the Arabic there:
the command stops and names a text that has none. The button at the end of the top bar opens the other language at
the same part.

The colours are those of the Hexagon System. Light is the start; pressing the logo switches to dark and is remembered.
The other .html files in this folder (Home.dc.html, reach.html and so on) are the addresses of the site
before December 2026 and lead to the new page. The old pages themselves are in the history (commit 33bcebc).
