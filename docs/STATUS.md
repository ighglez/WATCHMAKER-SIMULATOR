# Status

## How far the facts go

Every fact in `data/` has a status and its sources:

| Status | Meaning |
|---|---|
| `confirmed` | Stated by an official source |
| `partial` | Stated by a non-official source, inferred, or disputed between sources |
| `approximation` | A value or arrangement made for the simulation |
| `unverified` | Not documented. Left empty |

**How sources were read.** ETA's Technical Communication CT 6498-1, revision 12 (6 May 2025), was opened and read in full, and page numbers are recorded in the movement data. Everything marked `search-excerpt` in `data/sources.json`, including all brand catalogue pages, was seen only as a search-engine excerpt. Check those originals before relying on them.

### ETA 6498-1

- **From ETA's document:** dimensions, 18,000 vph, 17 jewels, 44° lift angle, 46 h minimum and 52 h typical reserve, part names and position numbers, GTINs where given, screw codes and counts, assembly order, oil points and products, the left-hand crown wheel screw, the two-turn limit on the setting lever screw, the half-turn dial fasteners, and the rule that the barrel is exchanged and never washed.
- **ETA contradicts itself once:** the parts list calls position 13 the third wheel and 14 the seconds wheel, while the drawing on page 10 shows them the other way round. Part numbers follow the list and the order follows the drawing.
- **Simplified:** ETA fits the stem first to hold the pinions, and coats three parts with epilame. Here the stem goes in after casing and there is no epilame step. Upper and lower pivots share one oil point. The balance and its bridge are one part.
- **Approximations:** all 3D geometry, all tooth counts used for the train, all oil doses, screwdriver widths, the torque scale, friction and balance values, case construction, the leak model and prices.
- **Not found:** ETA rate and amplitude tolerances, ETA Specific Information IS 29 (escape wheel), mainspring data, and Tissot case and pressure-test procedures. See `data/missing_documentation.json`.

The movement is therefore classed as **partially documented**, not as an exact replica.

## Coverage of the brief

| Area | State |
|---|---|
| Playable workflow, one real watch | **Built.** Reception, diagnosis, quote, strap, case, stem, hands, dial, full disassembly, inspection, cleaning, replacement, assembly, lubrication, regulation, casing, pressure test, delivery |
| Mechanical simulation | **Built** for this movement: train ratios, mainspring, friction, amplitude, positional rate, beat error, magnetism |
| Faults and consequences | **Built.** Seven complaint types, plus damage the player causes |
| Learn and Professional modes | **Built.** Free workshop and Examination modes are not |
| Authentication | **Basic.** Five generic clues, four verdicts. Real Tissot markings are not documented |
| Buying and selling | **Basic.** Three sellers, bidding, resale, ledger and profit per job |
| Workshop equipment | **Basic.** Four upgrades |
| Technical library | **Built** for this watch, plus a 20-reference catalogue from five brands |
| Catalogue quota | Rolex 4, Tissot 5, Seiko 4, Omega 4, **Audemars Piguet 3 of 4**. The other 13 brands are not started |
| Quartz, automatic, chronograph and other movements | **Not started** |
| City, NPC schedules, auctions, staff, boutique | **Not started** |
| Case polishing and restoration | **Not started** |
| Unreal Engine build, ray tracing, 4K textures, photogrammetry | **Not started.** Unreal is not available in the build environment |
| Recorded audio | **Not started.** All current sound is synthesised |

## What was tested

- 343 core checks, including a comparison of the amplitude formula with a direct integration of the balance motion.
- All seven complaint types, completed from start to finish with real mouse clicks.
- The desktop shell started on Linux and ran the simulation. **The Windows `.exe` has not been run on Windows.**
- Frame rate on a real graphics card has not been measured. Tests used software rendering.
