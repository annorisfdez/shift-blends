<div align="center">
  <h1>SHIFT. — Clarity Shift Botanical 3D Storefront</h1>

  <p>
    <strong>An interactive 3D botanical drink brand concept by Kinetik Lab featuring four daily functional blends, real-time Three.js packaging pouches, dynamic theme transitions, Lenis smooth scroll, and a working demo shopping cart.</strong>
  </p>

  <p>
    <a href="https://annorisfdez.github.io/shift-blends/">
      <img src="https://img.shields.io/badge/Live%20Demo-annorisfdez.github.io%2Fshift--blends-1E4BE6?style=for-the-badge&labelColor=0F172A" alt="Live Demo" />
    </a>
    &nbsp;
    <a href="https://github.com/annorisfdez/shift-blends">
      <img src="https://img.shields.io/badge/GitHub-annorisfdez%2Fshift--blends-F5F1E8?style=for-the-badge&labelColor=0F172A" alt="GitHub Repository" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Three.js-3D%20Pouches-0F172A?style=for-the-badge&logo=threedotjs&logoColor=FFFFFF" alt="Three.js" />
    <img src="https://img.shields.io/badge/Vite-6-1E4BE6?style=for-the-badge&logo=vite&logoColor=FFFFFF" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Lenis-Smooth%20Scroll-0F766E?style=for-the-badge&logoColor=FFFFFF" alt="Lenis" />
    <img src="https://img.shields.io/badge/JavaScript-ES2020-0F172A?style=for-the-badge&logo=javascript&logoColor=F7DF1E" alt="JavaScript" />
    <img src="https://img.shields.io/badge/GitHub%20Pages-Live-1E4BE6?style=for-the-badge&labelColor=0F172A" alt="GitHub Pages" />
  </p>
</div>

---

<div align="center">
  <a href="https://annorisfdez.github.io/shift-blends/">
    <img src="./shift-blends-demo.gif" alt="SHIFT. botanical blends interactive 3D storefront preview" width="100%" />
  </a>
  <br />
  <sub><em>Live 3D storefront preview — <a href="https://annorisfdez.github.io/shift-blends/">explore all four blends</a>.</em></sub>
</div>

---

## What It Does

**SHIFT.** is a fictional botanical beverage brand and interactive 3D e-commerce concept by Kinetik Lab *(demo only — nothing is sold)*. It presents four functional daily blends—**Clarity Shift**, **Spark Shift**, **Drift Shift**, and **Flow Shift**—using a real-time **Three.js** stage (`src/three/stageEngine.js`) with procedurally textured 3D packaging pouches (`src/three/pouchTexture.js`), dynamic CSS variable theme morphing, scroll choreography, and a client-side commerce drawer supporting **Loose Blend** and **Travel Sticks** formats.

---

## What Problem It Solves

Direct-to-consumer product pages often feel like generic static templates where changing flavors only swaps a JPEG thumbnail. **SHIFT.** shows how **real-time 3D packaging**, **smooth palette transitions**, and **editorial ingredient storytelling** can make every SKU feel distinct, tactile, and responsive right inside the browser.

---

## Who It's For

- **DTC wellness and consumer brands** looking for a high-craft interactive storefront reference.
- **Creative frontend engineers** exploring **Three.js procedural canvas textures**, scroll-linked 3D staging, and CSS token theming.
- **Product designers** prototyping multi-SKU flavor switchers, format toggles, and slide-out cart drawers.

---

## Key Features

- **Real-Time 3D Pouch Stage (`src/three/stageEngine.js`):** Renders dynamic Three.js packaging with smooth interpolation across scroll progress and blend switches.
- **Procedural Pouch Textures (`src/three/pouchTexture.js`):** Generates crisp high-resolution labels, typography, and color washes dynamically onto canvas textures—no bulky static GLB downloads required.
- **Four Distinct Blend Themes (`src/data/blends.js`):** Switching between **Clarity Shift**, **Spark Shift**, **Drift Shift**, and **Flow Shift** instantly updates CSS custom properties (`--brand`, `--wash`, `--sw1`, `--st0`, `--warm0`) across the entire interface.
- **Dual Format Selector & Cart Drawer (`src/ui/commerceController.js`):** Supports switching between **Loose Blend** (`30 scoops`) and **Travel Sticks** (`15 single-serve sachets`) with dynamic pricing, quantity controls, and a `$75` free-shipping progress bar.
- **Lenis Scroll Choreography (`src/ui/scrollChoreography.js`):** Ties inertial scrolling seamlessly to 3D rotations, silk-wash gradients, and editorial storytelling bands.
- **Editorial Campaign & Botanical Notes Imagery:** Pairs each blend with bespoke campaign photography and ingredient note plates in `public/images/`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **3D Engine** | Three.js 0.170 + procedural Canvas 2D pouch textures |
| **Build Tool** | Vite 6 (`base: './'`, target `es2020`) |
| **Smooth Scrolling** | Lenis 1.1 |
| **Architecture** | Modular vanilla JS (`data/`, `three/`, `ui/`, `styles/`) |
| **Design System** | CSS custom property tokens (`src/styles/tokens.css`, `overlays.css`, `main.css`) |
| **Hosting** | GitHub Pages (zero-backend static demo) |

---

## Live Demo

Explore the live 3D demo storefront here: **[https://annorisfdez.github.io/shift-blends/](https://annorisfdez.github.io/shift-blends/)**

**What to try:**
1. Switch between **Clarity**, **Spark**, **Drift**, and **Flow** to see the **3D pouch** and full-page color palette morph simultaneously.
2. Scroll through the storefront to experience **scroll-choreographed 3D rotations** synchronized with **Lenis** momentum.
3. Toggle between **Loose Blend** and **Travel Sticks**, add pouches to your bag, and watch the **$75 free-shipping threshold** update live in the cart drawer.

---

## How to Install & Run Locally

### Option 1 — Run locally with Bun (matches `bun.lock`)

```bash
git clone https://github.com/annorisfdez/shift-blends.git
cd shift-blends
bun install
bun run dev
```

### Option 2 — Run locally with npm

```bash
git clone https://github.com/annorisfdez/shift-blends.git
cd shift-blends
npm install
npm run dev
```

Open `http://localhost:5173` in your browser (configured with `--port 5173 --host`). To inspect the production build, run `bun run build && bun run preview` (port `4173`).

---

## Key Screenshots

### Live 3D Storefront Walkthrough

| Desktop Hero — Clarity Shift (`1440×900`) | Editorial Storytelling & Blend Details |
| :---: | :---: |
| <img src="./assets/showcase/01-hero.png" alt="SHIFT. Clarity Shift desktop hero" width="420" /> | <img src="./assets/showcase/02-mid-top.png" alt="SHIFT. blend storytelling section" width="420" /> |

| Functional Blends & Botanical Notes | Footer & Commerce Controls |
| :---: | :---: |
| <img src="./assets/showcase/03-mid-bottom.png" alt="SHIFT. botanical notes section" width="420" /> | <img src="./assets/showcase/04-footer.png" alt="SHIFT. footer layout" width="420" /> |

<div align="center">
  <p><strong>Mobile View (<code>390×844</code>)</strong></p>
  <img src="./assets/showcase/05-mobile.png" alt="SHIFT. mobile view" width="280" />
</div>

### Four Botanical Blends — Campaign & Tasting Notes

| Clarity Shift | Spark Shift | Drift Shift | Flow Shift |
| :---: | :---: | :---: | :---: |
| <img src="./public/images/clarity-campaign.jpg" alt="Clarity Shift campaign" width="190" /> | <img src="./public/images/spark-campaign.jpg" alt="Spark Shift campaign" width="190" /> | <img src="./public/images/drift-campaign.jpg" alt="Drift Shift campaign" width="190" /> | <img src="./public/images/flow-campaign.jpg" alt="Flow Shift campaign" width="190" /> |
| <img src="./public/images/clarity-notes.jpg" alt="Clarity Shift notes" width="190" /> | <img src="./public/images/spark-notes.jpg" alt="Spark Shift notes" width="190" /> | <img src="./public/images/drift-notes.jpg" alt="Drift Shift notes" width="190" /> | <img src="./public/images/flow-notes.jpg" alt="Flow Shift notes" width="190" /> |

---

## What I Learned Building It

- **Procedural textures vs. heavy 3D assets:** Generating crisp packaging labels via Canvas 2D and mapping them onto Three.js meshes keeps initial payload tiny while making multi-SKU theming effortless.
- **Unified CSS token theming:** Driving backgrounds, borders, washes, and accent ink from a compact per-blend token dictionary eliminates duplicate theme stylesheets.
- **Scroll-synced 3D staging:** Combining smooth interpolation helpers (`clamp`, `lerp`, `smoothstep`) with **Lenis** prevents jarring frame jumps during rapid trackpad scrolling.
- **Clean state separation:** Keeping product catalog data, WebGL staging, scroll choreography, and cart UI inside dedicated modules (`data/`, `three/`, `ui/`) makes iteration painless.

---

## Project Status & Future Improvements

**Current status:** Live, responsive concept storefront deployed on GitHub Pages with working 3D packaging transitions and interactive client-side bag drawer *(fictional brand — no real transactions)*.

**Planned improvements:**
- Interactive **bundle builder** allowing visitors to combine all four daily blends into a discounted starter kit.
- **Drag-to-spin inspection mode** on the hero 3D pouch with subtle inertia rebound.
- Dedicated **ingredient breakdown modal** with sourcing cards and nutritional tables.
- **`localStorage` cart persistence** and keyboard-trapped focus management inside slide-out overlays.
