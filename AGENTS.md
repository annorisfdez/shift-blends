# SHIFT. Multi-Agent Architecture (Token-Efficient Workflow)

This project was built using specialized, single-responsibility subagents designed to minimize token consumption by avoiding duplicate file reads, redundant exploration, and bloated prompts.

## Agent Roster & Responsibilities

1. **Site Visual Inspector (`browser`, model: `flash`)**
   - Performs a single-pass visual + DOM + computed-style audit of the reference site and captures viewport screenshots.
   - Outputs a compact structured specification so no downstream agent needs to browse or re-inspect.

2. **Design System Stylist (`design-system-stylist`, model: `flash`)**
   - Owns `src/styles/tokens.css`, `src/styles/main.css`, and `src/styles/overlays.css`.
   - Builds the exact typography, color tokens, responsive layout, sticky stage, editorial chapters, catalog grid, about section, footer, and slide-over drawers against the fixed `index.html` contract.

3. **Three.js Stage Engineer (`three-stage-engineer`, model: `flash`)**
   - Owns `src/three/pouchTexture.js` and `src/three/stageEngine.js`.
   - Generates 2K canvas PBR packaging textures for all 4 `SHIFT.` blends, renders the interactive 3D stand-up pouch, silk waves (`#waves`), foreground depth elements (`#fg`), orbiting botanical notes, 360° drag inspection, 3D hotspot screen projection, and offscreen 3/4 thumbnails.

4. **Interactive UI & Commerce Engineer (`interactive-ui-engineer`, model: `flash`)**
   - Owns `src/ui/scrollChoreography.js` and `src/ui/commerceController.js`.
   - Wires Lenis smooth scroll, 5-chapter + 2-break scroll timeline, mode switching with color-flood wipe, dropdown switcher, product detail drawer, cart state, toast notifications, and 3-step demo checkout.

5. **Editorial Visual Artists (`image-generator`, parallel)**
   - Generate studio-lit editorial photography for Break 1 (botanical notes) and Break 2 (campaign shots) matching each blend's exact lighting and composition.

6. **Visual QA Verifier (`browser`, model: `flash`)**
   - Opens the local build, verifies zero console errors, inspects every chapter, switches blends, tests 360° rotation, drawers, cart, and demo checkout, and captures verification screenshots.
