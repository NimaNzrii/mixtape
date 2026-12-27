# Muscle Mixtape

30 seconds, 1080 × 1920, 60 fps. Original 144 BPM synth track. Each quarter note lasts 25 frames. There are 29 reps. The first contact lands at frame 50.

## Live preview
Use Node 22+, Python 3 and a WebGL2 browser. Run npm ci in this folder, then python -m http.server 8112 --bind 127.0.0.1 and open http://127.0.0.1:8112. Click the canvas to start or replay. Web Audio drives the playhead. A slow GPU can skip preview frames.

## Rebuild
On Linux with DejaVu Sans, Bash and FFmpeg with libx264, run bash encode.sh to encode from the included cache. The encoder pipes 1800 full-size frames to FFmpeg. A different font or platform may affect typography.

To change the music and cues, edit score.py and run python score.py after installing numpy and scipy. It rebuilds both track.wav and beatmap.json. Each cue has a hit frame, a lane (0 left, 1 down, 2 right, 3 wide) and a hold length in frames. Leave 50 frames between one release and the next hit. Changes to JSON alone won't change the prerecorded audio.

To change the mesh, shader, IK or hair animation, edit scene.js. Install Playwright with python -m pip install playwright and python -m playwright install chromium. Run python render.py bake to regenerate the poses and Runner.glb, then bash encode.sh. Optionally set CHROMIUM to a local Chromium executable. The renderer serves the project on localhost port 8213 during baking.

## Asset notes
Runner.glb carries baked transforms with standard materials. The custom toon shader and expanded-backface lines live in scene.js. The procedural rig uses rigid parts parented to bones with analytic two-segment arm IK. It has no painted skin weights or simulated fabric. The ponytail motion is procedural. The browser and GLB use continuous time. For offline encoding export.mjs reuses rendered RGBA cycles with a fixed bottom pose for holds and a retimed wide transition. art.mjs draws the 2.5D hallway, floor lighting, simplified reflection, and rhythm HUD on Canvas 2D. There is no interactive scoring.

Visual direction informed by two user-provided references. Independent implementation inspired by the public Three.js cel-shading and layering recipe at https://code2film.com/film/x63-studiomasaka-studiomasakaki-977959 by @studiomasakaki.
