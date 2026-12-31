# A Night to Remember

A five-chapter New Year greeting from Samir. Start at the moonlit lake, open a letter, read the three lanterns, swipe through the prints and set off fireworks. Tap the stars at the bottom to revisit a chapter. The left and right keys change chapters and Home returns to the opening.

## Personalize

Edit [public/greeting.json](public/greeting.json). The current recipient is `[HER_NAME]`, the four photo slots are grey and the writing is sample copy for Samir to review. The page reads this file at runtime. An already built copy has the same file in `dist/greeting.json`.

- Set `from`, `to`, `year`, the paragraphs in `letter` and the last line in `finale`.
- Each of the three lanterns has a title and a short promise.
- Add or remove memories as needed. Keep at least one. Each print takes a caption, descriptive alt text and an image path. Empty or unavailable images fall back to grey.
- For a private personalized build, put the approved photos in `public/photos/` and set paths such as `photos/lake.webp`. Square or centrally framed photos work best.

**This source repo is public.** Keep private photos and personal writing out of public Git history. For a private delivery, change the files in a local copy or directly in the built folder and use hosting with access controls. A hidden URL and a robots tag do not protect personal content.

## Run and build

Use Node.js 22.12+ or 24 with npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Serve the contents of `dist/` on a static host. Relative paths work in a project subdirectory. Open the page over HTTP so the JSON request can load. No backend, API keys or third-party runtime services are needed.

## Rendering notes

- The sky, terrain, pine trees, windows, boat and reflected landscape are generated at the current aspect ratio. Local slope and elevation control the ridgeline shading. Wave displacement breaks up the lake reflection.
- Three.js builds the near lanterns from a displaced paper mesh, rim geometry and a generated fibre texture. Rough PBR surfaces use a procedurally created HDR panorama, filtered environment lighting and directional shadow mapping.
- The small lanterns use GPU instancing. A short ray march through each lantern’s local mist volume adds scattered light. GPU points animate the airborne sparks and fireworks. The lake gets a separate animated reflection pass.
- The Canvas 2D scene appears first, stays available without WebGL2 and takes over on context loss. The 3D layer adapts resolution independently. Reduced motion suppresses continuous motion and bursts.
- The waveform toggles synthesized lake wash, paper rustles and distant firework effects. Audio starts off. No recorded music, stock images, external model downloads or trackers are used.
- React handles the current chapter and GSAP animates the reveals. Cormorant Garamond, Pinyon Script and DM Sans are bundled from Fontsource.
