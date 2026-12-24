# Ready screens

Pass names to `apps` in `nc.cluster`, or place one yourself in any box of about 272 by 356 px:

```js
box.append(ncApps.mount(ncApps.list.find((a) => a.name === "Rain")));
```

They come with sample data. Each is one entry in `ncApps.list` in `screens.js`: copy the entry, keep the drawing, and feed it real values.

| Screen | Shows | Also fits |
|---|---|---|
| Radio | a dial between stations, level bars | music, podcasts, channels |
| Route | the road with the next turn and its distance | project steps, recipes, onboarding |
| Parking | a wall that comes closer | deadlines, budgets, stock limits |
| Night drive | a small game | loading and waiting |
| Tyres | four pressures, the weak one named | habits, teams, stock in four places |
| Climate | set value and present value on one arc | any single value to set |
| Rain | drops that pile up until you wipe | notices, inbox |
| Call | a ringing caller, then the voice | calls, voice notes, support |
| Laps | a ring against your best lap | focus timer, workouts, time sheets |
| Agent | steps, then a question before the risky one | AI at work |
| Balance | a dot pulled to four sides | workload, mood, risk against gain |
| Garden | a tree that grows with good days | savings, streaks |
| Power | flow between four places | energy, money, data |
| Night camera | heat picture with labels | security, faults in a crowd of data |
| Compass | places on the horizon | goals, where a team is heading |
| Co-driver | a cat whose mood follows the trip | mascots, health of a project |

## Making a new one

An entry is `{ name, use, make }`. `make()` returns `[nodes, frame]`; `frame(dt, t)` runs only while the screen is visible. Use `canvas(label, draw)` for a drawing that fills the space left over, `title(big, small)` for the two lines on top, `btn` and `range` for controls. Rules that made these work:

- One picture that means something before you read it. The two lines on top say it in words.
- One or two controls, at the bottom, 40 px high.
- Drawings change because the data changed. Loops without meaning belong nowhere but the game.
- Take colours from the tokens, so all three lights work.
