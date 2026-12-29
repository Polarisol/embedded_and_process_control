/*
 * Small pictures for the text items of each unit (the same design as the Practical Programming site), shown between the item's tag and its title.
 *
 * Every picture is drawn in a 58 x 40 space (the row picture is a bit wider than it is tall)
 * and is kept simple on purpose: one or two big, bold shapes, so the idea still reads at
 * row size. Pictures are keyed by the item's file name (the same for English and Hebrew).
 * A text item with no picture here simply shows no picture.
 */
(() => {
  'use strict';

  const W = 58;
  const H = 40;
  const bg = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
  const txt = (x, y, s, size, fill, extra = '') =>
    `<text x="${x}" y="${y}" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;
  const serif = (x, y, s, size, fill) =>
    `<text x="${x}" y="${y}" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle">${s}</text>`;
  // An app window: frame, title bar and its three dots.
  const win = (x, y, w, h, bar, body = '#fff') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${body}" stroke="${bar}" stroke-width="1"/>` +
    `<path d="M${x} ${y + 2.5} a2.5 2.5 0 0 1 2.5 -2.5 h${w - 5} a2.5 2.5 0 0 1 2.5 2.5 v3.5 h-${w} Z" fill="${bar}"/>` +
    `<circle cx="${x + 3.5}" cy="${y + 3}" r=".9" fill="#fff"/><circle cx="${x + 6.5}" cy="${y + 3}" r=".9" fill="#fff"/>`;
  const doc = (x, y, w, h, fill, line) =>
    `<path d="M${x} ${y} h${w - 6} l6 6 v${h - 6} h-${w} Z" fill="${fill}"/><path d="M${x + w - 6} ${y} v6 h6" fill="${line}" opacity=".35"/>` +
    [0, 1, 2, 3].filter((i) => 10 + i * 5 < h - 3).map((i) => `<rect x="${x + 4}" y="${y + 10 + i * 5}" width="${(w - 8) * (i % 2 ? 0.7 : 1)}" height="2" rx="1" fill="${line}"/>`).join('');
  const arrow = (x1, y, x2, c, sw = 2) =>
    `<path d="M${x1} ${y} H${x2 - 3}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/><path d="M${x2 - 4} ${y - 3.5} L${x2} ${y} L${x2 - 4} ${y + 3.5} Z" fill="${c}"/>`;
  const check = (x, y, c, s = 1) => `<path d="M${x - 3 * s} ${y} l${2.2 * s} ${2.4 * s} l${4 * s} -${5 * s}" fill="none" stroke="${c}" stroke-width="${1.8 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cross = (x, y, c, s = 1) => `<path d="M${x - 2.5 * s} ${y - 2.5 * s} l${5 * s} ${5 * s} M${x + 2.5 * s} ${y - 2.5 * s} l-${5 * s} ${5 * s}" stroke="${c}" stroke-width="${1.8 * s}" stroke-linecap="round"/>`;
  const cyl = (x, y, w, h, fill, top) =>
    `<path d="M${x} ${y} v${h} a${w / 2} ${w / 6} 0 0 0 ${w} 0 v-${h}" fill="${fill}"/><ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="${w / 6}" fill="${top}"/>` +
    `<path d="M${x} ${y + h / 2} a${w / 2} ${w / 6} 0 0 0 ${w} 0" fill="none" stroke="${top}" stroke-width="1.2"/>`;
  const node = (x, y, r, fill, stroke = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
  const edges = (pairs, c, w = 1.4) => pairs.map(([a, b, cc, ww]) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${cc || c}" stroke-width="${ww || w}" stroke-linecap="round"/>`).join('');
  const bars = (x, base, w, gap, hs, fill) => hs.map((h, i) => `<rect x="${x + i * (w + gap)}" y="${base - h}" width="${w}" height="${h}" rx=".8" fill="${Array.isArray(fill) ? fill[i % fill.length] : fill}"/>`).join('');
  const gift = (ribbon, box, lid) =>
    `<rect x="17" y="17" width="24" height="18" rx="1.5" fill="${box}"/><rect x="15" y="11" width="28" height="7" rx="1.5" fill="${lid}"/>` +
    `<rect x="27" y="11" width="4" height="24" fill="${ribbon}"/><path d="M29 11 C22 2 16 8 29 11 C42 8 36 2 29 11 Z" fill="none" stroke="${ribbon}" stroke-width="2"/>`;
  // Deterministic "random" points, so a picture looks the same every time.
  const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  const P = {
    // ---------- Installation / Starting a project ----------
    'install.md': () => bg('#1f3b73') +
      `<path d="M24 5 h10 v13 h6 l-11 11 l-11 -11 h6 Z" fill="#fff"/><path d="M12 27 v6 h34 v-6" fill="none" stroke="#7fc8ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    'starting-a-project.md': () => bg('#0f6b66') +
      `<path d="M10 11 h13 l4 4 h21 v19 h-38 Z" fill="#ffc94a"/><path d="M10 17 h38 v17 h-38 Z" fill="#ffd96e"/>` +
      `<path d="M29 20 v11 M23.5 25.5 h11" stroke="#0f6b66" stroke-width="3" stroke-linecap="round"/>`,

    // ---------- Using AI ----------
    'AIRules.md': () => bg('#e7ecff') +
      `<rect x="16" y="5" width="26" height="32" rx="2.5" fill="#fff" stroke="#8e9bd6"/><rect x="23" y="3" width="12" height="5" rx="1.5" fill="#5a67b8"/>` +
      check(22, 15, '#22a05a') + `<rect x="27" y="13" width="11" height="2.2" rx="1" fill="#a7b0dc"/>` +
      check(22, 23, '#22a05a') + `<rect x="27" y="21" width="9" height="2.2" rx="1" fill="#a7b0dc"/>` +
      cross(22, 30, '#e5484d', 0.9) + `<rect x="27" y="29" width="11" height="2.2" rx="1" fill="#a7b0dc"/>`,
    'github_copilot.md': () => bg('#1b1f2a') +
      `<rect x="6" y="8" width="9" height="2.4" rx="1" fill="#c678dd"/><rect x="17" y="8" width="16" height="2.4" rx="1" fill="#e5e9f0"/>` +
      `<rect x="10" y="15" width="22" height="2.4" rx="1" fill="#e5e9f0"/>` +
      `<rect x="10" y="22" width="26" height="2.4" rx="1" fill="#7b8297" opacity=".7"/><rect x="10" y="28" width="18" height="2.4" rx="1" fill="#7b8297" opacity=".7"/>` +
      `<rect x="38" y="20" width="15" height="11" rx="2" fill="#2d3445" stroke="#8a93ab"/>` + txt(45.5, 28, 'Tab', 6.2, '#fff'),

    // ---------- Binary representation ----------
    'binary-representation.md': () => bg('#14202b') +
      [1, 0, 1, 1].map((b, i) => `<rect x="${5 + i * 12.5}" y="9" width="10.5" height="22" rx="2" fill="${b ? '#ffd23f' : '#2c3d4d'}"/>` +
        txt(10.25 + i * 12.5, 25, b, 11, b ? '#14202b' : '#6f8293')).join(''),
    'binary-hexadecimal.md': () => bg('#3b1f6b') + txt(29, 26, '0xFF', 15, '#ffd23f'),
    'binary-ascii-unicode.md': () => bg('#e9f1ff') +
      `<rect x="4" y="8" width="20" height="22" rx="3" fill="#fff" stroke="#8aa2c8" stroke-width="1.2"/><rect x="4" y="27" width="20" height="3" rx="1.5" fill="#8aa2c8"/>` +
      txt(14, 24, 'A', 14, '#1f3b73') + arrow(26, 19, 34, '#3d7bff', 1.8) + txt(45, 24, '65', 13, '#3d7bff'),
    'binary-python-bytes.md': () => bg('#16263d') + txt(29, 25, "b'hi'", 13, '#ffd43b'),

    // ---------- TCP/IP ----------
    'tcpip-internet-protocol.md': () => bg('#fff4e0') +
      `<rect x="5" y="8" width="38" height="25" rx="2" fill="#fff" stroke="#d9a75a" stroke-width="1.2"/><path d="M5 9 L24 22 L43 9" fill="none" stroke="#d9a75a" stroke-width="1.2"/>` +
      `<rect x="36" y="4" width="17" height="13" rx="1.5" fill="#e5484d" stroke="#fff" stroke-width="1" stroke-dasharray="1.5 1"/>` + txt(44.5, 13.6, 'IP', 7.5, '#fff') +
      `<rect x="10" y="26" width="14" height="2.2" rx="1" fill="#d9a75a"/>`,
    'tcpip-tcp.md': () => bg('#e7f3ff') +
      `<path d="M9 4 V36 M49 4 V36" stroke="#1f3b73" stroke-width="2.4" stroke-linecap="round"/>` +
      [[10, 7, 48, 13], [48, 18, 10, 24], [10, 29, 48, 35]].map(([x1, y1, x2, y2]) => {
        const a = Math.atan2(y2 - y1, x2 - x1); const pt = (d, r) => `${(x2 - Math.cos(a) * d + Math.cos(a + Math.PI / 2) * r).toFixed(1)} ${(y2 - Math.sin(a) * d + Math.sin(a + Math.PI / 2) * r).toFixed(1)}`;
        return `<path d="M${x1} ${y1} L${pt(4, 0)}" stroke="#3d7bff" stroke-width="1.8" stroke-linecap="round"/><path d="M${x2} ${y2} L${pt(6, 3)} L${pt(6, -3)} Z" fill="#3d7bff"/>`;
      }).join(''),
    'tcpip-pyside-client.md': () => bg('#e6f6ef') + win(4, 8, 24, 24, '#2f9e6e') +
      `<rect x="8" y="17" width="14" height="4" rx="1" fill="#b7e4cf"/><rect x="8" y="24" width="9" height="4" rx="1" fill="#2f9e6e"/>` +
      arrow(30, 20, 41, '#2f9e6e', 2) + `<rect x="43" y="9" width="11" height="22" rx="1.5" fill="#1f3b2f"/><circle cx="46.5" cy="14" r="1.2" fill="#3ccf7a"/><circle cx="46.5" cy="20" r="1.2" fill="#3ccf7a"/><circle cx="46.5" cy="26" r="1.2" fill="#3ccf7a"/>`,
    'tcpip-pyside-server.md': () => bg('#1e2a3a') +
      [6, 16, 26].map((y) => `<rect x="22" y="${y}" width="30" height="8" rx="1.5" fill="#3a4b63"/><circle cx="26" cy="${y + 4}" r="1.4" fill="#3ccf7a"/><rect x="32" y="${y + 3}" width="16" height="2" rx="1" fill="#7d8fa8"/>`).join('') +
      arrow(3, 12, 19, '#ffb02e', 1.8) + arrow(3, 28, 19, '#ffb02e', 1.8),
    'tcpip-binary-messages.md': () => bg('#f2eefe') +
      ['0A', 'FF', '3C', '07'].map((h, i) => `<rect x="${4 + i * 12.8}" y="11" width="11.5" height="18" rx="2" fill="${['#6c4fd6', '#8f78e8', '#6c4fd6', '#8f78e8'][i]}"/>` + txt(9.75 + i * 12.8, 23.3, h, 6.8, '#fff')).join(''),

    // ---------- C language ----------
    'c-why-c.md': () => bg('#e3ecf8') +
      `<path d="M24 4 L38 12 V28 L24 36 L10 28 V12 Z" fill="#3a5ea8"/>` + txt(24, 26.5, 'C', 16, '#fff') +
      `<path d="M47 6 L40 21 H46 L42 35 L53 17 H47 L51 6 Z" fill="#ffc21a" stroke="#c98a00" stroke-width=".8" stroke-linejoin="round"/>`,
    'c-language-basics.md': () => bg('#1b1f2a') + txt(29, 26, '{ ; }', 14, '#7fb2ff'),
    'c-advanced-strings.md': () => bg('#fff4dd') +
      ['h', 'i', '!', '\\0'].map((c, i) => `<rect x="${4 + i * 12.8}" y="11" width="11.5" height="18" rx="2" fill="${i === 3 ? '#e5484d' : '#fff'}" stroke="${i === 3 ? '#e5484d' : '#d9a75a'}" stroke-width="1.2"/>` +
        txt(9.75 + i * 12.8, 24, c, i === 3 ? 7.5 : 10, i === 3 ? '#fff' : '#1f2937')).join(''),

    // ---------- State machines ----------
    'state-machines-intro.md': () => bg('#eef6ff') +
      `<path d="M19 13 C25 6 33 6 39 13" fill="none" stroke="#2f6fd6" stroke-width="1.8"/><path d="M35.5 9.5 L40 14 L34 14.5 Z" fill="#2f6fd6"/>` +
      `<path d="M39 27 C33 34 25 34 19 27" fill="none" stroke="#2f6fd6" stroke-width="1.8"/><path d="M22.5 30.5 L18 26 L24 25.5 Z" fill="#2f6fd6"/>` +
      node(13, 20, 8, '#ffb02e') + node(45, 20, 8, '#3ccf7a'),
    'state-machines-switch.md': () => bg('#16263d') +
      `<rect x="4" y="14" width="18" height="12" rx="2" fill="#c678dd"/>` + txt(13, 22.5, 'case', 6, '#fff') +
      edges([[[22, 20], [36, 7]], [[22, 20], [36, 20]], [[22, 20], [36, 33]]], '#7b8297', 1.4) +
      ['#ffb02e', '#3ccf7a', '#5fd3ff'].map((c, i) => `<rect x="36" y="${3 + i * 13}" width="17" height="8" rx="2" fill="${c}"/>`).join(''),

    // ---------- Microcontrollers ----------
    'microcontrollers-intro.md': () => bg('#e6f6ee') +
      [0, 1, 2, 3, 4].map((i) => `<rect x="${17 + i * 5.5}" y="4" width="2.4" height="6" fill="#9aa5b1"/><rect x="${17 + i * 5.5}" y="30" width="2.4" height="6" fill="#9aa5b1"/>`).join('') +
      `<rect x="13" y="9" width="32" height="22" rx="2" fill="#1f2937"/><circle cx="17.5" cy="13.5" r="1.6" fill="#4b5563"/>` + txt(29, 23.5, 'MCU', 7.5, '#9ef0c4'),
    'microcontrollers-nano-esp32.md': () => bg('#e3f4f6') +
      `<rect x="5" y="11" width="48" height="18" rx="2" fill="#0e8a96"/><rect x="1.5" y="15.5" width="7" height="9" rx="1.5" fill="#c9d1d9"/>` +
      Array.from({ length: 12 }, (_, i) => `<circle cx="${13 + i * 3.4}" cy="13.5" r=".9" fill="#ffd36e"/><circle cx="${13 + i * 3.4}" cy="26.5" r=".9" fill="#ffd36e"/>`).join('') +
      `<rect x="24" y="16" width="12" height="8" rx="1" fill="#1f2937"/><rect x="40" y="17" width="9" height="6" rx="1" fill="#e5e9f0"/>`,
    'microcontrollers-nano-esp32-digital.md': () => bg('#14202b') +
      `<path d="M4 30 H12 V10 H24 V30 H32 V10 H44 V30 H54" fill="none" stroke="#3ee08f" stroke-width="2.4" stroke-linejoin="round"/>` +
      txt(18, 8, '1', 6.5, '#3ee08f').replace('y="8"', 'y="7.5"') + txt(28, 37.5, '0', 6.5, '#7d8fa8'),
    'microcontrollers-nano-esp32-analog.md': () => bg('#fff4dd') +
      `<path d="M8 32 A21 21 0 0 1 50 32" fill="none" stroke="#f1d3a8" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M8 32 A21 21 0 0 1 36 12.2" fill="none" stroke="#ff8a3d" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M29 32 L38 16" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round"/><circle cx="29" cy="32" r="3" fill="#1f2937"/>`,
    'microcontrollers-waves.md': () => bg('#eef2ff') +
      `<path d="M4 20 C9 4 15 4 19 20 S29 36 34 20 S44 4 49 20 S54 30 55 26" fill="none" stroke="#3d7bff" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M4 34 H11 V27 H19 V34 H26 V27 H34 V34 H41 V27 H49 V34 H54" fill="none" stroke="#ff8a3d" stroke-width="1.8" stroke-linejoin="round"/>`,
    'microcontrollers-millis.md': () => bg('#fff0f0') +
      `<rect x="15" y="3" width="6" height="4" rx="1" fill="#e5484d"/><circle cx="18" cy="22" r="13" fill="#fff" stroke="#e5484d" stroke-width="3"/>` +
      `<path d="M18 22 V13" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round"/><path d="M18 22 L24 25" stroke="#e5484d" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="22" r="1.7" fill="#1f2937"/>` +
      txt(45, 25, 'ms', 11, '#e5484d'),

    // ---------- Serial communication ----------
    'serial-intro.md': () => bg('#e7f3ff') +
      `<rect x="3" y="11" width="12" height="18" rx="2" fill="#1f2937"/><rect x="43" y="11" width="12" height="18" rx="2" fill="#1f2937"/>` +
      `<path d="M15 20 H43" stroke="#7fa9d9" stroke-width="1.4" stroke-dasharray="2 1.6"/>` +
      ['1', '0', '1'].map((b, i) => `<rect x="${18 + i * 8}" y="14" width="6.5" height="12" rx="1.5" fill="${b === '1' ? '#3d7bff' : '#fff'}" stroke="#3d7bff"/>` + txt(21.25 + i * 8, 23, b, 6.5, b === '1' ? '#fff' : '#3d7bff')).join(''),
    'serial-frame.md': () => bg('#14202b') +
      `<path d="M3 12 H8 V28 H13" fill="none" stroke="#ff8a3d" stroke-width="2"/>` +
      [1, 0, 0, 1, 0, 1, 1, 0].map((b, i) => `<rect x="${13.5 + i * 4.2}" y="${b ? 11 : 23}" width="3.6" height="${b ? 17 : 5}" rx=".8" fill="#3ee08f"/>`).join('') +
      `<path d="M47 12 H55" stroke="#5fd3ff" stroke-width="2"/><path d="M47 12 V28" stroke="#5fd3ff" stroke-width="1" stroke-dasharray="1.5 1.5"/>`,
    'serial-arduino.md': () => bg('#e3f4f6') +
      `<rect x="3" y="10" width="22" height="20" rx="2" fill="#0e8a96"/><rect x="9" y="15" width="10" height="10" rx="1" fill="#1f2937"/>` +
      `<path d="M25 20 H31" stroke="#475569" stroke-width="2.4"/>` +
      `<rect x="31" y="8" width="23" height="24" rx="2" fill="#1b1f2a"/>` + `<text x="34" y="18" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" font-size="6.5" fill="#3ee08f">&gt;_</text>` +
      `<rect x="34" y="22" width="16" height="2" rx="1" fill="#7b8297"/><rect x="34" y="26.5" width="11" height="2" rx="1" fill="#7b8297"/>`,
    'serial-pyside.md': () => bg('#e5f4ec') + win(4, 5, 34, 30, '#2f8a5b') +
      `<rect x="8" y="14" width="26" height="2.4" rx="1" fill="#9bc9b0"/><rect x="8" y="19.5" width="20" height="2.4" rx="1" fill="#9bc9b0"/><rect x="8" y="25" width="14" height="6" rx="1.5" fill="#2f8a5b"/>` +
      `<path d="M38 20 H44" stroke="#475569" stroke-width="2.4"/><rect x="44" y="14" width="10" height="12" rx="1.5" fill="#475569"/><rect x="46.5" y="17" width="5" height="6" rx=".8" fill="#c9d1d9"/>`,

    // ---------- Wifi & Bluetooth ----------
    'wireless-wifi.md': () => bg('#e7f3ff') +
      [8, 15, 22].map((r) => `<path d="M${29 - r * 0.72} ${33 - r * 0.69} A${r} ${r} 0 0 1 ${29 + r * 0.72} ${33 - r * 0.69}" fill="none" stroke="#3d7bff" stroke-width="3.6" stroke-linecap="round"/>`).join('') +
      `<circle cx="29" cy="33" r="3.2" fill="#3d7bff"/>`,
    'wireless-bluetooth.md': () => bg('#1d4ed8') +
      `<path d="M22 14 L36 27 L29 33.5 V6.5 L36 13 L22 26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="14" cy="20" r="1.8" fill="#93c5fd"/><circle cx="44" cy="20" r="1.8" fill="#93c5fd"/>`,
    'wireless-web-server.md': () => bg('#fff4e0') + win(5, 5, 48, 30, '#e8833a') +
      `<rect x="9" y="13" width="20" height="3" rx="1" fill="#1f2937"/><rect x="9" y="19" width="15" height="2" rx="1" fill="#c9b8a6"/>` +
      `<rect x="9" y="25" width="10" height="6" rx="1.5" fill="#e8833a"/><rect x="21" y="25" width="10" height="6" rx="1.5" fill="#fff" stroke="#e8833a"/>` +
      `<circle cx="43" cy="23" r="6.5" fill="none" stroke="#3d7bff" stroke-width="1.6"/><path d="M36.5 23 H49.5 M43 16.5 C39.5 20 39.5 26 43 29.5 M43 16.5 C46.5 20 46.5 26 43 29.5" fill="none" stroke="#3d7bff" stroke-width="1.2"/>`,

    // ---------- Electronics ----------
    'electronics-breadboard.md': () => bg('#f4f4f6') +
      `<rect x="3" y="4" width="52" height="32" rx="2" fill="#fff" stroke="#d1d5db"/>` +
      `<path d="M6 8 H52" stroke="#e5484d" stroke-width="1"/><path d="M6 32 H52" stroke="#2f6fd6" stroke-width="1"/>` +
      Array.from({ length: 30 }, (_, i) => `<rect x="${7 + (i % 10) * 4.6}" y="${13 + ((i / 10) | 0) * 5.5}" width="2" height="2" fill="#9aa5b1"/>`).join('') +
      `<path d="M16.2 14 C16.2 6 30 6 30 19.5" fill="none" stroke="#22a05a" stroke-width="1.6"/>`,
    'electronics-resistors.md': () => bg('#eef6ff') +
      `<path d="M2 20 H56" stroke="#9aa5b1" stroke-width="2"/><rect x="14" y="12" width="30" height="16" rx="7" fill="#e8c98f"/>` +
      ['#8b4513', '#1f2937', '#e5484d', '#d4a017'].map((c, i) => `<rect x="${19 + i * 5.5 + (i === 3 ? 3 : 0)}" y="12" width="3" height="16" fill="${c}"/>`).join(''),
    'electronics-leds.md': () => bg('#1d2230') +
      `<circle cx="29" cy="16" r="14" fill="#ff5468" opacity=".18"/>` +
      `<path d="M21 26 V16 A8 8 0 0 1 37 16 V26 Z" fill="#ff5468"/><rect x="19" y="25" width="20" height="3" rx="1" fill="#e03a4e"/>` +
      `<path d="M25 28 V38 M33 28 V35" stroke="#c9d1d9" stroke-width="1.8"/><ellipse cx="26" cy="15" rx="2" ry="4" fill="#ffc4cc" opacity=".8"/>`,
    'electronics-diodes.md': () => bg('#f4f4f6') +
      `<path d="M3 20 H55" stroke="#1f2937" stroke-width="2.2"/><path d="M19 9 L37 20 L19 31 Z" fill="#1f2937"/><path d="M38 9 V31" stroke="#1f2937" stroke-width="3"/>`,
    'electronics-capacitors.md': () => bg('#eef2ff') +
      `<path d="M23 30 V39 M35 30 V37" stroke="#9aa5b1" stroke-width="1.8"/>` + cyl(18, 6, 22, 24, '#2f5fd0', '#9fb6ef') +
      `<rect x="33" y="9" width="4.5" height="22" fill="#c9d6f5"/>` + `<path d="M34 15 h2.5" stroke="#2f5fd0" stroke-width="1.2"/>`,
    'electronics-mosfets.md': () => bg('#fff4dd') +
      `<rect x="19" y="2" width="20" height="12" rx="1.5" fill="#c9d1d9"/><circle cx="29" cy="7.5" r="2.6" fill="#fff4dd"/>` +
      `<rect x="18" y="12" width="22" height="15" rx="1.5" fill="#1f2937"/>` +
      `<path d="M23 27 V39 M29 27 V39 M35 27 V39" stroke="#9aa5b1" stroke-width="2.2"/>`,

    // ---------- Sensors ----------
    'sensors-types.md': () => bg('#eef6ff') +
      `<rect x="7" y="6" width="6" height="22" rx="3" fill="#fff" stroke="#e5484d" stroke-width="1.4"/><circle cx="10" cy="31" r="5" fill="#e5484d"/><rect x="9" y="14" width="2" height="15" fill="#e5484d"/>` +
      `<circle cx="29" cy="20" r="6" fill="#ffc21a"/><g stroke="#ffc21a" stroke-width="1.8" stroke-linecap="round"><path d="M29 8 v3 M29 29 v3 M17 20 h3 M38 20 h3 M20.5 11.5 l2 2 M35.5 26.5 l2 2 M20.5 28.5 l2 -2 M35.5 13.5 l2 -2"/></g>` +
      `<g fill="none" stroke="#2f6fd6" stroke-width="1.8" stroke-linecap="round"><path d="M45 15 Q48 20 45 25"/><path d="M49 11 Q54 20 49 29"/></g>`,
    'sensors-button.md': () => bg('#f4f4f6') +
      `<path d="M14 30 V38 M44 30 V38" stroke="#9aa5b1" stroke-width="2"/><rect x="12" y="14" width="34" height="18" rx="2" fill="#1f2937"/>` +
      `<circle cx="29" cy="17" r="9" fill="#e5484d"/><circle cx="29" cy="17" r="9" fill="none" stroke="#b42f34" stroke-width="1.5"/><ellipse cx="26" cy="14" rx="3" ry="2" fill="#ff9a9d"/>`,
    'sensors-buttons-advanced.md': () => bg('#14202b') +
      `<path d="M3 31 H16 L17 12 L18.5 29 L20 14 L21.5 26 L23 12 H55" fill="none" stroke="#ffb02e" stroke-width="2" stroke-linejoin="round"/>` +
      `<rect x="14" y="8" width="11" height="27" rx="2" fill="none" stroke="#fff" stroke-width="1.1" stroke-dasharray="2 1.6"/>`,
    'sensors-potentiometer.md': () => bg('#eef2ff') +
      `<path d="M15 34 A16 16 0 1 1 43 34" fill="none" stroke="#c3cbf7" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M15 34 A16 16 0 0 1 22 8" fill="none" stroke="#4f6bed" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="29" cy="22" r="10" fill="#1f2937"/><path d="M29 22 L23 13" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
    'sensors-ldr.md': () => bg('#fff8e1') +
      `<circle cx="11" cy="11" r="6" fill="#ffc21a"/>` + arrow(17, 17, 25, '#ffb02e', 1.6).replace(/17 17/, '17 15') +
      `<circle cx="38" cy="22" r="14" fill="#c0392b"/><circle cx="38" cy="22" r="11.5" fill="#f5e6c8"/>` +
      `<path d="M29 18 H44 V22 H32 V26 H47" fill="none" stroke="#c0392b" stroke-width="2"/>`,
    'sensors-thermistor.md': () => bg('#fff0f0') +
      `<rect x="13" y="4" width="10" height="24" rx="5" fill="#fff" stroke="#e5484d" stroke-width="1.6"/><circle cx="18" cy="31" r="7" fill="#e5484d"/><rect x="16" y="12" width="4" height="17" fill="#e5484d"/>` +
      [10, 15, 20].map((y) => `<path d="M25 ${y} h4" stroke="#e5484d" stroke-width="1.2"/>`).join('') +
      `<path d="M36 8 H46 L50 14 L54 8" fill="none" stroke="#1f2937" stroke-width="0" /><circle cx="44" cy="22" r="7" fill="#2f6fd6"/><path d="M44 29 V38 M41 29 V36" stroke="#9aa5b1" stroke-width="1.4"/>`,
    'sensors-tilt-switch.md': () => bg('#e6f6ee') +
      `<g transform="rotate(-22 29 20)"><rect x="9" y="13" width="40" height="14" rx="7" fill="#fff" stroke="#2f9e6e" stroke-width="1.6"/><circle cx="41" cy="20" r="5" fill="#9aa5b1"/><circle cx="39.5" cy="18.5" r="1.6" fill="#fff"/></g><path d="M6 35 L52 31" stroke="#2f9e6e" stroke-width="2" stroke-linecap="round"/>`,
    'sensors-pir.md': () => bg('#e7f3ff') +
      `<rect x="3" y="27" width="22" height="9" rx="1.5" fill="#0e8a96"/><path d="M5 27 A9 9 0 0 1 23 27 Z" fill="#fff" stroke="#c9d1d9"/>` +
      `<g fill="none" stroke="#3d7bff" stroke-width="1.6" stroke-linecap="round"><path d="M27 16 Q30 21 27 26"/><path d="M31 12 Q36 21 31 30"/></g>` +
      `<circle cx="46" cy="9" r="3.5" fill="#1f2937"/><path d="M46 13 V24 M46 24 L42 33 M46 24 L50 33 M41 18 L51 16" stroke="#1f2937" stroke-width="2.4" stroke-linecap="round"/>`,
    'sensors-ultrasonic.md': () => bg('#e3ecf8') +
      `<rect x="3" y="11" width="28" height="18" rx="1.5" fill="#2f5fd0"/>` +
      [10.5, 23.5].map((x) => `<circle cx="${x}" cy="20" r="6" fill="#c9d1d9"/><circle cx="${x}" cy="20" r="3.5" fill="#6b7280"/>`).join('') +
      `<g fill="none" stroke="#2f5fd0" stroke-width="1.6" stroke-linecap="round"><path d="M35 15 Q38 20 35 25"/><path d="M40 11 Q45 20 40 29"/></g><rect x="49" y="6" width="5" height="28" rx="1" fill="#475569"/>`,
    'sensors-dht.md': () => bg('#e7f3ff') +
      `<rect x="5" y="5" width="22" height="26" rx="2" fill="#3d9be9"/>` +
      Array.from({ length: 12 }, (_, i) => `<rect x="${8.5 + (i % 3) * 5.8}" y="${8 + ((i / 3) | 0) * 5.8}" width="3.6" height="3.6" rx=".6" fill="#1d6fb8"/>`).join('') +
      `<path d="M10 31 V38 M16 31 V38 M22 31 V38" stroke="#9aa5b1" stroke-width="1.6"/>` +
      `<path d="M43 7 C43 7 35 18 35 24 A8 8 0 0 0 51 24 C51 18 43 7 43 7 Z" fill="#3d7bff"/><ellipse cx="40" cy="24" rx="1.6" ry="3" fill="#b9d3ff"/>`,

    // ---------- Motors ----------
    'motors-types.md': () => bg('#f4f4f6') +
      `<g transform="translate(20 20)"><path d="${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; const r = (d) => [(Math.cos(a + d) * 13.5).toFixed(1), (Math.sin(a + d) * 13.5).toFixed(1)].join(' '); return `M0 0 L${r(-0.18)} L${r(0.18)} Z`; }).join(' ')}" fill="#475569"/><circle r="11" fill="#475569"/><circle r="4" fill="#f4f4f6"/></g>` +
      `<g transform="translate(43 26)"><path d="${Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + 0.3; const r = (d) => [(Math.cos(a + d) * 9.5).toFixed(1), (Math.sin(a + d) * 9.5).toFixed(1)].join(' '); return `M0 0 L${r(-0.24)} L${r(0.24)} Z`; }).join(' ')}" fill="#ff8a3d"/><circle r="7.5" fill="#ff8a3d"/><circle r="2.6" fill="#f4f4f6"/></g>`,
    'motors-dc.md': () => bg('#fff8e1') +
      `<rect x="7" y="9" width="32" height="22" rx="3" fill="#c9d1d9"/><rect x="7" y="9" width="7" height="22" rx="2" fill="#9aa5b1"/><rect x="18" y="9" width="3" height="22" fill="#e5e9f0"/>` +
      `<rect x="39" y="17.5" width="12" height="5" rx="1" fill="#6b7280"/>` +
      `<path d="M47 9 A9 9 0 0 1 52 14" fill="none" stroke="#ff8a3d" stroke-width="1.8" stroke-linecap="round"/><path d="M50 15 L53.5 15.5 L53 11.5 Z" fill="#ff8a3d"/>` +
      `<path d="M3 15 h4 M3 25 h4" stroke="#e5484d" stroke-width="1.6"/>`,
    'motors-servo.md': () => bg('#e3ecf8') +
      `<rect x="9" y="14" width="40" height="20" rx="2" fill="#2f5fd0"/><rect x="4" y="18" width="50" height="4" rx="1" fill="#2f5fd0"/>` +
      `<circle cx="19" cy="14" r="5" fill="#e5e9f0"/><path d="M19 14 L40 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="19" cy="14" r="2" fill="#9aa5b1"/>`,
    'motors-stepper.md': () => bg('#14202b') +
      `<rect x="7" y="7" width="26" height="26" rx="3" fill="#6b7280"/><rect x="10" y="10" width="20" height="20" rx="2" fill="#4b5563"/><circle cx="20" cy="20" r="4" fill="#c9d1d9"/>` +
      Array.from({ length: 8 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 7; return `<circle cx="${(44 + Math.cos(a) * 9).toFixed(1)}" cy="${(20 + Math.sin(a) * 13).toFixed(1)}" r="1.6" fill="${i < 5 ? '#3ee08f' : '#2c3d4d'}"/>`; }).join(''),
  };

  // "What we need to remember" items share one picture: a pinned sticky note.
  const REMEMBER = () => bg('#e6f0ff') +
    `<path d="M16 6 h26 v22 l-6 6 h-20 Z" fill="#ffe066"/><path d="M42 28 h-6 v6 Z" fill="#e0b800"/>` +
    `<rect x="20" y="15" width="17" height="2.4" rx="1" fill="#b08a00"/><rect x="20" y="21" width="12" height="2.4" rx="1" fill="#b08a00"/>` +
    `<circle cx="29" cy="7" r="3.2" fill="#e5484d"/><circle cx="28" cy="6" r="1" fill="#ffb3b5"/>`;

  // The picture for a text item's file, as an <svg> element, or null when it has none.
  function rowPic(file) {
    const name = String(file || '').split('/').pop();
    const draw = P[name] || (/^wwntr[-_]/.test(name) ? REMEMBER : null);
    if (!draw) return null;
    const wrap = document.createElement('span');
    wrap.className = 'line-pic';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" direction="ltr" focusable="false">${draw()}</svg>`;
    return wrap;
  }

  window.RowPics = { rowPic, names: () => Object.keys(P) };
})();
