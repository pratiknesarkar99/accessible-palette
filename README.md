# Accessible Color Palette Generator

A browser-based tool that generates a 9-step accessible color palette from a single seed color, with WCAG contrast ratio checking and CSS/Tailwind export.

<img width="1470" height="698" alt="image" src="https://github.com/user-attachments/assets/016d279a-1d46-41cc-86ab-c59d390f489c" />

## Features

- **Live preview** — palette updates instantly as you drag the color picker or type a hex value
- **9-step tonal scale** — steps 50–800, generated via HSL lightness math
- **WCAG contrast badges** — each swatch shows AA/AAA/Fail against both white and black
- **Large text mode** — toggle to apply relaxed WCAG thresholds (3:1 AA, 4.5:1 AAA)
- **Named palettes** — name your color to get `--brand-500` instead of `--color-500`
- **Multiple palettes** — add secondary/tertiary colors side by side
- **Click to copy hex** — click any swatch to copy its hex value
- **Export** — one-click copy of CSS custom properties or Tailwind config snippet
- **Dark mode** — full dark theme driven by CSS variable swaps

## How it works

CSS custom properties (`--swatch-0` through `--swatch-8`) are defined in `:root` and used as the `background-color` of each swatch. When you generate a palette, JavaScript calls `setProperty()` on each variable — the swatches recolor instantly without touching the stylesheet.

```js
document.documentElement.style.setProperty('--swatch-4', '#4f46e5');
```

Extra palettes scope their own CSS variables to the palette block element, so multiple palettes can coexist without clashing.

## File structure

```
accessible-palette/
├── index.html   — markup
├── style.css    — design tokens, grid, badge styles
├── color.js     — HSL math, scale generation, WCAG contrast formula
└── ui.js        — DOM wiring, CSS variable injection, export logic
```

## Usage

Open `index.html` in any modern browser — no build step required.

To deploy on GitHub Pages: push to a repo, go to **Settings → Pages**, and set the source to the `main` branch root.

## WCAG contrast thresholds

| Level | Normal text | Large text (18pt+ or 14pt bold) |
|-------|-------------|----------------------------------|
| AA    | 4.5:1       | 3:1                              |
| AAA   | 7:1         | 4.5:1                            |

Toggle "Large text thresholds" in the app to switch between these modes.
