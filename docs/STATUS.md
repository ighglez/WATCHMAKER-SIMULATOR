# Status

## How far the facts go

Every fact in `data/` has a status and its sources:

| Status | Meaning |
|---|---|
| `confirmed` | Stated by an official source |
| `partial` | Stated by a non-official source, inferred, or disputed between sources |
| `approximation` | A value or arrangement made for the simulation |
| `unverified` | Not documented. Left empty |

**How sources were read.** ETA's Technical Communication CT 6498-1, revision 12 (6 May 2025), and Seiko's Parts List and Technical Guide for Cal. 4R37A (21 pages, 2012) were opened and read in full. Page numbers are recorded in the movement data. Seiko's online instruction pages for the 4R35 to 4R39 were also read in full. Everything marked `search-excerpt` in `data/sources.json`, including all brand catalogue pages, was seen only as a search-engine excerpt. Check those originals before relying on them.

### ETA 6498-1

- **From ETA's document:** dimensions, 18,000 vph, 17 jewels, 44° lift angle, 46 h minimum and 52 h typical reserve, part names and position numbers, GTINs where given, screw codes and counts, assembly order, oil points and products, the left-hand crown wheel screw, the two-turn limit on the setting lever screw, the half-turn dial fasteners, and the rule that the barrel is exchanged and never washed.
- **ETA contradicts itself once:** the parts list calls position 13 the third wheel and 14 the seconds wheel, while the drawing on page 10 shows them the other way round. Part numbers follow the list and the order follows the drawing.
- **Simplified:** ETA fits the stem first to hold the pinions, and coats three parts with epilame. Here the stem goes in after casing and there is no epilame step. Upper and lower pivots share one oil point. The balance and its bridge are one part.
- **Approximations:** all 3D geometry, all tooth counts used for the train, all oil doses, screwdriver widths, the torque scale, friction and balance values, case construction, the leak model and prices.
- **Not found:** ETA rate and amplitude tolerances, ETA Specific Information IS 29 (escape wheel), mainspring data, and Tissot case and pressure-test procedures. See `data/missing_documentation.json`.

### Seiko 4R37A

- **From Seiko's guide:** functions, 27.4 mm diameter, 5.32 mm height, 21,600 vph, 24 jewels, 53° lift angle, Etachron regulator, part names, positions and numbers, screw numbers and counts, the 53-to-1 assembly order, the three lubricants and where they go, the stem released by pressing the setting lever, the alignment of the first reduction wheel before the weight goes on, the rate limits used at delivery, and the 10 bar test for a 10 bar case.
- **From Seiko's online manual:** about 41 hours of reserve, and the rule not to set the date between 9 p.m. and 1 a.m.
- **The guide contradicts itself twice:** it says 5 beats a second beside 21,600 an hour, which is 6, and it gives the reserve as about 40 hours on p. 1 and 41 on p. 21. The data notes both.
- **Simplified:** the barrel and train wheel bridge keeps its cap jewels, spring, small lower plate and that plate's screw. The balance and its cock are one part. The balance shock jewels share one oil point. The first reduction wheel and pawl lever are fitted after the bridge, while Seiko fits them to it beforehand. The stem goes in after casing.
- **Approximations:** all 3D geometry, all tooth counts, mainspring torque, friction and balance values, how fast wearing it winds the watch, the wear faults, the case and bracelet, and prices. The modelled movement is thicker than the real 5.32 mm.
- **The watch:** case data for the SSA065K1 come only from retail listings seen as search excerpts. They disagree on thickness and lug width. No Seiko page and no sale price was found for this reference, so its $160 value is a game value.

Both movements are therefore classed as **partially documented**, not as exact replicas.

## Coverage of the brief

| Area | State |
|---|---|
| Playable workflow, two real watches | **Built.** Reception, diagnosis, quote, strap, case, stem, hands, dial, full disassembly, inspection, cleaning, replacement, assembly, lubrication, regulation, casing, pressure test, delivery |
| Mechanical simulation | **Built** for both movements: train ratios, mainspring, friction, amplitude, positional rate, beat error, magnetism. The Seiko adds self-winding, a slipping mainspring, date and 24-hour work |
| Faults and consequences | **Built.** Seven complaint types, two more for the Seiko (does not wind itself, date stuck), plus damage the player causes |
| Learn and Professional modes | **Built.** Free workshop and Examination modes are not |
| Authentication | **Basic.** Five generic clues, four verdicts. Real Tissot and Seiko markings are not documented |
| Buying and selling | **Basic.** Three sellers, bidding, resale, ledger and profit per job |
| Workshop equipment | **Basic.** Four upgrades |
| Technical library | **Built** for both watches, plus a 21-reference catalogue from five brands |
| Catalogue quota | Rolex 4, Tissot 5, Seiko 5, Omega 4, **Audemars Piguet 3 of 4**. The other 13 brands are not started |
| Quartz, chronograph and other movements | **Not started** |
| City, NPC schedules, auctions, staff, boutique | **Not started** |
| Case polishing and restoration | **Not started** |
| Unreal Engine build, ray tracing, 4K textures, photogrammetry | **Not started.** Unreal is not available in the build environment |
| Recorded audio | **Not started.** All current sound is synthesised |

## What was tested

- 669 core checks, including a comparison of the amplitude formula with a direct integration of the balance motion.
- All seven Tissot and all nine Seiko complaint types, completed from start to finish with real mouse clicks.
- The desktop shell started on Linux and ran the simulation. **The Windows `.exe` has not been run on Windows.**
- Frame rate on a real graphics card has not been measured. Tests used software rendering.
