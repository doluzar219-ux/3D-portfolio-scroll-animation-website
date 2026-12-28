<div align="center">

<img src="docs/images/hero-showcase.png" alt="3D Portfolio Scroll Animation Showcase" width="100%" />

<br />
<br />

# 3D Portfolio Scroll Animation

**A cinematic single-page developer portfolio where one depth-displaced 3D portrait travels seamlessly through every section as you scroll.**

Built with **React 19**, **TypeScript**, **Three.js**, **GSAP (ScrollTrigger)**, **Lenis**, **Tailwind CSS v4**, and **Vite**.

<p>
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=0a0a0a" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-0.188-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/GSAP-3.15-88CE02?style=for-the-badge&logo=greensock&logoColor=0a0a0a" alt="GSAP" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-7.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
</p>

<p>
  <a href="#-section-by-section-showcase">Showcase</a> •
  <a href="#-3d-stage--depth-pipeline">3D Architecture</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-customize-for-yourself">Customize</a> •
  <a href="#-project-structure">Project Structure</a>
</p>

</div>

---

## ✨ Overview

Instead of static images or isolated 3D embeds, this portfolio runs a **single fixed, transparent WebGL canvas (`StageCanvas`)** layered over the entire document. As the user scrolls smoothly via **Lenis**, the 3D portrait interpolates between invisible DOM `<Slot />` anchors across each section—flying toward the camera with subtle pitch/yaw/roll arcs, shifting rim-lighting and particle atmospheres, projecting live 3D anatomy callouts, and transitioning into a **144-frame procedural 3D project showreel**.

### Design System

| Token | Hex | Role |
| --- | --- | --- |
| **Matte Near-Black** | `#0a0a0a` | Primary studio backdrop & dark sections |
| **Off-White** | `#f4f4f2` | High-contrast typography & light contact surface |
| **Electric Crimson** | `#ff3b30` | Rim-light shader, hotspot markers, accents & CTAs |

* **Typography**: `Anton` (display), `Inter` (body), `JetBrains Mono` (indices & telemetry), `Caveat` (handwritten intro).
* **Single-File Production Build**: Bundled via `vite-plugin-singlefile` into a self-contained `dist/index.html` you can host anywhere.

---

## 🎬 Section-by-Section Showcase

<table>
  <tr>
    <td width="50%">
      <h4 align="center">01 · Hero Stage</h4>
      <img src="docs/images/screenshots/01-hero.png" alt="Hero Section" width="100%" />
      <p align="center"><sub>Oversized crimson display backdrop, live stats, and the 3D depth-displaced portrait centered on initial load after the preloader curtain.</sub></p>
    </td>
    <td width="50%">
      <h4 align="center">02 · About & Focus</h4>
      <img src="docs/images/screenshots/02-about.png" alt="About Section" width="100%" />
      <p align="center"><sub>The portrait glides left and rotates smoothly while engineering focus pillars reveal alongside.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h4 align="center">03 · Anatomy of a Builder</h4>
      <img src="docs/images/screenshots/03-anatomy.png" alt="Anatomy Section" width="100%" />
      <p align="center"><sub>Pinned sticky scene with 4 interactive callouts projected directly from 3D mesh surface coordinates to 2D screen space.</sub></p>
    </td>
    <td width="50%">
      <h4 align="center">04 · Macro Closeup</h4>
      <img src="docs/images/screenshots/04-closeup.png" alt="Closeup Section" width="100%" />
      <p align="center"><sub>High-contrast monochrome detail tiles paired with the crimson-lit portrait on the right stage slot.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h4 align="center">05 · 144-Frame 3D Showreel</h4>
      <img src="docs/images/screenshots/05-showreel.png" alt="Showreel Section" width="100%" />
      <p align="center"><sub>Scroll-scrubbed procedural Three.js camera fly-around (`0001 / 0144` → `0144 / 0144`) showcasing an exploded 3D UI stack.</sub></p>
    </td>
    <td width="50%">
      <h4 align="center">06 · Selected Work Gallery</h4>
      <img src="docs/images/screenshots/06-gallery.png" alt="Gallery Section" width="100%" />
      <p align="center"><sub>Crimson editorial transition framing the 5-project showcase with custom pointer cursor (`VIEW`).</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h4 align="center">07 · Project Detail Drawer</h4>
      <img src="docs/images/screenshots/07-project-drawer.png" alt="Project Drawer" width="100%" />
      <p align="center"><sub>Slide-over drawer with role, year, category, tech stack pills, live demo & repository links, and scroll-locking.</sub></p>
    </td>
    <td width="50%">
      <h4 align="center">08 · Light-Mode Contact & Footer</h4>
      <img src="docs/images/screenshots/08-contact.png" alt="Contact Section" width="100%" />
      <p align="center"><sub>Seamless background polarity shift to off-white `#f4f4f2` with topic selector pills and one-click email copy.</sub></p>
    </td>
  </tr>
</table>

---

## 🧠 3D Stage & Depth Pipeline

<div align="center">
  <img src="docs/images/depth-pipeline.jpg" alt="3D Depth Displacement Pipeline" width="100%" />
</div>

### How the Travelling Portrait Works

```mermaid
flowchart LR
    A["Lenis Smooth Scroll + GSAP ScrollTrigger"] --> B["DOM &lt;Slot /&gt; Anchors (yaw, pitch, glow, particles)"]
    B --> C["src/lib/stage.ts (easeInOutCubic + flight arc)"]
    C --> D["Subdivided Plane + Depth Map GLSL Shader"]
    D --> E["Rebuilt Normals + Crimson Rim Light &amp; Glint"]
    D --> F["3D → 2D Projected Anatomy Hotspots"]
    A --> G["src/lib/showcase.ts (144-Frame Procedural Camera)"]
```

1. **Pixel-Accurate WebGL Stage (`src/lib/stage.ts`)**: A single fixed, transparent Three.js canvas sits over the viewport where world units match CSS pixels at `z = 0` (FOV 30° camera).
2. **Slot-Driven Choreography (`<Slot />` in `src/components/ui.tsx`)**: Every section places an invisible `<Slot />` carrying `data-yaw`, `data-pitch`, `data-rot`, `data-glow`, `data-shadow`, `data-particles`, `data-dark`, `data-idle`, `data-calm`, `data-visible`, and `data-bg`. Sticky scenes (`data-stick`) lock the portrait cleanly in place.
3. **Depth-Displaced Mesh & Custom Normals**: The portrait is a finely subdivided plane displaced along `Z` by `src/assets/portrait-depth.png`. Normals are recomputed in the shader to drive a dynamic crimson rim light and specular glint.
4. **3D-to-2D Hotspot Projection**: In the *Anatomy* section (`src/components/Anatomy.tsx`), each feature (`u`, `v`) is projected from the rotated 3D surface onto screen coordinates every frame and automatically fades if facing away.
5. **Procedural 3D Showreel (`src/lib/showcase.ts`)**: Instead of a heavy video file, the Showreel scrubs through 144 quantized frames along a `CatmullRomCurve3` camera path around an exploded 3D UI slab and floating detail card.

---

## 🚀 Quick Start

### Prerequisites

* **Node.js** 18+ and **npm**
* *(Optional, only for regenerating portrait/depth assets)* **Python 3** with `pillow`, `numpy`, and `scipy`

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/doluzar219-ux/3D-portfolio-scroll-animation-website.git
cd 3D-portfolio-scroll-animation-website

# 2. Install dependencies
npm install

# 3. Start the Vite dev server
npm run dev
```

### Production Build

```bash
npm run build
```

This outputs a single self-contained `dist/index.html` (via `vite-plugin-singlefile`) that can be deployed to Vercel, Netlify, GitHub Pages, or any static host.

To preview the production build locally:

```bash
npm run preview
```

---

## 🎨 Customize for Yourself

All placeholder copy, links, and project entries live in **`src/content.ts`**:

| What to Edit | Symbol in `src/content.ts` |
| --- | --- |
| Name, role, bio, location, email, stats, tagline | `PROFILE`, `STATS` |
| GitHub, LinkedIn, X/social links | `LINKS` |
| Navigation items | `NAV` |
| Engineering focus pillars | `FOCUS` |
| Anatomy hotspots (`u`, `v` image fractions & 3D pose) | `FEATURES` |
| Macro detail captions | `MACROS` |
| Projects (title, year, stack, description, links, image) | `PROJECTS` |

### Using Your Own Portrait & Project Visuals

1. Place a front-facing portrait on a plain, light background at `raw/portrait-src.png`.
2. Place your project screenshots at `raw/p1.png` through `raw/p5.png` and a macro texture at `raw/macro.png`.
3. Install Python dependencies and run the asset pipeline:

```bash
pip install pillow numpy scipy
python3 scripts/process_assets.py
```

`scripts/process_assets.py` automatically keys out the background (preserving hair detail), decontaminates edge colors, grades the portrait to high-contrast monochrome with a crimson rim tint, generates the soft depth map (`src/assets/portrait-depth.png`), and crops the macro tiles into `src/assets/`.

> **Tip:** If your portrait's face or eyes sit at different coordinates, tweak the `u` and `v` fractions in `FEATURES` inside `src/content.ts` so the anatomy markers align accurately.

---

## 📁 Project Structure

```text
├── index.html                  # HTML entry & metadata
├── package.json                # Dependencies & Vite scripts
├── vite.config.ts              # Vite + Tailwind v4 + singlefile config
├── scripts/
│   └── process_assets.py       # Background keying, B&W grading & depth map generator
├── raw/                        # Source portrait, macro & project PNGs
├── docs/images/                # README showcase banners & section screenshots
└── src/
    ├── App.tsx                 # Root layout, Lenis init & ProjectDrawer state
    ├── content.ts              # All portfolio copy, links, hotspots & projects
    ├── index.css               # Tailwind v4 theme, fonts & grain overlay
    ├── assets/                 # Processed WebP visuals & portrait depth map
    ├── components/
    │   ├── StageCanvas.tsx     # Fixed WebGL canvas mount
    │   ├── Preloader.tsx       # Initial loading curtain
    │   ├── Cursor.tsx          # Pointer-only custom cursor
    │   ├── Hero.tsx            # Opening hero stage & stats
    │   ├── About.tsx           # Bio & focus pillars
    │   ├── Anatomy.tsx         # 3D-projected anatomy hotspots
    │   ├── Closeup.tsx         # Macro detail showcase
    │   ├── Showreel.tsx        # 144-frame procedural 3D showcase section
    │   ├── Gallery.tsx         # 5-project editorial gallery
    │   ├── ProjectDrawer.tsx   # Slide-over project details modal
    │   ├── Contact.tsx         # Topic selector & email copy
    │   ├── Footer.tsx          # Closing footer & back-to-top
    │   └── ui.tsx              # Shared Slot, Reveal & UI primitives
    └── lib/
        ├── stage.ts            # Three.js portrait stage, shaders & slot interpolation
        ├── showcase.ts         # 144-frame procedural 3D project camera showcase
        └── scroll.ts           # Lenis smooth scroll & GSAP ScrollTrigger setup
```

---

## ♿ Accessibility & UX Details

* **Reduced Motion**: Respects `prefers-reduced-motion: reduce` by disabling smooth scroll, idle floating motion, and reveal animations.
* **Adaptive Cursor**: Custom cursor activates only on fine-pointer mouse devices.
* **Responsive Layout**: Automatically adapts to a clean single-column layout on mobile viewports.

---

<div align="center">
  <sub>Built with React, Three.js, GSAP & Lenis • Stay curious. Stay building.</sub>
</div>
