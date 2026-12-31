# A Night to Remember

A scroll-controlled New Year greeting from Samir. Fireworks launch over the lake as the year appears. A heart lantern rises, a letter opens, and each rocket carries one wish. Three promises, a hot chocolate toast and a stack of prints lead back to the boat for midnight.

Scroll in either direction or tap **Scroll down slowly** for the next scene. The left and right arrow keys move between scenes. Tap the sky for extra fireworks. **From Samir** and **Replay** take you back to the beginning. The speaker turns on an original instrumental and sound effects.

## Message and photographs

[public/greeting.json](public/greeting.json) contains the names, the greeting, the two paragraphs, Samir’s closing line and the four photo captions. The page loads it at runtime. The two paper sheets have independent scroll positions so the reader can stop on either page. The original message spelling and emojis are intentional.

Use the two entries in `letter` for the body paragraphs. The first page uses `salutation` and the second page uses `to`, `finale` and `from`. Each of the three rockets gets a wish, each promise has a title and text, and each memory takes a photo, caption and alt text. The prints use a centred square crop.

**This source repository is public.** The personal message and the photos in `public/photos/` are publicly visible. Take care when adding further personal information.

## Run and build

Use Node.js 22.12+ or 24 with npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

For a Pages build, set the build command to `npm run build` and the output directory to `dist`. Serve the contents of `dist/` on a static host. Relative paths work in a project subdirectory. Open the page over HTTP so the JSON request can load. The site needs no backend or API keys.

## Rendering

- React handles the controls. GSAP ScrollTrigger maps native scroll position onto the sequence in `src/story/`. A pause completes only the active text or print reveal. The sky, flames and sparks use their own clock.
- The sky, terrain, pine trees, windows, boat and reflections are generated at the current aspect ratio. Local slope and elevation control ridgeline shading. Wave displacement breaks up the reflected landscape.
- Three.js builds the near lanterns from a displaced paper mesh, rim geometry and a generated fibre texture. Rough PBR surfaces use a procedural HDR panorama, filtered environment lighting and directional shadow mapping.
- The small lanterns use GPU instancing. A short ray march through the lanterns’ local mist volumes adds scattered light. GPU particles animate embers and accent bursts.
- Canvas 2D handles the animated typography, paper objects, print stack, confetti and recurring fireworks on every device. It also provides the lanterns until WebGL2 initializes or when the context is unavailable. Reduced motion suppresses continuous movement by default. A screen-reader transcript follows the controls.
- The 60-second instrumental loops locally with synthesized paper, lake and firework effects. Sound starts off. Cormorant Garamond, Pinyon Script and DM Sans are bundled from Fontsource. The project uses no stock models or remote media.
