// Hex <-> HSL conversions and palette math

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => Math.round((l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))) * 255);
  return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('');
}

// Generate a 9-step tonal scale (50–900) from a seed hex color
function generateScale(hex) {
  const [h, s] = hexToHsl(hex);
  // Lightness steps: 95 → 15 (light to dark)
  const lightnesses = [95, 85, 75, 62, 50, 40, 30, 20, 12];
  // Slightly desaturate the extremes for a natural look
  const saturations = [
    Math.min(s * 0.4, 40),
    Math.min(s * 0.6, 60),
    Math.min(s * 0.8, 80),
    Math.min(s * 0.9, 90),
    s,
    Math.min(s * 1.05, 100),
    Math.min(s * 1.0, 100),
    Math.min(s * 0.9, 100),
    Math.min(s * 0.7, 100),
  ];
  return lightnesses.map((l, i) => hslToHex(h, saturations[i], l));
}

// WCAG relative luminance for a hex color
function relativeLuminance(hex) {
  const channels = [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  ];
  return channels
    .map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
    .reduce((acc, c, i) => acc + c * [0.2126, 0.7152, 0.0722][i], 0);
}

// WCAG contrast ratio between two hex colors
function getContrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker  = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Returns 'AAA', 'AA', or 'Fail' for normal text (4.5 AA, 7 AAA)
function getWcagBadge(ratio) {
  if (ratio >= 7)   return 'AAA';
  if (ratio >= 4.5) return 'AA';
  return 'Fail';
}
