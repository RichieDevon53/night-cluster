# Night Cluster

**Make your agent build software that looks and works like a car's instrument cluster at night.**

![Server monitor with two dials, sixteen lamps and a centre screen](docs/server.png)

Two lit dials with real needles, tell-tale lamps that explain themselves, a centre screen that can hold anything, and a start button that checks every lamp. It is a skill for coding agents: rules, a stylesheet, the behaviour and sixteen ready screens. No dependencies and no build step.

## What it can build

| | |
|---|---|
| ![AI agents at work](docs/agents.png) **AI agents.** Speed, cost, and a bell when one of them asks you. [Source](examples/agents.html) | ![House at night in amber](docs/home.png) **House.** Power, water, doors and lights. [Source](examples/home.html) |
| ![Beat machine with pads in the centre screen](docs/beat.png) **Beat machine.** It makes real sound, and the needle reads it. [Source](examples/beat.html) | ![Working day with tasks](docs/day.png) **Working day.** Focus, breaks and tasks. [Source](examples/day.html) |

The [server monitor](examples/index.html) at the top is the fullest one. Switch off the automatic servers, push the visitors to the end, and watch the needles and lamps.

## Sixteen things for the centre screen

![Sixteen centre screens](docs/screens.png)

A deadline as a wall in the rear camera. Notices as rain on the windscreen, until you wipe. A tree that grows with good days. A cat that falls asleep if you ignore him. [See them all](examples/screens.html); each one moves and can be pressed.

## Every part

[examples/parts.html](examples/parts.html) shows each part live beside the code that made it: dial, lamps, 26 icons, segment bars, gears, start button, pedal, lines, counters, list, switches, actions and trend.

To try everything, clone the repository and open `examples/index.html` in a browser. All data in the examples is made up.

## Install

Copy `skills/night-cluster` into your agent's skills folder:

- Claude Code: `~/.claude/skills/`
- Hermes Agent: `~/.hermes/skills/`, or `%LOCALAPPDATA%\hermes\skills\` on Windows

Then ask:

> Build a monitor for my home server in the Night Cluster look.

> Turn my savings plan into a car dashboard, amber light.

## What the agent reads

| File | Contents |
|---|---|
| [SKILL.md](skills/night-cluster/SKILL.md) | When to use it, the rules of the look, the procedure and pitfalls |
| [kit.md](skills/night-cluster/references/kit.md) | Tokens, calls and icons |
| [screens.md](skills/night-cluster/references/screens.md) | The sixteen screens and how to make another |
| [software.md](skills/night-cluster/references/software.md) | Which dials, lamps and pages suit which software |

## Notes

The design is original. It is not affiliated with any car maker and uses none of their names or logos. Barlow is bundled with the examples under the SIL Open Font License, see [examples/fonts](examples/fonts).
