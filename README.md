# Watchmaker Simulator

A technically grounded watch-repair simulator. This is **Phase 1**: one watch, serviced from reception to delivery.

- **Watch:** Tissot Heritage Petite Seconde T119.405.16.037.00
- **Movement:** ETA 6498-1, hand-wound, 18,000 vph
- **Languages:** English and Spanish

See [docs/STATUS.md](docs/STATUS.md) for what is built, what is approximate and what does not exist yet.

## Play

- **Windows:** build the package (below), unzip it and run `WatchmakerSimulator.exe`. It is not code-signed, so Windows SmartScreen will warn about it.
- **Any system:** open `client/dist/index.html` in a recent Chrome, Edge or Firefox.

Instructions are in [docs/MANUAL.md](docs/MANUAL.md).

## Build

Core and its tests need CMake, Ninja and a C++17 compiler:

```bash
cmake -S core -B build/native -G Ninja && cmake --build build/native && ./build/native/ws_tests
```

Game client, needs Node 20 or later:

```bash
cd client && npm install && npm run build
```

Play test, using real mouse input. The argument is the fault type, 0 to 6. It needs Playwright:

```bash
cd client && node test/play.mjs 0 en
```

Windows package, written to `release/`:

```bash
tools/package_desktop.sh win32-x64
```

`client/src/ws-core.js` is the compiled core. After changing `core/`, rebuild it with Emscripten 7.0.5:

```bash
emcmake cmake -S core -B build/wasm -G Ninja && cmake --build build/wasm && cp build/wasm/ws.js client/src/ws-core.js
```

`data/*.json` is generated. Edit `tools/generate_data.py`, then run it with Python 3.

## Layout

| Path | Contents |
|---|---|
| `core/` | C++ simulation: physics, assembly rules, faults, business. No engine dependency |
| `data/` | Movement, watch, catalogue, source register, missing documents |
| `client/` | 3D game client (Three.js) |
| `desktop/` | Desktop shell (Electron) |
| `tools/` | Data generator and packaging |

## Third-party code

nlohmann/json, Three.js, three-mesh-bvh, esbuild and Electron, all MIT licensed. Tissot and ETA are trademarks of their owners. This project is not affiliated with them, and contains none of their drawings, manuals or CAD.
