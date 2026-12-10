# College 3D Model: campus guide

A web app that helps parents and new students find their way around Gnanamani College of Technology, Namakkal.

The visitor scans a QR code at the main gate and the app opens in their phone's browser, with nothing to install. They start at the spot where they are standing, walk through a 3D campus with an on-screen joystick, and follow a blue line on the path to the place they picked.

**Status:** a working demo on a made-up sample campus. The real campus layout and the realistic 3D scan come next (see [Roadmap](#roadmap)).

## Try it

- **On a computer:** open `index.html` in Chrome. It needs internet to load the 3D engine.
- **On a phone:** turn on GitHub Pages (Settings → Pages → Build and deployment → Deploy from a branch → `main`, folder `/ (root)`). After a minute the app is at `https://reyhaan07.github.io/College_3D_Model/`. Phone GPS only works on https pages like this one.

### Controls

| Action | Phone | Computer |
|---|---|---|
| Walk | Joystick, bottom left | Joystick, or W A S D |
| Look around | Drag the screen | Drag with the mouse, or ← → (also Q, E) |
| Pick a place | "Where do you want to go?" at the top | Same |
| Jump back to where you are | Target button, bottom right | Same |

## How it works

| File | What it holds |
|---|---|
| `index.html` | The page: start card, route bar, place list, joystick, minimap |
| `css/style.css` | Layout and colours of the on-screen panels |
| `js/campus.js` | **The campus data:** walkway junctions, walkways, buildings, places, start spots and the GPS origin. This is the file to change for the real campus. |
| `js/app.js` | The 3D scene (three.js r128), joystick and camera, route finding, blue line, turn hints and minimap |

- **Starting point:** the phone's GPS position is turned into metres east and south of the campus origin (`origin` in `campus.js`). If GPS is blocked, or the visitor is not on campus, they start at the main gate. They can also pick a start spot.
- **Blue line:** the walkways are a graph of junctions (`nodes`) and paths (`edges`). The app snaps the visitor onto the nearest path and finds the shortest way to the chosen door with Dijkstra's algorithm. It redraws the route every half metre they move.
- **Turn hints:** the route bar names the next turn more than 30° and how far away it is, like "In 60 m, bear left". A red pill appears when the blue line is behind the visitor.
- **Minimap:** turns with the visitor, so straight ahead is always up.
- **Walls:** visitors can't walk through buildings, the fountain or the campus wall.

## Roadmap

1. **Real layout.** Trace the buildings and walkways from a satellite view and the GPS pins, and replace the sample numbers in `js/campus.js`. GPS starts working on the real campus at this step.
2. **Filming.** Walk and film every path. See [docs/capture-guide.md](docs/capture-guide.md).
3. **Realistic 3D.** Turn the footage into a Gaussian-splat scan, a photo-real 3D scene (Polycam, KIRI Engine or Postshot). Load it in place of the sample scenery with a splat renderer for three.js, which also means moving to a newer three.js. The building blocks stay as invisible walls.
4. **Launch.** Host the app on the college website or GitHub Pages, and print QR codes for the main gate and the parking area.

### Open questions for the college

- Outdoors only, or routes inside buildings too? GPS doesn't work indoors, so indoor routes need QR codes at entrances ("scan to set where you are").
- When a visitor physically walks, should their position follow GPS automatically, or only when they tap the target button (as now)?
- Labels in English only, or Tamil as well?

## What we need from the college

1. GPS pins of the main gate and the campus centre. In Google Maps, long-press the spot and copy the numbers.
2. A satellite screenshot of the whole campus from Google Maps, and a photo of the campus map board if there is one.
3. The list of places visitors look for, named as on the signboards.
4. Permission to film on campus.
5. Someone from the IT team to host the app and print the QR codes.
