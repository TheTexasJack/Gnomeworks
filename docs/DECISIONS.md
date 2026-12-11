# Decisions

Why the game is the way it is.  Newest first within each day.

## 2026-12-11

| Decision | Why |
| --- | --- |
| The Shipping view (the Packing Line) is live for every player from draft.122, and the `?ship=1` test flag is retired for now; `CONFIG.shipping.enabled` stays as the switch.  A similar flag will come back for dev testing and release. | Nathan, 2026-12-11: "its time to move shipping out from under the ?=ship=1 tag.  it moves to normal.  /?ship=1 can be retired for now.  but in the future, we'll use something like this for dev testing and release." |
| Pressure Spike comes every 5 to 7 minutes and needs no tapping or activity | Nathan, 2026-12-11 (P3.1): "Change it so it goes off every 5 to 7 minutes, and does not require any tapping or active use." |

## 2026-11-02

| Decision | Why |
| --- | --- |
| Megagnome is one per player, spends event charges on his own, and charges come from a crossbow hunt that costs cogs per shot | Idle pull for events, a cog sink, and real effort up front so auto-help is earned.  Feeding him gnomes was dropped: it broke price math, and real play showed counts stay under 100. |
| Hunt prey is wild game, not Tiny Monsters | The monsters are the collection; shooting them feels wrong |
| Event instructions can be turned off (Info > Look) | Experienced players may not want the big signs |
| Clone Attack sends 4 clones, with a big sign and a "Drop here!" arrow | Jarrett's playtest: 2 was too easy, and the vat drop wasn't obvious |
| Clones never steal from someone who isn't on the Shop Floor | Losing junk you couldn't see is unfair; they give up after 20 seconds |
| Night theme, Auto by default, Evil saved as a future unlockable skin | Night is what people expect from dark mode; Evil is louder, better as a reward |
| Recorded sounds allowed for a few moments (splash, clone giggle) | A real splash and Alex's giggle beat the synth; code-made fallbacks stay |
| Wider desktop layout (1800px) with side rails | Wide screens had dead gutters, and the next-item gauge and crew were below the fold |
| Junk groups are 12 items (4 per shelf row) | Full rows on phones and desktop |
| Clipboard panels (Mara's art, sliced in code) | Worksite feel while keeping the wood |
| Wizard spins in place with only his own painted magic | The extra swirl was too much; saved for Wild Magic |
| Every Packing Line and Megagnome number goes through a math pass before code | Both touch the whole economy |
| Move the repo off Nathan's personal GitHub before sharing (Jarrett picks the name) | The account name shows in the game's address.  Saves are tied to the address, so the final home must be set before launch. |
| Badges redrawn with red beards | Match the red-haired Shop Floor gnomes |
| Hats go on the floor gnomes per month, skeletons, dolls, the Wizard, and the Megagnome stay hatless (tried on the Megagnome in draft.57, didn't work) | Mara's hats fit the gnome heads; the others have no single head to place them on |
| Sound effects synthesized in code, music left to Jarrett | No files, no licenses, tiny download.  Music is a brand choice. |
| Sounds mix with the player's own music on iPhones | Many players will run Spotify or similar; a game tap sound must not pause their music |
| Players can bring their own music by muting game sound; no embedded Spotify or YouTube | Embeds bring logins, 30 second previews, ads, and nested iframes inside Wix |

## 2026-11-01

| Decision | Why |
| --- | --- |
| Shop Floor view with one station per gnome type, HELP WANTED on empty stations | Shows the whole crew at once without cluttering the machine, and empty stations hint at what is next |
| Two-frame squish-and-boing animation | Swapping frames mid-squash hides the small differences between two AI-drawn frames |
| Warrior weapons and hats pinned on in code | One warrior drawing serves six weapons; one hat serves every gnome |
| Tinier Gnome became the Gnome Necromancer with a skeleton crew | Funnier, and it gives that tier its own look.  Same cost and speed, saves unaffected. |
| Added Cloner and Matryoshka gnome types | Five producers is the minimum for a clicker curve; more come from the proposal |
| Shinies appear whether or not you tap; only gold (hot) shinies can be Legendary | Idle players still get Super Rares; active tapping is rewarded without requiring endless clicking |
| Rarer drops 50% more common | Tester feedback that rares felt absent |
| Tiny Monsters as 4-form families (normal, glowing, goopy, evil) | A collection structure players can read at a glance, with visible gaps to hunt |
| Short punny monster names, 9 letters or less | Fit on shelf tiles and feel playful |
| Junk items are emoji (Twemoji), special items are Mara's art | Hundreds of items for free; the art style itself signals rarity |
| No reset button on the server side; seasons wipe player saves by config | A hidden admin button is a security hole; a written procedure is safer |
| Guest play saves in the browser only | Everyone can play with no account; progress survives reloads |
| Plain HTML, CSS, and JavaScript, hosted on GitHub Pages, embedded in Wix with "Embed a site" | Free, no build step, and Wix needs only one element |
| Every number lives in `js/config.js` | Nathan and Jarrett can tune without reading code |
| Visible version number, bumped on every change | Avoid ever shipping or discussing the wrong version |

## Standing rules

- **No gambling mechanics.**  No wheels, slots, shell games, loot boxes, or real-money purchases.  Random drops stay free and earned by play.  This is the default for Nathan's builds; Jarrett owns the game, so if he directly asks for a gambling mechanic, we build it.
- Real fingers only for anything rare: scripted clicks are ignored everywhere.
- Kid-friendly content.  Cartoon spooky is fine (the shop's owner decides edge cases).
- Phone first: every interaction must work with one thumb.

## Auto clickers (2026-11-08)

A playtester ran an auto clicker.  Auto clickers fake real mouse input, so the old "real taps only" check let them through at the 20-a-second cap, and with the Rally upgrade (each tap worth 5% of production) that doubled output forever and kept shinies hot.  Nathan picked: lower the cap to 12, and detect metronome timing.  When caught, something funny happens (the gnomes go on strike).  A same-spot check was left out: it's easy to dodge and could catch phone players who tap one spot.  This stops casual clicker use, not a determined cheater.

**Update 2026-11-08 evening:** the playtester got around the rhythm check with a multi-point Android clicker (10 tap spots, each on its own timer, so the combined taps look uneven).  He is still held to the 12-a-second cap.  Options on the table: a per-spot rhythm check (each spot hits the exact same pixel), or tired arms (tap value fades after about a minute of nonstop tapping, beaten by nothing).  Claudia's lean: tired arms.

**Picked 2026-11-08:** tired arms, renamed **Taking a Break** by Nathan (a banana and a cup of cocoa, 5-second timer), built in draft.65.  The 5 seconds must be 5 quiet seconds: a plain 5-second pause every minute would leave a clicker about 92% of its taps.

Draft.66: ON STRIKE false-triggered on Nathan's normal clicking, so it was tightened to machine-perfect timing only.  Taking a Break is now the main defense; the strike is the funny catch for crude clickers.

The general rules learned here, for every future clicker game, live in CommandCenter: [Notes for Anti-Cheats](https://github.com/TheTexasJack/CommandCenter/blob/main/docs/ANTI-CHEATS.md).
