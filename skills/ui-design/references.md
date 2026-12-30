# Companions

Nothing here is copied into this repository. Read a skill in full before you install it, and pin the version you read. Versions and licences checked on 2026-12-29.

The table at the top of [SKILL.md](SKILL.md) says which one to call. `scripts/companion.sh` fetches the text of `emil-design-eng`, `choreograph`, `gestures` and `antialgorithm` at the commits below, without installing them. Those texts were read in full on 2026-12-29. To change a commit, read the new one first.

## Skills that go further

| Skill | For | Version | Licence |
| :- | :- | :- | :- |
| [impeccable](https://github.com/pbakaus/impeccable) | Critique, audit and polish of a whole interface | `skill-v4.13.21` | Apache-2.0 |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | Motion and the feel of components | commit `3ee2f06` | MIT |
| [antialgorithm](https://github.com/mankidev/antialgorithm) | Leaving the first, average idea: look, names, words | `v1.1.0` | MIT |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Art direction of a public page | `v2.6.0` | MIT |

impeccable is not fetched by the script: it runs a program that it downloads. Install it yourself, once: `npx impeccable install`. taste-skill is for a public page that deserves more time: it took four to six times longer and cost about four times more than the others.

One at a time, each for its own job. When a companion and the project's `DESIGN.md` disagree, `DESIGN.md` wins.

Each was tried alone on the same two free pages (December 2026, one page each, Claude Sonnet 5.6). Those above left the average look. Two others did not, and came back to cream, serif and rust: design-elevation and website-design.

## Taking from the web

Look for the rule that makes a component work, then write it with the project's own components. To take code, check the licence, the framework and the last update first, and take the smallest part.

A shader is best frozen into one image: same look, no script, nothing to load or to stop. If it must move: one per product, never behind text, off for reduced motion, with a still image where WebGL is missing.

## Looking at good work

Open two or three, from the same kind of screen and one from elsewhere. For each, write the mechanism to take (scale, order, light, timing), not the look. A capture shows a taste, not that the thing works.

| For | Where |
| :- | :- |
| Real screens and flows of products | [Mobbin](https://mobbin.com), [Refero](https://refero.design) |
| Motion of real apps | [60fps](https://60fps.design), [Design Spells](https://designspells.com) |
| One part of a public page | [Navbar Gallery](https://www.navbar.gallery), [Supahero](https://supahero.io), [Pricing Pages](https://pricingpages.design) |
| Whole public pages | [Siteinspire](https://www.siteinspire.com), [Land-book](https://land-book.com) |
| How a control must behave | [ARIA patterns](https://www.w3.org/WAI/ARIA/apg/) |

They answered on 2026-12-29, except three that refuse automated visits (Design Spells, Siteinspire, Land-book). Some need an account.

## Light and motion

Seven sites of designers and studios known for light and motion were opened in a browser on 2026-12-29. What they do, and what was kept:

- The ground itself is lit, in one hue, from deep to pale, with visible grain. Large soft shapes cross it, brighter on one edge. The title takes the light of what is behind it.
- One leading object, rendered, with highlights and shadows, or one drawn family of shapes that watches the pointer.
- Long times for the scene (0.6 to 1.6 s, sometimes 3), short ones for controls (0.25 to 0.4 s), nearly always with a curve that starts fast and settles slowly.
- Most of them run WebGL all the time, and three open on a wait. That was not kept: a rendered image gives the same light at once, without a script.

Support read on 2026-12-29 (MDN compatibility data 8.1.14): scroll-driven animations in Chrome 115, Safari 26 and Firefox 159; `@starting-style` in Chrome 117, Safari 17.5, Firefox 129; `backdrop-filter` in Chrome 76, Safari 18, Firefox 103. Keep `@supports` for the first one.

The amounts of light, grain and movement in [light.md](light.md) and [motion.md](motion.md) are starting points found by looking at the result, not standards.

## Where the numbers come from

Computed styles of nine well-made sites of component libraries and designers, read in a browser at 1280 and 390 px on 2026-12-26. What most of them share, although they look very different:

| | Read |
| :- | :- |
| Title of a public page (8 sites, the ninth is a plain personal page) | 48 to 79 px, 36 to 48 on most phones; for most, line height 1 to 1.11 and letter spacing -0.025 to -0.06em |
| Text | 14 to 16 px, two tones and white |
| Filled buttons in the first view | one main action, the second is plain |
| Gaps | 4, 6, 8, 16 and 24 px, 8 first |
| Motion | 150 ms for a control, 300 ms for something large |

The flat sections are a choice of this skill, not something these sites share.

Thirteen product and designer sites were read the same day, at 1280 px. Each has one memorable thing from its own world (drawn characters, a room, a ruler and a grid, one huge disc), and the rest is plain. Sections are 92 to 144 px apart where it could be read. One uses continuous corners. Times are 100 to 300 ms, most often with a curve that starts fast and ends slowly.

## Continuous corners

`corner-shape: squircle` works in Chrome and Edge from 139 and in Safari from 27.3; Firefox has it in a preview version only and shows the plain round corner (MDN compatibility data, read on 2026-12-26). The curve is a superellipse. It cuts the corner less than a circle of the same radius: (1 - 1/√2) / (1 - 2^(-1/4)) = 1.84, hence the larger radius.
