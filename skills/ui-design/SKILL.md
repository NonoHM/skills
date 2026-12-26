---
name: ui-design
description: "Designs or changes a screen so that it is calm, usable and consistent with the rest of the product, then checks it in a real browser. Use before building, restyling or fixing any page, component, form, icon or text on screen, and when a screen is called heavy, ugly, generic or AI-looking."
---

# UI design

The project's own `DESIGN.md` and shared components win over this file. For craft beyond these rules, use the companions in [references.md](references.md) when they are installed. Good and bad versions of each rule are in [examples.md](examples.md).

## 1. Before the first line

- **Who, where, what for.** Name the person, their device, and the one thing they come to do. That thing is the only primary button, and it is visible on the first screen of a phone.
- **Where else.** Search the whole project for the same pattern. A fault in one place is a fault in every copy: move the pattern into one shared component, and use it on every page that had a copy. Say which pages changed.
- **What exists.** A shared component first, then the component library of the project, then a new shared component. Never pasted markup.
- **Who does it well.** For a new kind of screen, open two real products in the browser, read their sizes, spaces and colours, and name the rule you take from each. A mood ("modern", "clean") is not a reference.

## 2. While building

**Take away first.** Each word, line, box and colour must earn its place.

- A label says what the thing is. No "click here", no title that repeats the page, no sentence about what is visible.
- An explanation that only some people need goes behind an "i" button next to the label: a real button with a name ("About reminders"), 44 px to touch, that opens on tap and with the keyboard. Not grey text under every field, not a hover-only bubble, never "!", which means a problem.
- Keep on screen what everyone needs before acting: the format of a field, the price, what cannot be undone.
- Space before lines, lines before boxes, boxes before shadows. Colour carries a meaning, and never alone: add a word or a shape.

**Compose.** These numbers hold unless `DESIGN.md` has its own.

- **Flat.** A section is a title, space, and rows on one left edge, with a hairline between rows if needed. No border, panel or shadow around a section. One frame per page at most, for a thing that really is apart: a terminal, a picture of the product.
- **Few sizes.** Five at most on a page, in two or three weights: title, section, text, small, and one key figure.
- **A title that leads.** On a public page: 48 to 72 px on a desktop and 32 to 48 on a phone, line height 1 to 1.15, letter spacing -0.02 to -0.04em. In an app: 24 to 32 px.
- **Two tones of text**, main and quiet, and one accent, kept for the main action.
- **Steps of 4 px.** 4 to 8 inside a group, 16 between groups, 32 to 64 between sections. More space around a thing than inside it.
- **One edge.** Figures of a list end on the same line, labels start on the same line. Text never touches a frame.

**Say what happens.**

- Each view has its empty, loading, failed, very long and offline version. A failure says what to do next.
- An error stays beside its cause, and what was typed stays too. A message that passes is for what just happened; a state that lasts gets a line that stays.
- A button names its action, tells when it works, does not change size, and acts once.
- What destroys asks first and names what will be lost, or can be undone. It is never the primary button. Check this on every button of the page that deletes, removes or closes, even when the request is only about looks: press it once, and nothing may be gone.

**Move little.** 120 to 200 ms, on `transform` and `opacity`, from where the thing comes. It can be interrupted, and it stops for people who ask for reduced motion. No motion on what is used a hundred times a day.

**Do not look generated.** Name the average answer for this screen, then choose something this product alone could have. Out: purple gradients, emoji as icons, three equal cards, stock phrases, invented numbers, ratings or quotes. Show the product doing its job instead.

## 3. Look at it

Open the page in a real browser at 390 and 1280 px, with real, empty and very long content, light and dark if the product has both. Press everything, with the keyboard too. Then open each screenshot yourself and ask:

1. What is this for, and what do I press first? Two seconds, no more.
2. What can still go?
3. What is not aligned, not equal, or touching?
4. Which rule above does it break?

Fix, look again, then show before and after at the same size. If no browser could run, say that nobody has seen the page.
