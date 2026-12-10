# Filming guide for the 3D scan

The app shows the campus at eye level, and with the joystick a visitor can turn and look in any direction. So every path has to be filmed looking in every direction. Parts that nobody filmed show up blurry or broken in the scan.

## Before you start

- **Get the college's permission** to film on campus.
- **Pick the time:** early morning or a holiday, when few people are around. People and vehicles that move during filming leave ghost marks in the scan. A cloudy day is best, because harsh shadows and bright sun make it worse.
- **Plan the zones:** the whole campus is too big for one scan. Split it into zones, for example the gate area, the main road, the quad, and each block with the paths around it. Let neighbouring zones overlap by about 10 m.
- **Install a GPS tracker app** that records a GPX file, and keep it running during every walk. The track shows exactly where the walkways are, for the blue line.

## Camera settings

- Record in 4K at 30 frames per second.
- Lock the focus and exposure if the camera app allows it, so the brightness doesn't jump.
- Clean the lens.

## How to walk

**With a 360° camera (best):** hold it on a stick above your head and walk each path once. It films every direction at the same time.

**With a phone:** walk each path three times:
1. Looking straight ahead.
2. Turned about 45° to the left.
3. Turned about 45° to the right.

For every walk:
- Hold the camera at chest height and walk slowly. Don't swing the camera or turn quickly.
- Walk each path in both directions.
- Walk once all the way around each building, about 3 to 5 m from the wall.
- At each building entrance, stop and turn slowly on the spot, so the entrance is filmed from all sides.
- At each junction, also turn slowly on the spot.

## A drone is optional

The app's view stays at eye level, so roofs hardly show. If you have a drone and permission to fly it, one slow circle around each building at about 30 m, with the camera tilted down 45°, helps join the zones together.

## After filming

- Name each video by its zone and walk, for example `quad-path-left.mp4`.
- Keep the GPX tracks with the videos.
- Turn each zone into a Gaussian-splat scan with Polycam, KIRI Engine, or Postshot on a laptop with an NVIDIA graphics card. Export it as `.ply` or `.spz`.
- Videos are too big for GitHub. Keep them on Google Drive and put only the exported scans in this repository, using Git LFS if a file is over 100 MB.
