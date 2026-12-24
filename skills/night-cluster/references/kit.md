# The kit

## Page

```html
<html data-light="ice">            <!-- or "amber", "white" -->
<link rel="stylesheet" href="cluster.css">
<link rel="stylesheet" href="screens.css">
<body class="nc-body"><main class="nc-main"><div id="app"></div></main>
<script src="screens.js"></script><script src="cluster.js"></script>
```

## Tokens

| Token | Value | Use |
|---|---|---|
| glow | ice #58cdf0, amber #ffab3d, white #dfe8f2 | dial light, focus, first trace |
| edge | ice #2f7f9c, amber #96601c, white #6f7c8a | screen border |
| ink, soft | #f4f7f9, #97a1aa | values, labels |
| off | #2b3035 | unlit lamps and segments |
| red, amber, green, blue | #ff3b30, #ffb020, #7ddc3c, #4ea8ff | lamp levels only |

## The whole cluster

```js
const c = nc.cluster(document.getElementById("app"), {
  left:  { max: 8, step: 1, red: 6, unit: "x100 requests / s" },
  right: { max: 240, step: 20, red: 180, unit: "ms to answer" },
  bars:  [{ name: "Disk free", ends: ["E", "F"] }, { name: "Memory", ends: ["C", "H"], heat: true }],
  lamps: [{
    icon: "belt", level: "stop", name: "No backup today",
    on: () => !state.backup,
    about: () => "The last one is from yesterday at 02:10.",
    act: ["Back up now", () => runBackup()],
  }],
  pages: [{ name: "Drive", live: true, make: () => [nc.line("Avg.", "82", "ms")] }],
  apps: ["Rain", "Agent"],        // ready screens; true for all, leave out for none
  controls: [gears, pedal],       // nodes placed beside the start button
  hello: "Open.",                 // text after start
  onpower: (on) => {},
});

c.left.to(3.6); c.left.read("362", "a second", false);   // value, number, words, in trouble?
c.bars[0].set(0.62, "62%", false);                       // 0 to 1, text, low?
c.refresh();                                             // lamps and live pages follow
```

- `c.show("Trend")` opens a page. `c.say("text")` writes beside the controls. `c.ready` is false while it is off or sweeping; do not move the dials then. `c.power()` presses start.
- Lamps are split in half, left and right, in the order given. `quiet: true` keeps a lamp from taking over the screen. `act` may start with a function when its label changes, for switches; such a lamp always offers its action.
- "Lamps lit" and "All pages" are added to the pages. The title above the screen opens "All pages".

## Icons

engine, battery, oil, heat, fuel, stop, shield, leaf, gauge, beam, snow, belt, link, door, skid, wrench, bell, moon, drop, lock, clock, mail, plug, drum, note, wave. For another, pass SVG paths for a 24 by 24 box as `icon`; class `f` fills a shape.

## Parts on their own

| Call | Gives |
|---|---|
| `nc.dial(svg, { max, step, red, unit, format })` | `to(value)`, `read(text, under, bad)` |
| `nc.lamp({ icon, level, name })` | button with `set(on)` |
| `nc.bar({ name, ends, heat })` | node with `set(0 to 1, text, low)`; put it in a `nc-bars` box |
| `nc.gears({ P: ["Closed", "stop"], D: ["Open", "on"] }, "D", (key, text) => {})` | radio group with `set(key)` |
| `nc.pedal(label, { min, max, step, value, format, oninput })` | slider; the input is `.input` |
| `nc.start(onpress)` | round button with `set(on)` |

## Rows for a page

| Call | Use |
|---|---|
| `nc.line(label, value, unit)` | one big value; four fill the screen |
| `nc.counters([["A", "1,624"], ["B", "2,463"]], letter, level)` | two counters and the mode letter |
| `nc.strength(label, n, of)` | steps, like signal strength |
| `nc.list([{ text, level, note, onclick }])` | up to seven rows |
| `nc.check(label, on, (on) => {})` | a switch |
| `nc.about(text)`, `nc.action(text, run, main)` | words and buttons |
| `nc.trend([{ name, values, max, format, red }])` | one or two traces, newest at the right, last 60 values |
| `nc.lights()` | ice, amber, white |

Helpers: `nc.num(n)`, `nc.clamp(v, a, b)`, `nc.el(tag, class, ...children)`. Text is always set as text, so names from users are safe; a custom `icon` is not, so never build it from user input.

## Phone

Below 960 px: lamps, screen, dials, controls, in one column. Nothing to set.
