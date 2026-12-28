# Companions

Nothing here is copied into this repository. Read a skill in full before you install it, and pin the version you read. Versions and licences checked on 2026-12-26.

## Skills that go further

| Skill | For | Version | Licence |
| :- | :- | :- | :- |
| [impeccable](https://github.com/pbakaus/impeccable) | Critique, audit and polish of a whole interface | `skill-v4.13.21` | Apache-2.0 |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | Motion and the feel of components | commit `82d613b` | MIT |
| [antialgorithm](https://github.com/mankidev/antialgorithm) | Leaving the first, average idea: look, names, words | `v1.1.0` | MIT |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Art direction of a public page | `v2.6.0` | MIT |

Which one, when they are installed:

1. **A public page or a free style**: antialgorithm to choose the world, before the first line of code.
2. **Any screen that matters**: impeccable to build it, then its `critique` once the first version is on screen, then fix what it finds.
3. **Motion**: emilkowalski/skills.
4. **A public page that deserves more time**: taste-skill. It took four to six times longer and cost about four times more than the others.

One at a time, each for its own job. When a companion and the project's `DESIGN.md` disagree, `DESIGN.md` wins.

Each was tried alone on the same two free pages (December 2026, one page each, Claude Sonnet 5.6). Those above left the average look. Two others did not, and came back to cream, serif and rust: design-elevation and website-design.

## Taking from the web

Look for the rule that makes a component work, then write it with the project's own components. To take code, check the licence, the framework and the last update first, and take the smallest part.

A gradient or a shader is best frozen into one small image: same look, no script, nothing to load or to stop. If it must move: one per product, never behind text, off for reduced motion, with a still image where WebGL is missing.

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
