# The look of Layali

**Name: Layali / ليالي** ("nights"). Said la-YAH-lee. Chosen by the owner, 1 January 2027. Same name in both languages.
**Look: Evening lounge.** Chosen by the owner, who then asked for it to be improved, and for colours each person can change in Settings. Both are done here.
**Logo: Six seats and a moon** (`moonseats`): six cards round a table, and the table is the moon. Chosen by the owner from six. Files: `logo.svg` (the mark), `name.svg` (Layali ليالي as outlines, never typed), `icon.png` and `icon-light.png` (1024, square: phones round the corners). The icon is always green, ivory and gold, as the owner picked it. **Inside the app** the mark takes the person's colours (`mk1`, `mk2`, `mk3`), so it starts blue.
**The lounge everyone starts with: the owner's own mix.** Blue table, walnut, brass, Bold cards, Stars on the back. It's the first ready-made lounge and is called Layali. Light or dark follows the phone.

## The idea
One room, in the evening: wood slats, a brass lamp, a cloth table, tea. In the light version it's the same room in the afternoon. The room is in pictures; everything you tap is flat, calm and clear. Nothing glossy, no cartoon colours, no confetti except for a winner.

## Everyone's own lounge
In Settings, "Your lounge". It changes **only that person's phone**. Nobody else sees a difference, and it makes no difference to any game. Kept on the phone, not in the scores database.

| Setting | Choices |
|---|---|
| Lounge | Nine ready-made ones, below. Changing anything after that makes it "Your own mix" |
| Table | Green, Teal, Blue, Wine, Plum, Rust, Sand, Charcoal |
| Wood | Walnut, Oak, Black |
| Colour | Brass, Copper, Rose, Lilac, Sky, Sea, Silver: the lit ring, highlights, logo and the tint of the ground |
| Card fronts | Ivory, Night, Bold |
| Card backs | Moon, Six seats, Stars, Lines |
| Light | Like my phone, Dark, Light |

| Lounge | Table | Wood | Colour | Fronts | Backs |
|---|---|---|---|---|---|
| **Layali** (the start) | Blue | Walnut | Brass | Bold | Stars |
| **Classic** | Green | Walnut | Brass | Ivory | Moon |
| **Midnight** | Blue | Black | Sky | Night | Stars |
| **Velvet** | Wine | Walnut | Rose | Ivory | Lines |
| **Coast** | Teal | Oak | Sea | Ivory | Six seats |
| **Fig** | Plum | Black | Lilac | Ivory | Stars |
| **Ember** | Rust | Walnut | Copper | Bold | Lines |
| **Desert** | Sand | Oak | Copper | Ivory | Moon |
| **Smoke** | Charcoal | Black | Silver | Night | Six seats |

**`theme.js` is the source of every colour.** `theme(lounge, 'dark' or 'light')` returns all the values below for any of the mixes. Task 03 copies it in as it is; don't retype the values. Run `node theme.js` to check contrast in all 112 mixes of table, colour and light (ordinary text at least 4.5 to 1, rings and arrows at least 3 to 1).

### Layali, the starting lounge
| Value | Dark | Light | For |
|---|---|---|---|
| `bg` | `#0F0E0C` | `#F3EEE4` | The ground |
| `surf` | `#1C1B18` | `#FDFBF8` | Cards, panels, the bottom bar |
| `surf2` | `#2E2C28` | `#E6DDCD` | Quiet buttons, raised things |
| `ink` | `#F6F3EE` | `#1D1912` | Text |
| `mut` | `#B8B0A2` | `#635948` | Quieter text |
| `cta` | `#F7EAD2` | `#27418A` | The one main button |
| `ctai` | `#1B150A` | `#FFFFFF` | Text on it |
| `acc` | `#E3BA6F` | `#7E5D14` | Links and small highlights |
| `ring` | `#E3BA6F` | `#A17924` | Whose turn, chosen things |
| `line` | `rgba(255,255,255,.1)` | `rgba(40,30,20,.13)` | Hairlines |
| `table` | `#27418A` | `#4A69A8` | The cloth, the bowling ball, the wall behind the pins |
| `arrow` | `#FFFFFF` | `#FFFFFF` | Arrows drawn on the cloth |
| `lit` | `#F5D293` | `#FEECCC` | The light running round the table edge |
| `backc` | `#1D2F62` | `#1D2F62` | Card backs |
| `trim` | `#DEB870` | `#DEB870` | The pattern on card backs |
| `glow` | `#8D5322` | `#D8B982` | The soft glow at the top of a page |
| `mk1` | `#E3BA6F` | `#AD8532` | Logo: moon or your card |
| `mk2` | `#5476D6` | `#27418A` | Logo: cards |
| `mk3` | `#F5EEE0` | `#8FA2C9` | Logo: every other card |

| Table | In the dark room | In the light room |
|---|---|---|
| Green | `#1D5A48` | `#3F7D66` |
| Teal | `#155463` | `#3A7E8F` |
| Blue | `#27418A` | `#4A69A8` |
| Wine | `#702136` | `#9A4257` |
| Plum | `#532B66` | `#7D5790` |
| Rust | `#8A4224` | `#B3623F` |
| Sand | `#98794F` | `#CBB189` |
| Charcoal | `#3B3B42` | `#6B6B74` |

In the light version the main button is a deep version of the table's colour. In the dark version it's near-white with a little of the chosen colour.

### Colours that never change with the lounge
They carry meaning, so they stay put:
- **The four signs** (cards, quiz answers): heart `#BF3A2A`, circle `#E3A72F` with dark text `#231703` (on ivory cards `#8F5F0C`), triangle `#17756E` (on ivory cards `#17706A`), square `#3A4CB0`. On Night cards: `#F0806F`, `#EDB650`, `#56BDB2`, `#8C9DF5`. Always the sign as well as the colour.
- **Done or saved:** `#6FCF97` on dark, `#15653A` on light, always with a tick. Green means nothing else, except as a table.
- **Something's wrong, or can't be undone:** `#F59A8B` on dark, `#A3301D` on light, always with words.
- **Each portrait's own background.**

## Pictures that take any colour
`page/img/<table, room or bowl>-<dark or light>-<walnut, oak or black>.webp`: 18 pictures, each see-through where the cloth is. **Put a plain view in the `table` colour behind, and the picture on top.** The light and shade are in the picture, so any colour looks lit, and changing it is instant and can fade (350 ms). No blending needed, so it works the same in the app and on the web.
- `table`: straight down, 390 by 844, the middle of the table at 195, 345. The edge is 141.5 across and 231.5 down from there, shape power 2.35 (`edgePath` in `source/page2.js`).
- `room`: 390 by 470, the top of Home. Fades out between 62% and 88% of its height.
- `bowl`: 390 by 844. The ball and the back wall take the colour. Task 20 draws its own moving lane; this is the light and material to match.
- These are 1.5 times size, for choosing. The app has its own at 3 times, in `app/assets/rooms/` (`lounge.py … 40 3`, then `save()` in `tint.py`).
- Load the current one first. Until it's there show `surf2`, never the bare table colour.

## Type
Figtree for Latin, the phone's own letters for Arabic, letter spacing 0 in Arabic. The name "Layali ليالي" is always the drawn outlines, never typed.

| | Size / line | Weight | Spacing |
|---|---|---|---|
| The one big thing on a screen | 36 / 39 (room code 44, its digits equal width) | 700 | -0.02 |
| Screen title | 28 / 32 | 700 | -0.02 |
| Question | 30 / 33 | 700 | -0.02 |
| A heading inside a page | 21 / 26 | 700 | -0.01 |
| Row title, answers | 17 to 18 / 24 | 600 | 0 |
| Body | 15 / 21 | 400 | 0 |
| Small, the least allowed | 13 / 17 | 500 | 0 |

**The line that says what to do** is the same on every screen of every game: under the top bar, 21 bold beside a 5 by 26 brass bar when it's your move, 21 bold alone for what just happened, 15 in full ink beside a small clock or eye when you wait or watch. It has no edge and no background, so nobody takes it for a button.

**One number for the time.** If the game shows the seconds large, the bar at the top shows only its line.

**Letters must always fit.** A question's page sets itself more tightly until its answers fit. A name is cut to its first part before it's made small.

## Shape and space
- Steps of 4. Sides of a page 24; 14 over a full-screen game. Between groups 24, inside a group 10 to 12.
- Corners: main buttons and the bar fully round (28, 31), panels 20, small pictures 12, cards 8, answer signs 13.
- Main button 56 high, never more than one on a screen. Round buttons 44. Nothing to tap is under 44.
- A panel is `surf` with a 1 point line in `line`. No shadow on panels.
- Shadows: the bottom bar 0 10 30 -12 black at 50%; a card 0 2 4 black at 32%; nothing else.
- Waiting, quiz and settings screens have the `glow` at the top, 42% strong, gone by 46% of the height.
- The bottom bar floats 16 from the sides, 62 high, with the logo in a 74 circle raised 22.

## Movement
| | |
|---|---|
| A press | Shrinks to 97%, 150 ms |
| A panel or screen | 250 ms, ease out |
| A card travelling | 320 to 380 ms, curve .3 .7 .25 1 |
| Dealing | 95 ms between cards |
| Whose turn | The ring empties evenly |
| Table colour | Fades, 350 ms |
| The table's edge | Two lights chase round it in the direction of play, 7 s a lap, and turn back when it's reversed |

With reduced motion on, nothing travels: things appear in place, and the edge light becomes the two arrows alone.

## Lighting a game scene (for the sports)
- **Dark:** one warm lamp above the thing that matters (`#FFDCAE`), a weaker warm light from the back left (`#FFBD80`), a faint cool one from the front right (`#AEBFE0`), walls falling to near-black. The edges of the screen are always the darkest part, so scores can sit there.
- **Light:** soft afternoon sun from the front left, pale warm walls, short soft shadows. Nothing pure white.
- Wood is satin, not glossy. Brass only as a thin line. Cloth has no shine at all.
- The person's table colour goes on the thing they play with (ball, puck, target) and on the far wall. Their wood goes on floors and frames.

## Cards
74 by 108, corners 8. Ours, not anyone else's: a sign with the number inside it, and both corners. Fronts: **Ivory** `#FBF6EC`; **Night** `#1C1C21` with a pale edge; **Bold**, filled with the colour inside an ivory edge. Backs: an ivory edge, `backc` inside, a fine line and the pattern in `trim`. Drawn in `face()` and `back()` in `source/page2.js`.

## Portraits
Six samples, unchanged from the first round, in `source/portraits.js`. Shoulders up, flat shapes with one soft shade on the side away from the light, no outlines, calm faces, each on its own deep background.

## Rebuilding
See `README.md` in this folder.
