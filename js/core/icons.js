/* ==========================================================================
   Strojařské výpočty – SVG IKONY dlaždic (viewBox 0 0 48 48, tah currentColor)
   ========================================================================== */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});
  const F = 'fill="currentColor" stroke="none"';
  const T = 'fill="currentColor" fill-opacity=".18"';
  const I = {
    /* --- kategorie --- */
    weld: `<path d="M4 30h18v8H4zM26 30h18v8H26z"/><path d="M22 30l2-8 2 8z" ${T}/><path d="M18 14l6 8 6-8" /><path d="M24 4v10"/><circle cx="24" cy="24" r="2" ${F}/>`,
    beam: `<path d="M4 20h40v6H4z" ${T}/><path d="M4 20h40v6H4z"/><path d="M8 26l-4 7h8zM40 26l-4 7h8z"/><path d="M24 4v13"/><path d="M20 12l4 5 4-5"/>`,
    bolt: `<path d="M14 6h20l4 7-4 7H14l-4-7z" ${T}/><path d="M14 6h20l4 7-4 7H14l-4-7z"/><path d="M19 20v22h10V20"/><path d="M19 26l10-2M19 31l10-2M19 36l10-2"/>`,
    key: `<circle cx="22" cy="26" r="16"/><circle cx="22" cy="26" r="9" ${T}/><path d="M18 8h8v8h-8z" ${T}/><path d="M18 8h8v8h-8z"/><path d="M36 26h8"/>`,
    spring: `<path d="M10 4h28M10 44h28"/><path d="M14 8l20 4-20 4 20 4-20 4 20 4-20 4 20 4"/>`,
    gear: `<path d="M24 6l3 5 6-2 1 6 6 1-2 6 5 3-5 3 2 6-6 1-1 6-6-2-3 5-3-5-6 2-1-6-6-1 2-6-5-3 5-3-2-6 6-1 1-6 6 2z" ${T}/><path d="M24 6l3 5 6-2 1 6 6 1-2 6 5 3-5 3 2 6-6 1-1 6-6-2-3 5-3-5-6 2-1-6-6-1 2-6-5-3 5-3-2-6 6-1 1-6 6 2z"/><circle cx="24" cy="24" r="6"/>`,
    bearing: `<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="8"/><circle cx="24" cy="10.5" r="3.5" ${T}/><circle cx="24" cy="37.5" r="3.5" ${T}/><circle cx="10.5" cy="24" r="3.5" ${T}/><circle cx="37.5" cy="24" r="3.5" ${T}/><circle cx="14.5" cy="14.5" r="3.5" ${T}/><circle cx="33.5" cy="33.5" r="3.5" ${T}/><circle cx="33.5" cy="14.5" r="3.5" ${T}/><circle cx="14.5" cy="33.5" r="3.5" ${T}/>`,
    sheet: `<path d="M4 38h16l14-24h10" /><path d="M4 32h14l14-24h12" /><path d="M20 38l-2-6M34 14l-2-6"/><path d="M8 44h10M28 44h12" stroke-dasharray="3 3"/>`,
    table: `<rect x="6" y="8" width="36" height="32" rx="2" ${T}/><rect x="6" y="8" width="36" height="32" rx="2"/><path d="M6 16h36M6 24h36M6 32h36M18 8v32M30 8v32"/>`,
    tolerance: `<path d="M4 28h40" stroke-dasharray="4 3"/><rect x="9" y="12" width="12" height="16" ${T}/><rect x="9" y="12" width="12" height="16"/><rect x="27" y="20" width="12" height="16" fill="currentColor" fill-opacity=".35"/><rect x="27" y="20" width="12" height="16"/><path d="M15 4v6M33 40v6"/>`,
    units: `<path d="M6 16h30l-6-6M42 32H12l6 6"/><text x="8" y="29" font-size="10" ${F} font-family="sans-serif" font-weight="700">kg</text><text x="27" y="28" font-size="10" ${F} font-family="sans-serif" font-weight="700">lb</text>`,
    custom: `<path d="M8 8h14v6a4 4 0 0 0 8 0V8h10v14h-6a4 4 0 0 0 0 8h6v10H8z" ${T}/><path d="M8 8h14v6a4 4 0 0 0 8 0V8h10v14h-6a4 4 0 0 0 0 8h6v10H8z"/><path d="M18 26h8M22 22v8"/>`,
    /* --- výpočty --- */
    tension: `<path d="M14 18h20v12H14z" ${T}/><path d="M14 18h20v12H14z"/><path d="M14 24H3M34 24h11M7 20l-4 4 4 4M41 20l4 4-4 4"/>`,
    section: `<path d="M8 6h32v7H28v22h12v7H8v-7h12V13H8z" ${T}/><path d="M8 6h32v7H28v22h12v7H8v-7h12V13H8z"/><path d="M2 24h44" stroke-dasharray="6 2 1 2"/>`,
    torsion: `<path d="M6 18h28v12H6z" ${T}/><path d="M6 18h28v12H6z"/><ellipse cx="34" cy="24" rx="3" ry="6"/><path d="M40 12a8 12 0 0 1 0 24"/><path d="M37 35l3 1 0-4"/>`,
    buckling: `<path d="M18 44h12M24 44c8-10 8-30 0-40"/><path d="M24 4V-2" /><path d="M19 9l5-7 5 7"/><path d="M16 44l-3 3M22 44l-3 3M28 44l-3 3M34 44l-3 3"/>`,
    force: `<path d="M8 40L40 8M8 40h30M8 40V10"/><path d="M33 8h7v7M34 36l4 4-4 4" /><circle cx="8" cy="40" r="3" ${F}/>`,
    bolt2: `<path d="M6 16h36v6H6zM6 26h36v6H6z" ${T}/><path d="M6 16h36v6H6zM6 26h36v6H6z"/><path d="M18 8h12v8H18zM18 32h12v8H18z"/><path d="M21 16v16M27 16v16"/>`,
    pin: `<path d="M6 10h20v8H6zM6 30h20v8H6zM22 20h20v8H22z" ${T}/><path d="M6 10h20v8H6zM6 30h20v8H6zM22 20h20v8H22z"/><path d="M14 6h8v36h-8z"/>`,
    'weld-butt': `<path d="M4 20h18v12H4zM26 20h18v12H26z" ${T}/><path d="M4 20h18v12H4zM26 20h18v12H26z"/><path d="M19 20l3 12h4l3-12z" fill="currentColor" fill-opacity=".5"/><path d="M8 26H2M40 26h6"/>`,
    'weld-fillet': `<path d="M6 36h36v6H6zM20 8h6v28h-6z" ${T}/><path d="M6 36h36v6H6zM20 8h6v28h-6z"/><path d="M26 36l8 0-8-8z" fill="currentColor" fill-opacity=".55"/><path d="M20 36h-8l8-8z" fill="currentColor" fill-opacity=".55"/>`,
    'weld-tube': `<path d="M4 38h40v5H4z" ${T}/><path d="M4 38h40v5H4z"/><path d="M16 38V10h16v28"/><path d="M12 38l4-4M36 38l-4-4" stroke-width="3"/><ellipse cx="24" cy="10" rx="8" ry="3"/>`,
    'weld-plug': `<rect x="6" y="14" width="36" height="20" rx="2" ${T}/><rect x="6" y="14" width="36" height="20" rx="2"/><circle cx="17" cy="24" r="4" fill="currentColor" fill-opacity=".6"/><rect x="27" y="20" width="10" height="8" rx="4" fill="currentColor" fill-opacity=".6"/>`,
    'weld-rect': `<rect x="12" y="10" width="24" height="28" fill="currentColor" fill-opacity=".18"/><rect x="12" y="10" width="24" height="28"/><rect x="8" y="6" width="32" height="36" stroke-dasharray="3 2" stroke-width="3"/><path d="M4 44h40"/>`,
    shaft: `<path d="M4 18h10v-4h20v4h10v12H34v4H14v-4H4z" ${T}/><path d="M4 18h10v-4h20v4h10v12H34v4H14v-4H4z"/><path d="M2 24h44" stroke-dasharray="6 2 1 2"/>`,
    chain: `<circle cx="13" cy="24" r="8"/><circle cx="37" cy="24" r="6"/><path d="M13 14l24 4M13 34l24-4" stroke-dasharray="3 2" stroke-width="3"/>`,
    belt: `<circle cx="13" cy="24" r="9" ${T}/><circle cx="37" cy="24" r="5" ${T}/><path d="M13 15l24 4M13 33l24-4M4 24a9 9 0 0 0 9 9M13 15a9 9 0 0 0-9 9"/><circle cx="13" cy="24" r="9"/><circle cx="37" cy="24" r="5"/>`,
    rope: `<circle cx="24" cy="12" r="8"/><path d="M16 12v26M32 12v18"/><path d="M27 30h10v8H27z" ${T}/><path d="M27 30h10v8H27z"/><path d="M12 42h8"/>`,
    vessel: `<path d="M12 12a12 6 0 0 1 24 0v24a12 6 0 0 1-24 0z" ${T}/><path d="M12 12a12 6 0 0 1 24 0v24a12 6 0 0 1-24 0z"/><path d="M24 4v-2M20 24h8"/>`,
    contact: `<circle cx="24" cy="15" r="11" ${T}/><circle cx="24" cy="15" r="11"/><path d="M4 30h40"/><path d="M16 30a10 3 0 0 0 16 0" fill="currentColor" fill-opacity=".5"/><path d="M8 30l-4 6M16 30l-4 6M24 30l-4 6M32 30l-4 6M40 30l-4 6"/>`,
    screw: `<path d="M20 4h8v40h-8z" ${T}/><path d="M20 4h8v40h-8z"/><path d="M14 10l20 4M14 18l20 4M14 26l20 4M14 34l20 4"/>`,
    press: `<circle cx="24" cy="24" r="18" ${T}/><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="10"/><path d="M14 24h-4M38 24h-4M24 14v-4M24 38v-4"/>`,
    leaf: `<path d="M4 18c10 6 30 6 40 0M6 23c10 6 26 6 36 0M8 28c10 5 22 5 32 0"/><path d="M22 28v10h4V28"/>`,
    disc: `<path d="M8 30l10-12h12l10 12" ${T}/><path d="M8 30l10-12h12l10 12M8 36l10-12h12l10 12"/>`,
    torsionspring: `<circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="10"/><path d="M14 24H4M30 16l12-10"/>`,
    worm: `<rect x="6" y="28" width="36" height="10" rx="2" ${T}/><rect x="6" y="28" width="36" height="10" rx="2"/><path d="M12 28l4 10M20 28l4 10M28 28l4 10"/><circle cx="24" cy="14" r="10"/>`,
    bevel: `<path d="M6 34l14-20h8L14 40z" ${T}/><path d="M6 34l14-20h8L14 40zM24 30l14-8v16z"/>`,
    roman: `<text x="4" y="31" font-size="16" ${F} font-family="Georgia,serif" font-weight="700">XIV</text>`,
    si: `<text x="6" y="32" font-size="20" ${F} font-family="sans-serif" font-weight="800">SI</text><path d="M4 40h40"/>`,
    hardness: `<path d="M24 4l8 18H16z" ${T}/><path d="M24 4l8 18H16z"/><path d="M4 36h40v8H4z"/><path d="M20 36a4 2 0 0 0 8 0"/>`,
    fit: `<rect x="6" y="10" width="36" height="28" rx="2"/><circle cx="24" cy="24" r="9" ${T}/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="6"/>`,
    unroll: `<path d="M4 40c8-6 32-6 40 0M4 40V22c8-6 32-6 40 0v18" ${T}/><path d="M4 40V22M44 40V22M4 22c8-6 32-6 40 0M4 40c8-6 32-6 40 0"/>`,
  };
  /** ikona jako <svg> */
  SK.icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[name] || I.custom}</svg>`;
  SK.iconNames = Object.keys(I);
})();
