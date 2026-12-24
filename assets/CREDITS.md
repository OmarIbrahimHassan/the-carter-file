# Third-party material in the game

Everything here may be used, changed and shipped in a commercial or internal product. Keep this file with the game.

| What | Files | Source | Licence |
|---|---|---|---|
| People and their movement (12 characters, 21 motion-captured clips), converted to GLB, textures resized | `assets/people/` | Microsoft Rocketbox Avatar Library, github.com/microsoft/Microsoft-Rocketbox | MIT |
| 3D engine | `vendor/three.module.js`, `GLTFLoader.js`, `SkeletonUtils.js`, `BufferGeometryUtils.js` | three.js r147 | MIT (`vendor/three.LICENSE`) |
| Model decompression | `vendor/meshopt_decoder.js` | meshoptimizer by Arseny Kapoulkine | MIT |
| Text font | `assets/fonts/ibm-plex-sans-*` | IBM Plex Sans | SIL Open Font License 1.1 |
| Portal heading font | `assets/fonts/special-elite-*` | Special Elite, Astigmatic | Apache License 2.0 |
| Portal data library | `vendor/supabase-2.120.0.js` | supabase-js 2.120.0 (npm) | MIT (`vendor/supabase.LICENSE`) |
| Handwriting font | `assets/fonts/caveat-*` | Caveat, Impallari Type | SIL Open Font License 1.1 |

Made for this game, no third-party source: every room, piece of furniture, plant, sign and document (`js/`), all surface textures (`assets/tex`, drawn by `tools/textures.mjs`), all lighting (`assets/bake`, computed by `tools/bake.mjs`), the photos and portraits (`assets/photos`, rendered from the characters above), and all sound and music (generated live in `js/audio.js`).

The characters are generic library people. None is modelled on a real person or an existing character.

## Microsoft Rocketbox licence

MIT License. Copyright (c) 2020 Microsoft Corporation.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
