# Architecture

## One core, any engine

All rules live in `core/`, a C++17 library with no engine dependency. It exposes two C functions:

```c
int         ws_init(const char* movementJson, const char* watchJson, unsigned seed);
const char* ws_command(const char* commandJson);
```

The client sends commands such as `{"op":"remove","part":"balance","tool":"tweezers"}` and draws the returned state. It holds no game rules, so a different front end cannot disagree with the simulation.

| File | Responsibility |
|---|---|
| `physics.cpp` | Pure functions: mainspring, train, oscillator, poise, lift time, case deflection |
| `bench.cpp` | Work on the watch, and `evaluate()`, which derives running, amplitude and rate from its condition |
| `session.cpp` | State, save and load, command routing, the next-step guide |
| `business.cpp` | Customers, quotes, delivery, dealers, authentication, equipment |

## How the watch is judged

`evaluate()` never looks at which steps were done. It checks for an unbroken path from barrel to balance, multiplies the losses at each stage, and solves for the amplitude where impulse equals friction. Rate follows from amplitude, position, magnetism and the regulator. Delivery scores the finished watch the same way.

## Assembly rules

Each part has two lists:

- `hard`: parts that physically hold it. It cannot be fitted without them.
- `needs`: everything that must go underneath first. Fitting without those is allowed, so a movement can be closed with a wheel missing. It will not run.

## Adding a movement

1. Add its facts, parts and sources to `tools/generate_data.py`.
2. Add a layout and meshes in `client/src/layout.js` and `model.js`.
3. Run the tests. They reject unknown sources, unsourced "confirmed" facts and a train that does not produce the stated beat.

The core currently assumes a hand-wound lever movement. Quartz needs its own evaluator, not a variation of this one.

## Moving to Unreal Engine 5

No Unreal project is included, because it could not be compiled or tested here. The intended route:

1. Add `core/src` and `core/include` as a third-party module with exceptions enabled.
2. Wrap `ws_command` in a `UGameInstanceSubsystem`.
3. Drive actors from the returned state, as `client/src/scene.js` does.
4. Replace the procedural meshes with authored assets. `layout.js` gives positions in millimetres.
