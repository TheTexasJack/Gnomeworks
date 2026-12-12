# Release notes for Discord (v0.2)

Nathan's rule, 2026-12-08: "time for us to be responsible devs."

## When

Every version that reaches testers or the public gets a release note.  Every push to `main` goes live on GitHub Pages, so every version bump counts.  Write it in the same change as the version bump, and keep a copy here as `docs/releases/v<version>.md` (for example `v0.2.0-draft.106.md`).

## Who

- **Claude Code** writes the note in the same commit as the version bump, as part of every work order (see `CLAUDE.md`).
- **Claudia** checks it in her review and hands it to Nathan in a code block, ready to paste.
- **Nathan** posts it.  Nobody else ever posts it.

## Audience

Players and testers.  Write for someone who has never seen the code.  Say what they will see or feel at the table.  Skip file names, functions, and refactors unless they change behavior.

## Format

Discord markdown, under 2000 characters so it fits in one post (Nathan has Nitro, which allows 4000, and keeps the limit at 2000 on purpose, 2026-12-09: "we don't need bloated release notes"):

```
**<Project> v<X.Y.Z>** (<date>)
One-sentence headline of the biggest change.

**New**
- Feature, in plain words.
**Changed**
- What works differently now.
**Fixed**
- Bug, described the way a tester would have seen it.
**Known issues**
- Anything still broken, with a workaround if there is one.
**How to update**
- One or two steps (refresh, git pull, reload, etc.).
```

Leave out any empty section.  Lead each bullet with the thing, then the effect.  Credit testers by name when their report drove a fix.

**Known issues and How to update only when they change (Nathan, 2026-12-09):** "known issues and how to update can be dropped for minor release notes.  those will only be needed if something changes."  Include **Known issues** when an issue is new, changed, or fixed, and then list the current ones.  Include **How to update** only when the steps change (for example, when `?ship=1` goes away at launch).  Otherwise leave both out.

## Style

No em dashes, two spaces after periods, no "Not X, it's Y" phrasing.  No secrets, spoilers, API keys, private links, or third-party art.  Hand the note to Nathan to post; never post it yourself.

For Gnomeworks: the project name is **Gnomeworks**, and the version is `GW.VERSION` (for example `v0.2.0-draft.106`).  Debug tools (`?debug=1`) are for building and stay out of the notes.

## Notes so far

- [v0.2.0-draft.106](v0.2.0-draft.106.md) (2026-12-08): the first note.  It covers the whole Gnohio update, draft.102 to draft.106, since no notes went out for those versions.
- [v0.2.0-draft.107](v0.2.0-draft.107.md) (2026-12-09): the warning stamps replace the safety stickers (2f).
- [v0.2.0-draft.108](v0.2.0-draft.108.md) (2026-12-09): phone polish: the sideways sign, the map on a zoomed page, the Gnohio picture (2g).
- [v0.2.0-draft.109](v0.2.0-draft.109.md) (2026-12-09): sideways How to Ship pages and the unlock card scroll to their button (2h).
- [v0.2.0-draft.110](v0.2.0-draft.110.md) (2026-12-09): the supplies menu gets tabs (2i).
- [v0.2.0-draft.111](v0.2.0-draft.111.md) (2026-12-09): groundwork for Gnafrica's multi-item orders; nothing changes in play yet (3a).
- [v0.2.0-draft.112](v0.2.0-draft.112.md) (2026-12-09): the box contents screen and multi-item slips polished; nothing changes in play yet (3a.1).
- [v0.2.0-draft.113](v0.2.0-draft.113.md) (2026-12-09): Gnafrica's truck, driver, fake truck, and elf placed; nothing changes in play yet (3b).
- [v0.2.0-draft.114](v0.2.0-draft.114.md) (2026-12-09): the cooler, the box row, and "Wrong box"; nothing changes in play yet (3c).
- [v0.2.0-draft.115](v0.2.0-draft.115.md) (2026-12-09): the menus' scroll cue; Gnafrica's page and road lines wait for Gnafrica (3d).
- [v0.2.0-draft.116](v0.2.0-draft.116.md) (2026-12-10): players get their own box once Gnafrica opens; nothing changes in play yet (3d.1).
- [v0.2.0-draft.117](v0.2.0-draft.117.md) (2026-12-10): Gnafrica opens for testers after 5 good shifts with Gnohio open; the count restarts at each unlock (3e).
- [v0.2.0-draft.118](v0.2.0-draft.118.md) (2026-12-10): housekeeping: the ELECTRONICS stamp name fits, a smaller map tag on phones, one setting per line in the Info tab (3f).
- [v0.2.0-draft.119](v0.2.0-draft.119.md) (2026-12-10): twelve x2 upgrades for the Necromancer, Cloner, and Matryoshka (P1).
- [v0.2.0-draft.120](v0.2.0-draft.120.md) (2026-12-11): the Gnome Engineer, his four upgrades, and Shop Floor plates that fit on phones (P2).
- [v0.2.0-draft.121](v0.2.0-draft.121.md) (2026-12-11): Pressure Spike, the Engineer's rhythm mini-game, and the Rhythm timing setting (P3).
- [v0.2.0-draft.122](v0.2.0-draft.122.md) (2026-12-11): the Shipping room opens for everyone (`?ship=1` retired, so How to update returns); Pressure Spike every 5 to 7 minutes with no taps, the whistle, the words above the crew, Music volume (P3.1).  Combined with draft.121's note at Nathan's request (2026-12-11), so this is the one to post for both.
- [v0.2.0-draft.123](v0.2.0-draft.123.md) (2026-12-11): nothing to post (a secret, Nathan).
- [v0.2.0-draft.124](v0.2.0-draft.124.md) (2026-12-11): the hats no longer show the inside of the brim (Nathan's GIMP fix).
- [v0.2.0-draft.127](v0.2.0-draft.127.md) (2026-12-11): a smoother Shop Floor: the belt and dragged clones (P3.5).
- [v0.2.0-draft.128](v0.2.0-draft.128.md) (2026-12-11): tidier supply tile labels in the Shipping room.
- [v0.2.0-draft.129](v0.2.0-draft.129.md) (2026-12-11): the belt runs like a factory line, rares first, and the game runs lighter (P3.6).
- [v0.2.0-draft.130](v0.2.0-draft.130.md) (2026-12-11): the White Pages tab in the computer, every place on the map with its region and a phone number (P3.7, from tester feedback).
- [v0.2.0-draft.131](v0.2.0-draft.131.md) (2026-12-11): the stop-and-go belt and the full item mix again (P3.8).
- [v0.2.0-draft.132](v0.2.0-draft.132.md) (2026-12-12): Bortho, the Clockwork Gnome, his four upgrades, and his cabinet that answers a tap (P4).
