---
name: scrollytelling-web-dev
description: Quality standards, architecture, motion choreography, and visual verification workflow for building whimsical, editorial, 2.5D scrollytelling web applications and portfolios. Use whenever designing, building, auditing, or polishing scroll-driven storytelling websites, interactive hero vehicles/mascots, cloud or curtain scene wipes, or expressive flat editorial web experiences.
---

# Scrollytelling Web Development Standards

Build scroll-driven websites that feel like living, tactile picture books rather than generic SaaS landing pages or boxed-card templates. Every visual, typographic, and motion choice must serve narrative flow and effortless readability.

---

## 1. Visual Direction & Typography Standards

### Anti-Slop Typography
- **Never** default to overused AI hero or developer fonts: ban `JetBrains Mono`, generic `monospace`, `Plus Jakarta Sans`, `Inter`, and `Space Grotesk` unless the user explicitly asks for them.
- Pair an expressive editorial display serif (e.g., `Fraunces`, `Instrument Serif`, `Playfair Display`) with a warm humanist sans-serif (e.g., `Alegreya Sans`, `Source Sans 3`, `DM Sans`).
- Self-host fonts (e.g., `@fontsource-variable/*`) and enforce typography hygiene with an automated `npm run audit:fonts` script in CI/CD.

### Editorial Unboxed Composition
- **Avoid generic boxed centered cards** as the default layout. Favor open-sky editorial spreads, asymmetric grids, tilted framed photography, continuous dual-row marquees, and alternating high-contrast tilted panels (deep charcoal `#18181A` vs. crisp white `#FFFFFF`).
- **Flat solid color fields over muddy gradients**: Use curated flat pastel and ink-charcoal backdrops with crisp hairlines and high contrast (`>= 4.5:1` for body text).
- **Ultra-minimal chrome**: Keep navigation whisper-quiet — a centered brand wordmark, unlabeled right-edge pagination dots, and icon-only action buttons (zero redundant labels or HUD clutter).
- **Strict copy fidelity**: When adapting client portfolios or decks, preserve the client's verbatim wording unless explicitly asked to rewrite.

---

## 2. The 6-Layer Z-Sandwich Architecture

Separate flat backdrops, ambient world art, the 2.5D hero rig, readable content, foreground wipes, and minimal chrome into strict z-layers so motion never obscures reading:

| Layer | `z-index` | Responsibility |
| :--- | :--- | :--- |
| **1. Backdrop Stage** | `1` | Flat solid section color fields (`clip-path` synced during wipes). |
| **2. Ambient 2D World** | `6` | Flat 2D canvas for floating balloons, drifting petals, stars, wind speed-lines, contrails, and soft bottom-corner clouds. |
| **3. 2.5D Hero Rig** | `10` (reading) / `30` (wipe only) | Orthographic Three.js cel-shaded hero vehicle/mascot (2-tone `MeshToonMaterial` + `BackSide` `#181413` ink outlines) and optional 3D centerpiece dioramas (e.g., rotating globe). |
| **4. Editorial Content & Co-Stars** | `18` | Transparent DOM chapters, typography, framed photos, and interactive SVG Story Co-Stars. |
| **5. Foreground Wipe Curtain** | `26` | Pixel-exact unified 2D cloud/curtain silhouette drawn strictly during active wipes, behind the `z:30` hero. |
| **6. Minimal Chrome** | `40` | Centered wordmark and unlabeled right-edge section dots. |

---

## 3. Zero-Glitch Motion & Wipe Choreography

### Orthographic 2.5D Orientation (Never Lopsided)
- Use an **orthographic camera** for 2.5D cel-shaded vehicles/mascots so wings and silhouettes never distort or skew across screen edges.
- Compute orientation with an explicit orthonormal basis (`Matrix4.makeBasis(forward, trueUp, right)`) rather than ad-hoc Euler angles, which gimbal-lock or tilt lopsidedly on diagonal sweeps.

### C⁰-Continuous Flight Chaining (Zero Corner-Magneting)
- Every section's cruise arc **must end on the launch side** of its upcoming wipe direction.
- When transitioning from **Cruise → Follow-Cam PoV → Wipe**, guarantee position continuity:
  - `pos(followT = 0) === pos(cruiseT = 1)`
  - `pos(wipeT = 0) === pos(followT = 1)`
- During **Wing-to-Wing Follow-Cam PoV** (select hero transitions), zoom the orthographic camera smoothly (`1.0× → ~1.34×`), pan outgoing typography opposite the travel vector, and stream rushing 2D wind speed-lines before triggering the wipe.
- During the **Wipe**, surge straight forward along the travel normal `(nx, -ny)` from the hero's exact current coordinates — never snap back to a corner.

### Complementary Half-Plane Clipping (Zero Double-Exposed Text)
- Because `Layer 4` (editorial content) is transparent over `Layer 1` (backdrops), compute **both** `incomingClipPath` (behind the cloud wall) and `outgoingClipPath` (ahead of the cloud wall) from a single shared `computeWipeGeometry()` function.
- Never clip only the incoming layer; clipping both halves guarantees outgoing and incoming text never overlap on any pixel.

### Unified 2D Cloud Silhouettes
- Render 2D cloud curtains and corner clouds in **two passes**:
  1. Pass 1: Stroke all outer circle perimeters (`lineWidth: 2–3px`) to form the outer contour.
  2. Pass 2: Fill all circles solid to completely erase internal overlap lines, producing a crisp storybook silhouette.

### Smooth Scroll Settle Threshold
- When smoothing scroll progress exponentially (`p += (target - p) * dt * k`), treat the final section as settled once `p >= MAX_PROGRESS - 0.015` (clearing `isWiping` and enabling `.is-active` pointer events) so the final chapter's buttons and links are never occluded by a lingering `wipeT ≈ 0.999` state.

---

## 4. Readability & Behind-Text Auto-Fade

- Route section cruise arcs through **open upper or lower sky lanes** clear of dense body copy and headlines.
- Keep the 2.5D hero strictly **behind text (`z:10`)** while reading; elevate it to `z:30` **only** during active cloud-curtain wipes.
- Add a smooth proximity-based **auto-fade (`opacity: ~0.24`, ~300ms ease)** whenever the hero briefly crosses behind dense reading copy on content-heavy chapters, snapping back to `1.0` in open sky, Follow-Cam, 3D dioramas, and wipes.

---

## 5. Interactive Story Co-Stars (Not Passive Decorations)

When adding illustrated characters to make a scrollytelling site feel alive:
- **Avoid** tiny passive stick-figure doodles tucked into the bottom background canvas.
- Build crisp **inline SVG co-star components (`~110–150px`)** in a cohesive flat ink-and-pastel style (`2.4px` `#181413` strokes, expressive hair/eyes/props, zero gradients, zero speech-bubble text).
- **Integrate physically with the layout**: perch characters on card top borders with dangling legs, seat them atop tilted portrait frames, place them beside headlines, or stand them on cloud banks — automatically inheriting wipe `clip-path` and Follow-Cam pan.
- **Make them reactive**:
  - Run a lightweight `requestAnimationFrame` rig that turns heads and shifts pupils toward the live 2.5D hero vehicle (or toward the visitor's cursor on hover).
  - Animate scarves, hair, and waving arms faster during Follow-Cam slipstreams and wipes.
  - Trigger a springy bounce and zero-text SVG prop burst on click (confetti, sparks, camera flash + hearts, steam swirls, ROI arrows, or triggering a hero vehicle stunt).
- **Curate pacing**: Place co-stars on signature chapters and leave centerpiece 3D/data chapters clean so the cast feels intentional rather than cluttered.

---

## 6. Mandatory Quality & Visual Verification Gate

Before committing or deploying any scrollytelling build:
1. Run `npm run audit:fonts && npm run typecheck && npm run build` and require exit code `0`.
2. Preview the built `dist/` bundle in a real browser at desktop resolution (`1280×712+`) and inspect screenshots directly:
   - **Zero** console or WebGL errors.
   - **Zero** double-exposed text or 3D diorama bleed during mid-wipe frames.
   - **Zero** unreadable headlines/body copy obscured by the hero vehicle.
   - **Zero** clipped or text-overlapping co-stars, and **100% clickable** interactive elements on every section (especially the final section).
3. Keep `base: './'` (or portable relative asset paths) so the built bundle deploys cleanly to any static host, Cloud Run, Cloudflare Pages, Vercel, or custom domain.
