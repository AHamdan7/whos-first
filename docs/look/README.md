# The look

**Read `LOOK.md`.** It has the name, the colours and every rule. `theme.js` has every colour as code.

`page/` is round two of the page the owner picks on: six screens whose table, wood, colour and cards can be changed live, and six logos for Layali. Open `page/index.html`. All faces and people are made up. (Round one, with three looks and six names, is in this file's history at `918409d`.)

**Where the choices are:** the owner's copy is a private Claude artifact called **Game Night Look**. Read its store with the artifact tools (`list_artifacts`, then `db_get`):
- `picks/choice`, round one: lounge, layali, seats, and a note asking for improvements, changeable colours and more logo ideas.
- `picks/round2`: `start` (the lounge everyone starts with), `logo` (seats, moonseats, hexmoon, lam, card, rise), `notes`.

**Both are chosen** (1 January 2027): `moonseats`, and the owner's own mix, now the lounge called Layali. `node final_logo.js moonseats` in `source/` made `logo.svg`, `name.svg`, `icon.png` and `icon-light.png`.

**How it's made** (`source/`, run from that folder):
- `lounge.py <table|room|bowl> <dark|light> <walnut|oak|black> <white|black> [samples] [scale]`: the rooms, in Blender as a Python package (`uv venv --python 3.13 v`, then `uv pip install bpy==5.2.6 pillow numpy`). Each is made twice, with a white cloth and a black one. `all.sh` makes the full set into `r2/`, about 12 minutes at scale 1.5.
- `tint.py`, `pics2.py`: turn each pair into one see-through picture. For the app: `save(pair("room", "dark", "walnut"), path)` from `r2/` made at 3 times size.
- `logos2.js`: the six logos. `logos.py` turns words into outlines; it needs Alexandria, El Messiri and Figtree from Google Fonts in `fonts/`.
- `portraits.js`: the six portraits. Task 08 carries on from here.
- `page2.css`, `page2.js`, `build2.js`: the page. `check2.js`: contrast, overflow, tap sizes, every setting, saving and the card table, at five sizes.
