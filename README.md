# Rekhta Learning — Urdu Language, Calligraphy & Poetry Platform

> *"Urdu is not merely a language — it is an emotion carried across centuries."*

An atmospheric, responsive EdTech web application built for the **CCW332** showcase, combining classical Urdu literature and authentic **Nastaliq** typography with modern interactive web technologies: a procedural **Web Audio API** soundscape synthesizer, **HTML5 Canvas** particle physics, a pressure-responsive **Qalam Calligraphy Studio**, and progressive offline caching.

- **Live Website:** https://saqibahmadbhat.github.io/rekhta-website/
- **Interactive Presentation Deck:** https://saqibahmadbhat.github.io/rekhta-website/presentation.html

---

## Key Features

- **Procedural Web Audio Soundscape (`js/audio-engine.js`)**
  - Real-time synthesized Raag/Tanpura drones (*Ghazal*, *Khudi*, and *Sukoon* moods) with LFO breathing filters—zero external MP3 dependencies.
  - Tactile micro-sounds for page flips, chimes, and UI interactions, plus Web Speech API recitation for couplets and vocabulary.
- **Interactive Visual & Canvas FX (`js/visual-fx.js`)**
  - High-DPI Canvas golden candlelight embers with pointer physics and `IntersectionObserver` auto-pausing.
  - **Nastaliq Qalam Calligraphy Studio**: Trace 12 core Urdu letters with velocity-sensitive reed-pen strokes in Maroon, Obsidian Ink, or Gold.
  - Dynamic SVG Bézier **Urdu Ecosystem Knowledge Graph**.
- **Emotional Storytelling & 3D Manuscript**
  - **Open the Diwan-e-Khas**: Interactive 3D cover-opening anthology with multi-page verse navigation and multi-script support (Urdu, Roman, English, Tamil).
  - **Mushaira Cinema Mode**: Opt-in fullscreen poetry theatre with synchronized couplets and ambient sound.
  - **Legends of Literature**: Interactive profiles and audio recitations for Mirza Ghalib, Allama Iqbal, Faiz Ahmed Faiz, and Mir Taqi Mir.
- **Complete EdTech Experience (`js/app.js`)**
  - SPA navigation across **Home, Courses, Course Detail, Journal/Blog, About, Contact, Offer Landing, and Student Dashboard**.
  - Live instant search, course comparison tool, AI learning path generator, 3-step Poet Personality Quiz, persisted `localStorage` XP/wishlist/notes, and a **Canvas PNG Certificate Generator**.
  - **Shab-e-Ghazal Dark Theme** + collapsible Accessibility Drawer (High Contrast, Large Text, Focus Mode, SFX toggle).

---

## Project Architecture

```text
rekhta-website/
├── index.html              # Semantic SPA shell, SEO/OpenGraph & PWA entry
├── presentation.html       # 10-slide interactive presentation deck + speaker notes
├── manifest.webmanifest    # Progressive Web App manifest
├── sw.js                   # Service Worker for offline-first asset caching
├── README.md               # Project documentation
├── css/
│   └── styles.css          # Design system tokens, dark mode & responsive breakpoints
└── js/
    ├── data.js             # Structured courses, poets, articles & bespoke SVG art
    ├── audio-engine.js     # Web Audio synthesizer & Web Speech API controller
    ├── visual-fx.js        # Particle canvas, cursor aura, SVG graph & Qalam pad
    └── app.js              # SPA router, state store, quiz, search & PNG certificates
```

---

## Running Locally

Because scripts load cleanly without requiring a bundler, you can run any static server—or open `index.html` directly:

```bash
git clone https://github.com/SaqibAhmadBhat/rekhta-website.git
cd rekhta-website
python3 -m http.server 8080
```

Then open:
- Main app: `http://localhost:8080/`
- Presentation deck: `http://localhost:8080/presentation.html`

---

## Author

**Saqib Ahmad Bhat**  
GitHub: [@SaqibAhmadBhat](https://github.com/SaqibAhmadBhat)
