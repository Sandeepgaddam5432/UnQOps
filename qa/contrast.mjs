// Verifies the WCAG pairs promised in docs/redesign/DESIGN.md §2.1/§2.7. Run: node qa/contrast.mjs   (std-lib only, instant)
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const themes = {
  dark: {
    surfaces: { bg: '#07090B', s1: '#0C0F12', s2: '#11151A', s3: '#171C22', s4: '#1E242C' },
    text: { text: '#EDF1F5', secondary: '#A6B0BC', muted: '#8491A0', primary: '#2EE6C5', accent: '#FF7A45', success: '#8FE04F', warn: '#F4B740', danger: '#FF5C7A' },
    mutedAllowedOn: ['bg', 's1', 's2', 's3', 's4'],
    pairs: [['on-primary', '#031512', '#2EE6C5'], ['on-accent', '#1A0A02', '#FF7A45'], ['on-danger', '#1A0309', '#FF5C7A']],
    ui: { 'control-border': '#626E7B', focus: '#2EE6C5' },
    uiOn: ['bg', 's1', 's2', 's3'],
    code: { bg: '#090C0F', roles: { comment: '#7C8896', keyword: '#FF9B72', string: '#8FE04F', number: '#F4B740', function: '#5CF0D4', type: '#7DB7FF', property: '#8CF7E2', variable: '#EDF1F5', operator: '#A6B0BC', invalid: '#FF5C7A', 'ansi-black': '#717D8B', 'ansi-brightBlack': '#7C8896', 'ansi-red': '#FF5C7A', 'ansi-green': '#8FE04F', 'ansi-yellow': '#F4B740', 'ansi-blue': '#6AA8FF', 'ansi-magenta': '#D58BFF', 'ansi-cyan': '#2EE6C5', 'ansi-white': '#D5DBE2', 'ansi-brightRed': '#FF8AA0', 'ansi-brightGreen': '#B1F27F', 'ansi-brightYellow': '#FFD275', 'ansi-brightBlue': '#9CC5FF', 'ansi-brightMagenta': '#E5B5FF', 'ansi-brightCyan': '#8CF7E2', 'ansi-brightWhite': '#EDF1F5' } },
  },
  light: {
    surfaces: { bg: '#F4F3EE', s1: '#FAF9F6', s2: '#FFFFFF', s3: '#ECEAE3', s4: '#E2E0D7' },
    text: { text: '#0E1215', secondary: '#46505A', muted: '#58626D', primary: '#006B57', accent: '#B03708', success: '#356B0E', warn: '#7D5000', danger: '#B5183F' },
    mutedAllowedOn: ['bg', 's1', 's2', 's3', 's4'],
    pairs: [['on-primary', '#FFFFFF', '#006B57'], ['on-primary-hover', '#FFFFFF', '#00594A'], ['on-accent', '#FFFFFF', '#B03708'], ['on-danger', '#FFFFFF', '#B5183F']],
    ui: { 'control-border': '#807B6E', focus: '#006B57' },
    uiOn: ['bg', 's1', 's2', 's3'],
    code: { bg: '#FAF9F6', roles: { comment: '#5E6872', keyword: '#B03708', string: '#356B0E', number: '#7D5000', function: '#006B57', type: '#1F5FBF', property: '#0B6A7A', variable: '#0E1215', operator: '#46505A', invalid: '#B5183F', 'ansi-black': '#46505A', 'ansi-brightBlack': '#5E6872', 'ansi-red': '#B5183F', 'ansi-green': '#356B0E', 'ansi-yellow': '#7D5000', 'ansi-blue': '#1F5FBF', 'ansi-magenta': '#8A2BB0', 'ansi-cyan': '#0B6A7A', 'ansi-white': '#262E37', 'ansi-brightRed': '#D12B55', 'ansi-brightGreen': '#477F1B', 'ansi-brightYellow': '#946200', 'ansi-brightBlue': '#2A6AD0', 'ansi-brightMagenta': '#A33FCB', 'ansi-brightCyan': '#0B7A8E', 'ansi-brightWhite': '#0E1215' } },
  },
};

let fail = 0;
const check = (label, a, b, min) => {
  const r = ratio(a, b);
  const pass = r >= min;
  if (!pass) fail++;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${r.toFixed(2).padStart(5)} (≥${min})  ${label}`);
};
for (const [name, t] of Object.entries(themes)) {
  console.log(`\n=== ${name} ===`);
  for (const [k, hex] of Object.entries(t.text)) {
    for (const s of Object.keys(t.surfaces)) {
      if (k === 'muted' && !t.mutedAllowedOn.includes(s)) continue;
      check(`${k} on ${s}`, hex, t.surfaces[s], 4.5);
    }
  }
  for (const [label, fg, bg] of t.pairs) check(label, fg, bg, 4.5);
  for (const [k, hex] of Object.entries(t.ui)) for (const s of t.uiOn) check(`${k} (UI) on ${s}`, hex, t.surfaces[s], 3);
  for (const [k, hex] of Object.entries(t.code.roles)) check(`code ${k}`, hex, t.code.bg, 4.5);
}
console.log(fail ? `\n${fail} FAILING pair(s)` : '\nall pairs pass');
process.exit(fail ? 1 : 0);
