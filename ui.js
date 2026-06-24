const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800];

const colorPicker   = document.getElementById('color-picker');
const hexInput      = document.getElementById('hex-input');
const paletteNameEl = document.getElementById('palette-name');
const largeTextMode = document.getElementById('large-text-mode');
const swatches      = document.querySelectorAll('.palette-grid .swatch');
const cssOutput     = document.getElementById('css-output');
const twOutput      = document.getElementById('tw-output');
const extraPalettes = document.getElementById('extra-palettes');

// ── Sync color picker ↔ hex field ──────────────────────────────
colorPicker.addEventListener('input', () => {
  hexInput.value = colorPicker.value;
  generate();  // live generation
});

hexInput.addEventListener('input', () => {
  const val = hexInput.value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(val)) { colorPicker.value = val; generate(); }
});

paletteNameEl.addEventListener('input', () => generate());
largeTextMode.addEventListener('change', () => generate());

document.getElementById('btn-generate').addEventListener('click', generate);
document.getElementById('btn-dark').addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

// ── Main generate ──────────────────────────────────────────────
function generate() {
  const hex  = hexInput.value.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;

  const name  = paletteNameEl.value.trim() || 'color';
  const large = largeTextMode.checked;
  const scale = generateScale(hex);

  renderSwatches(swatches, scale, large, '--swatch-', document.documentElement);
  renderExports(scale, name);
}

// ── Render swatches into a NodeList, setting CSS vars on a target element ──
function renderSwatches(swatchEls, scale, large, varPrefix, varTarget) {
  scale.forEach((color, i) => {
    varTarget.style.setProperty(`${varPrefix}${i}`, color);

    const swatch = swatchEls[i];
    const contrastWhite = getContrastRatio(color, '#ffffff');
    const contrastBlack = getContrastRatio(color, '#000000');
    const textColor = contrastBlack >= contrastWhite ? '#000000' : '#ffffff';

    swatch.querySelector('.swatch-step').style.color = textColor;
    swatch.querySelector('.swatch-hex').style.color  = textColor;
    swatch.querySelector('.swatch-hex').textContent  = color;
    swatch.querySelector('.copy-hint').style.color   = textColor;

    renderBadges(swatch.querySelector('.badge-row'), contrastWhite, contrastBlack, large);

    // Click to copy hex
    swatch.onclick = () => copyText(color, swatch.querySelector('.copy-hint'));
  });
}

// ── Badges ─────────────────────────────────────────────────────
function renderBadges(container, contrastWhite, contrastBlack, large) {
  const badgeW = getWcagBadge(contrastWhite, large);
  const badgeB = getWcagBadge(contrastBlack, large);
  container.innerHTML = `
    <span class="badge ${badgeW.toLowerCase()}" title="vs white: ${contrastWhite.toFixed(2)}:1">W ${badgeW}</span>
    <span class="badge ${badgeB.toLowerCase()}" title="vs black: ${contrastBlack.toFixed(2)}:1">B ${badgeB}</span>
  `;
}

// ── WCAG thresholds: normal text 4.5/7, large text 3/4.5 ───────
function getWcagBadge(ratio, large = false) {
  const aa  = large ? 3   : 4.5;
  const aaa = large ? 4.5 : 7;
  if (ratio >= aaa) return 'AAA';
  if (ratio >= aa)  return 'AA';
  return 'Fail';
}

// ── Export ─────────────────────────────────────────────────────
function renderExports(scale, name) {
  const cssLines = [':root {', ...scale.map((c, i) => `  --${name}-${STEPS[i]}: ${c};`), '}'];
  cssOutput.value = cssLines.join('\n');

  const twLines = [
    'colors: {',
    `  ${name}: {`,
    ...scale.map((c, i) => `    ${STEPS[i]}: '${c}',`),
    '  }',
    '}',
  ];
  twOutput.value = twLines.join('\n');
}

// ── Copy buttons ───────────────────────────────────────────────
document.querySelectorAll('.btn-copy').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    navigator.clipboard.writeText(target.value).then(() => flashButton(btn));
  });
});

function flashButton(btn, label = 'Copied!') {
  const original = btn.textContent;
  btn.textContent = label;
  btn.classList.add('copied');
  setTimeout(() => { btn.textContent = original; btn.classList.remove('copied'); }, 1500);
}

function copyText(text, hintEl) {
  navigator.clipboard.writeText(text).then(() => {
    const original = hintEl.textContent;
    hintEl.textContent = 'Copied!';
    setTimeout(() => { hintEl.textContent = 'Click to copy'; }, 1200);
  });
}

// ── Add extra palette ──────────────────────────────────────────
document.getElementById('btn-add-palette').addEventListener('click', addExtraPalette);

function addExtraPalette() {
  const id    = Date.now();
  const block = document.createElement('div');
  block.className = 'extra-palette';
  block.dataset.id = id;

  block.innerHTML = `
    <div class="extra-palette-header">
      <input type="color" class="ep-picker" value="#e11d48">
      <input type="text" class="ep-hex" value="#e11d48" maxlength="7" spellcheck="false">
      <input type="text" class="ep-name" value="secondary" placeholder="name" spellcheck="false">
      <button class="btn-remove" title="Remove">✕</button>
    </div>
    <section class="palette-grid">
      ${Array.from({length: 9}, (_, i) => `
        <div class="swatch">
          <div class="copy-hint">Click to copy</div>
          <span class="swatch-step">${STEPS[i]}</span>
          <span class="swatch-hex"></span>
          <div class="badge-row"></div>
        </div>`).join('')}
    </section>
  `;

  extraPalettes.appendChild(block);

  const picker   = block.querySelector('.ep-picker');
  const hexField = block.querySelector('.ep-hex');
  const epSwatches = block.querySelectorAll('.swatch');

  function generateExtra() {
    const hex = hexField.value.trim();
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    const scale = generateScale(hex);
    // Scope CSS vars to this block element so palettes don't clash
    renderSwatches(epSwatches, scale, largeTextMode.checked, '--ep-swatch-', block);
  }

  picker.addEventListener('input', () => { hexField.value = picker.value; generateExtra(); });
  hexField.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(hexField.value)) { picker.value = hexField.value; generateExtra(); }
  });
  block.querySelector('.btn-remove').addEventListener('click', () => block.remove());

  generateExtra();
}

// ── Init ────────────────────────────────────────────────────────
// Add copy-hint to primary swatches
swatches.forEach(s => {
  const hint = document.createElement('div');
  hint.className = 'copy-hint';
  hint.textContent = 'Click to copy';
  s.prepend(hint);
});

hexInput.value    = '#4f46e5';
colorPicker.value = '#4f46e5';
generate();
