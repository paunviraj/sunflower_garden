# Midnight Sunflowers 🌻

A 20-second sunflower garden and portrait in JavaScript and Canvas 2D.

## Play offline

Extract the ZIP and double-click **index.html**. Keep the files together. The animation starts automatically, loops, and adapts to the window. Tap or click for sound.

| Control | Action |
| --- | --- |
| Space | Pause or resume |
| R | Replay from the start |
| M | Toggle the soundtrack |
| Drag left or right | Scrub through the animation |
| Drag up or down, or use the mouse wheel | Zoom at the pointer |
| 0 | Reset zoom |
| Left or right arrow | Jump one second |
| Shift and an arrow | Step 1/30 second while paused |
| O or drop an image | Try a local portrait |
| Escape | Restore the supplied portrait |

A close, centred headshot works best for a new image. It stays on your device. The custom mode uses an oval crop, while the original uses a hand-traced outline. The default scene loads a set of flower positions and colours. The original portrait file is excluded. The resulting arrangement still depicts the same person.

## How the scene works

- **0–2.8 s** · An overhead view establishes a heart of 3,273 sunflowers. The camera descends toward the centre of the field.
- **2.8–8.3 s** · Follow the blue butterfly through the moonlit aisle. Pin lights pass across petals and the butterfly touches down on the tallest bloom.
- **8.3–13 s** · The flowers spiral into a second heart, then settle into the portrait. There are 6,655 separate blossoms in the supplied portrait. Dark seed discs, overlapping petals and individual colour variations keep them visible. The smallest blooms follow the closed eyelids and smile.
- **13–20 s** · The flowers open in a wave. A butterfly approaches the earring, the sunflowers turn inward and two lights meet above the portrait.

Only a replacement photo is read on an offscreen canvas. The visible portrait is drawn from flower sprites. The HTML caches a layer of the settled flowers to reduce work on phones. The video animates every flower throughout.

## Render the vertical reel

Use Node.js 20 or later, npm, and FFmpeg with libx264 on your PATH. Open a terminal in this folder and run the commands below. The initial npm install needs an internet connection.

```sh
npm install
npm run render
```

The export creates **Midnight_Sunflowers.mp4** at 1080 × 1920, 30 fps with stereo audio. Rendering may take several minutes. The exporter protects existing output files. To use a new name or photo, run either command.

```sh
node export.cjs --out AnotherTake.mp4
node export.cjs --photo myphoto.jpg --out MyGarden.mp4
```

The reel includes the animated editor, captions and emoji. The offline HTML shows the clean animation. For matching type, install Liberation Serif, Liberation Sans, DejaVu Sans Mono and Noto Color Emoji. Fonts and emoji can vary by operating system.

## Editing guide

- **reel.js** handles the video text, simulated typing, timing and framing. Search for “SUN” to change the comment prompt.
- **garden.js** places the field and animates the camera and butterflies.
- **botany.js** builds the flower, wing, glow and drawing tools.
- **portrait.js** defines the silhouette, flower sizes, colour sampling, heart and movement.
- **main.js** handles browser playback, audio and interaction.
- **blooms.js** has one row per sunflower in the portrait. **textures.js** embeds the flower and butterfly textures for the browser. The Node renderer also reads the two PNG textures on disk.
- **strings.m4a** is the instrumental from the previous garden reel.

The sunflower and butterfly textures use generated artwork. The moon, mountains, sky and light effects are drawn in code. JavaScript controls the layout, petal and wing motion, camera, lighting and portrait assembly. The positions and colours were sampled from the third image supplied for this project.

Inspired by [Floating Flower Garden by @arpita_techai](https://github.com/Argupta99/creative-code-reels/tree/main/floating-flower-garden).
