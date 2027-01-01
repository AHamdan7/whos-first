# The look: what the owner is choosing from

`page/` is the page the owner picks on: three looks (Evening lounge, Gallery, Terrace), light and dark, five screens each, six names, five logos, six sample portraits. Open `page/index.html` to see it. All names and faces are made up.

**Where the choice is:** the owner's own copy is a private Claude artifact called **Game Night Look**. Their picks are in its store at `picks/choice`: `look` (lounge, gallery, terrace), `name` (layali, diwan, tavlo, rondi, after, round), `logo` (eclipse, seats, ell, noon, plate) and `notes`. Read it with the artifact tools (`list_artifacts`, then `db_get`). Recommended: lounge, layali, eclipse.

**How it was made** (`source/`, run from that folder):
- `scene.py <table|room|bowl> <look> <dark|light> [samples] [scale]`: the rooms, tables and lanes, in Blender as a Python package (`uv venv --python 3.13 v`, then `uv pip install bpy==5.2.6 pillow`). Full quality was 40 samples at scale 1.5, about 15 to 35 seconds each. Pictures go to `r/`, and `jpg.py` turns them into `site/img/`.
- `portraits.js`: the portraits, as SVG. Task 08 carries on from here.
- `marks.js`: the logo shapes. `logos.py` turns words into outlines; it needs Alexandria, El Messiri and Figtree from Google Fonts in `fonts/`.
- `page.css`, `page.js`, `build.js`: the page. The colours for each look are in `page.css` under "what each look sets".
- `check.js`: contrast, overflow, tap sizes, saving and the card table, at five sizes.

`LOOK.md`, `logo.svg` and `icon.png` come once the owner has chosen.
