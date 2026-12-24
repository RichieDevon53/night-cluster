---
name: night-cluster
description: Use when user wants a car dashboard look for an app. Build it.
version: 1.0.0
author: Richie Devon Sumantri, Hermes Agent
platforms: [windows, macos, linux]
metadata:
  hermes:
    tags: [design, dashboard, gauges, car, dark, monitoring, web]
---

# Night Cluster

Builds software that works like a modern car's instrument cluster: two lit dials, a row of tell-tale lamps, a centre screen that can show anything, and a few real controls. It ships the stylesheet, the behaviour and sixteen ready screens, all without dependencies.

## When to Use

The user asks for a car dashboard, speedometer, instrument cluster or cockpit-at-night look, or names this skill. Best where a few numbers move and somebody must notice trouble early: servers, AI agents, a house, a working day, music, machines, money. Do not apply it over an existing design system unless asked, and avoid it for long reading or large tables.

## Rules

- **Two needles, two numbers.** Give the dials the two values that change most and matter most. Left is what you put in (speed, work, use). Right is what it costs (time, money, strain). Everything else goes to the screen or a bar.
- **The red zone is a promise.** Start it where somebody has to act, never for decoration.
- **A lamp has one meaning.** Red: act now. Amber: act soon. Green: working as wanted. Blue: something is switched on. Unlit lamps stay faintly visible.
- **Every lamp explains itself.** Pressing it says what happened, with the real number, and offers the one action that helps.
- **Lamps go out by themselves** when the cause is gone. Never add a button that only hides a warning.
- **The centre screen holds one thought per page.** Arrows turn pages. A new red lamp may take the screen for six seconds, then gives it back.
- **Letters are modes,** three or four at most, and each says in words what it does.
- **Glow means light.** Only dials, lit lamps and the thing in use may glow. No glass panels, no gradients on text.
- Do not copy a car maker's name, logo or exact cluster.

## Procedure

1. Write down the two dial values with unit, highest value and red limit, then six to sixteen lamps with their condition and their action. Done when each lamp has a condition you can compute from real data.
2. Copy `assets/cluster.css` and `assets/cluster.js`. Copy `assets/screens.css` and `assets/screens.js` too if you want ready screens.
3. Pick the closest kind of software in `references/software.md` and build it with `nc.cluster`, as described in `references/kit.md`.
4. Fill the centre screen: a first page with three or four lines, a trend, the lists people act on, and ready screens from `references/screens.md` where they fit. Replace their sample data with real data or leave them out.
5. Connect the data: on each change move the dials and bars, then call `refresh()`.
6. Render at desktop and 390 px in all three lights and look at the pictures. Done when every lamp can light and go out, nothing is cut off in the centre screen, nothing scrolls sideways, and all of it works by keyboard.

## Pitfalls

- Load `screens.js` before `cluster.js`, and both at the end of the page.
- The centre screen is 272 by 356 px and does not scroll. Seven list rows or four lines fill it. Split the rest over pages.
- Mark a page `live: true` only if it shows changing data. Pages with switches must not be live.
- Do not call `refresh()` more than about sixteen times a second. Needles move smoothly on their own.
- The start-up sweep is a lamp check. Keep it under two seconds and let the reduced-motion setting skip it, as the kit does.
- Text uses Barlow if the page provides it (SIL Open Font License), otherwise Segoe UI or Arial.
