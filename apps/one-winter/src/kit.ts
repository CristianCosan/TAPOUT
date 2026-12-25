import { G } from './state.ts';
import { noEmo } from './words.ts';


export const PICK = 10;
export const W1 = '#e4e7e3';
export const WD = '#8a6038';
export const WL = '#d9b483';
export const ST = '#8a9294';
export const RD = '#b5452f';
export const IK = '#22303a';
export const KIT_ICONS = {
  axe: `<path d="M6 21L16 6" stroke="${WD}" stroke-width="2.6" stroke-linecap="round"/><path d="M13 4c3-2 7 0 8 3l-5 3c-1-2-2-3-3-3z" fill="${ST}"/><path d="M16 10l-3-3" stroke="${IK}" stroke-width=".8"/>`,
  pot: `<path d="M4 9h16l-1.5 9a2 2 0 0 1-2 1.7H7.5a2 2 0 0 1-2-1.7z" fill="#5a5f61"/><rect x="3" y="7.5" width="18" height="2.4" rx="1" fill="${ST}"/><path d="M7 7.5c0-4 10-4 10 0" fill="none" stroke="${ST}" stroke-width="1.3"/>`,
  bag: `<rect x="3" y="6" width="18" height="12" rx="6" fill="#3f6a5a"/><path d="M9 6.5v11M15 6.5v11" stroke="#2c4b40" stroke-width="1.2"/><rect x="16" y="9" width="4" height="6" rx="2" fill="${W1}" opacity=".7"/>`,
  ferro: `<rect x="3" y="14" width="10" height="4" rx="2" fill="${WD}"/><rect x="12" y="15" width="9" height="2" rx="1" fill="#4a4f52"/><path d="M15 12l1.5-3M18 12l2-2.5M17 11.5l3 .3" stroke="#f0a040" stroke-width="1.3" stroke-linecap="round"/>`,
  bow: `<path d="M6 3c8 4 8 14 0 18" fill="none" stroke="${WD}" stroke-width="2.2" stroke-linecap="round"/><path d="M6 3v18" stroke="${W1}" stroke-width=".8"/><path d="M4 12h16" stroke="${WL}" stroke-width="1.3"/><path d="M20 12l-3-2v4z" fill="${ST}"/>`,
  line: `<rect x="3" y="10" width="9" height="9" rx="2" fill="${WD}"/><circle cx="7.5" cy="14.5" r="2.4" fill="${WL}"/><path d="M12 12c4-1 6-4 7-8" fill="none" stroke="${W1}" stroke-width="1"/><path d="M19 4v4a2 2 0 0 1-3 0" fill="none" stroke="${ST}" stroke-width="1.3"/>`,
  mace: `<rect x="7" y="7" width="10" height="14" rx="2.5" fill="#c0392b"/><rect x="9" y="3.5" width="6" height="4" rx="1" fill="${IK}"/><rect x="8.5" y="11" width="7" height="5" rx="1" fill="${W1}" opacity=".85"/>`,
  multitool: `<rect x="4" y="10" width="14" height="5" rx="2.5" fill="${ST}"/><path d="M17 11l4-3M17 14l4 2" stroke="${ST}" stroke-width="1.6" stroke-linecap="round"/><circle cx="7" cy="12.5" r="1" fill="${IK}"/>`,
  shovel: `<path d="M12 2v11" stroke="${WD}" stroke-width="2.4" stroke-linecap="round"/><path d="M9.5 2.5h5" stroke="${WD}" stroke-width="2" stroke-linecap="round"/><path d="M7 13h10v3a5 5 0 0 1-10 0z" fill="${ST}"/>`,
  rations: `<rect x="5" y="6" width="14" height="13" rx="2" fill="#7d8a57"/><rect x="5" y="9" width="14" height="5" fill="#d9c7a0"/><rect x="6" y="5" width="12" height="2" rx="1" fill="${ST}"/>`,
  salt: `<path d="M8 8h8l1 12H7z" fill="${W1}"/><rect x="8" y="4" width="8" height="4" rx="1" fill="${ST}"/><circle cx="10.5" cy="6" r=".6" fill="${IK}"/><circle cx="13.5" cy="6" r=".6" fill="${IK}"/>`,
  soap: `<rect x="4" y="9" width="16" height="9" rx="3" fill="#cfd8c4"/><circle cx="17" cy="7" r="2" fill="none" stroke="${W1}" stroke-width=".9"/><circle cx="20" cy="4.5" r="1.2" fill="none" stroke="${W1}" stroke-width=".8"/>`,
  net: `<path d="M3 5h18v14H3z" fill="none" stroke="${W1}" stroke-width="1.3"/><path d="M3 9.7h18M3 14.3h18M7.5 5v14M12 5v14M16.5 5v14" stroke="${W1}" stroke-width=".9" opacity=".7"/><circle cx="5" cy="5" r="1.4" fill="${RD}"/><circle cx="12" cy="5" r="1.4" fill="${RD}"/><circle cx="19" cy="5" r="1.4" fill="${RD}"/>`,
  blanket: `<rect x="3" y="7" width="18" height="11" rx="1.5" fill="#7b4a3a"/><path d="M3 10h18M3 15h18" stroke="#d9c7a0" stroke-width="1.4"/><path d="M5 18v2M8 18v2M11 18v2M14 18v2M17 18v2" stroke="#7b4a3a" stroke-width="1"/>`,
  letter: `<rect x="3" y="6" width="18" height="12" rx="1" fill="#e8e0cc"/><path d="M3 6l9 7 9-7" fill="none" stroke="#a89878" stroke-width="1.3"/><path d="M14.5 15.5c.6-1.2 2.4-1.2 2.6 0 .2-1.2 2-1.2 2.4 0 .1 1-1.6 2.2-2.5 2.8-.9-.6-2.6-1.8-2.5-2.8z" fill="${RD}"/>`,
  wire: `<ellipse cx="12" cy="12" rx="7" ry="5" fill="none" stroke="#c9a14a" stroke-width="1.3"/><ellipse cx="12" cy="12" rx="5" ry="3.4" fill="none" stroke="#c9a14a" stroke-width="1.3"/><path d="M19 12l3 4" stroke="#c9a14a" stroke-width="1.3"/>`,
  socks: `<path d="M8 3h6v9l5 4c1.5 1.3.5 4-1.5 4H11c-2 0-3-1-3-3z" fill="#9a8a72"/><path d="M8 3h6v3H8z" fill="#d9c7a0"/><path d="M8 9h6" stroke="#d9c7a0" stroke-width="1.2"/>`,
  saw: `<path d="M3 15C5 5 19 5 21 15" fill="none" stroke="${RD}" stroke-width="2"/><path d="M3 15h18" stroke="${ST}" stroke-width="2"/><path d="M4 16.5l1-1 1 1 1-1 1 1 1-1 1 1 1-1 1 1 1-1 1 1 1-1 1 1 1-1 1 1 1-1 1 1" stroke="${W1}" stroke-width=".8" fill="none"/>`,
  pemmican: `<rect x="3" y="8" width="18" height="4" rx="1" fill="#6e4a32"/><rect x="4" y="13" width="17" height="4" rx="1" fill="#7a5538"/><rect x="5" y="18" width="15" height="3" rx="1" fill="#5e3e2a"/><path d="M7 9.5h2M12 9.5h1M16 10h2M8 15h1M13 14.5h2" stroke="#c9a070" stroke-width=".9"/>`,
  firstaid: `<rect x="3" y="6" width="18" height="13" rx="2" fill="${RD}"/><path d="M9 4h6v2H9z" fill="none" stroke="${RD}" stroke-width="1.3"/><path d="M12 9v7M8.5 12.5h7" stroke="#fff" stroke-width="2.2"/>`,
  thermos: `<rect x="8" y="6" width="8" height="15" rx="2" fill="#4f6f62"/><rect x="8.5" y="3" width="7" height="3.5" rx="1" fill="${ST}"/><path d="M8 10h8M8 17h8" stroke="#2f4a40" stroke-width="1"/>`,
  auger: `<path d="M5 4h14" stroke="${RD}" stroke-width="2.4" stroke-linecap="round"/><path d="M12 4v16" stroke="${ST}" stroke-width="1.6"/><path d="M9 10l6 2-6 2 6 2-6 2 3 2" fill="none" stroke="${W1}" stroke-width="1.2"/>`,
  tarp: `<path d="M2 19L12 5l10 14z" fill="#3e6f8a"/><path d="M12 5v14" stroke="#2c536a" stroke-width="1"/><path d="M2 19h20" stroke="${WD}" stroke-width="1.6"/>`,
  spices: `<rect x="4" y="9" width="6" height="11" rx="1.5" fill="#d9c7a0"/><rect x="4" y="6.5" width="6" height="3" rx="1" fill="${RD}"/><rect x="13" y="11" width="6" height="9" rx="1.5" fill="#d9c7a0"/><rect x="13" y="8.5" width="6" height="3" rx="1" fill="${IK}"/><circle cx="7" cy="15" r="1.5" fill="#a85"/><circle cx="16" cy="16" r="1.2" fill="#666"/>`,
  snowshoes: `<ellipse cx="8" cy="12" rx="4" ry="8" fill="none" stroke="${WD}" stroke-width="1.5"/><ellipse cx="17" cy="12" rx="4" ry="8" fill="none" stroke="${WD}" stroke-width="1.5"/><path d="M5 9l6 6M5 15l6-6M14 9l6 6M14 15l6-6" stroke="${WL}" stroke-width=".8"/>`,
  harmonica: `<rect x="2" y="9" width="20" height="7" rx="1.5" fill="${ST}"/><rect x="2" y="9" width="20" height="2.5" rx="1" fill="#b9c0c2"/><path d="M5 13.5h1.3M8 13.5h1.3M11 13.5h1.3M14 13.5h1.3M17 13.5h1.3" stroke="${IK}" stroke-width="1.6"/>`,
  photo: `<rect x="3" y="4" width="18" height="16" rx="1" fill="#e8e0cc"/><rect x="5" y="6" width="14" height="10" fill="#6d8aa0"/><circle cx="10" cy="10" r="1.6" fill="${IK}"/><circle cx="14.5" cy="10" r="1.6" fill="${IK}"/><path d="M7.5 16c0-3 5-3 5 0M12 16c0-3 5-3 5 0" fill="${IK}"/>`,
  knife: `<path d="M4 19l9-9" stroke="${WD}" stroke-width="3" stroke-linecap="round"/><path d="M12 11l7-7c1 2 0 5-3 7l-2 2z" fill="${ST}"/><path d="M12 11l2 2" stroke="${IK}" stroke-width="1"/>`,
  // the kit every contestant brings
  k_tarp: `<path d="M2 19L12 5l10 14z" fill="#3e6f8a"/><path d="M2 19h20" stroke="${WD}" stroke-width="1.6"/>`,
  k_axe: `<path d="M6 21L16 5" stroke="${WD}" stroke-width="2.2" stroke-linecap="round"/><path d="M13 4c3-1 6 1 7 4l-5 2z" fill="${ST}"/>`,
  k_rod: `<rect x="10" y="3" width="4" height="9" rx="1" fill="${IK}"/><rect x="10.8" y="12" width="2.4" height="9" fill="${ST}"/><path d="M15 6l4-2M15 8l5 0M15 10l4 2" stroke="#f0a040" stroke-width="1.2"/>`,
  k_pot: `<path d="M5 9h14l-1.5 10h-11z" fill="${ST}"/><path d="M5 9c0-5 14-5 14 0" fill="none" stroke="${W1}" stroke-width="1.2"/>`,
  k_line: `<circle cx="9" cy="12" r="5.5" fill="none" stroke="${W1}" stroke-width="1.4"/><circle cx="9" cy="12" r="2" fill="${W1}"/><path d="M14 11c4 0 5 3 5 6 0 2-2 2-2 0" fill="none" stroke="${ST}" stroke-width="1.3"/>`,
  k_wire: `<ellipse cx="12" cy="12" rx="7" ry="5" fill="none" stroke="${ST}" stroke-width="1.3"/><ellipse cx="12" cy="12" rx="5" ry="3.4" fill="none" stroke="${ST}" stroke-width="1.3"/>`,
  k_crate: `<rect x="2" y="7" width="20" height="13" rx="1.5" fill="#d9a43a"/><rect x="2" y="7" width="20" height="3" fill="#b8862a"/><circle cx="12" cy="15" r="3" fill="${IK}"/><circle cx="12" cy="15" r="1.4" fill="#6d8aa0"/><rect x="9" y="4" width="6" height="3" rx="1" fill="${IK}"/>`,
};
export const kitIcon = (id) => `<svg class="ki" viewBox="0 0 24 24" aria-hidden="true">${KIT_ICONS[id] || ''}</svg>`;
export const KIT_UNLOCK = {
  rations: { how: 'Reach day 6 in a run.', test: (v) => v.day >= 6 },
  tarp: { how: 'Finish the framed hut in a run.', test: (v) => (v.structure | 0) >= 2 },
  net: { how: 'Land 6 fish in one run.', test: (v) => (v.tot.lines | 0) + (v.tot.net | 0) >= 6 },
  knife: { how: 'Bring down big or medium game with the bow in a run.', test: (v) => (v.tot.animalsKilled | 0) >= 1 },
  salt: { how: 'Smoke meat twice in one run.', test: (v) => (v.tot.smoked | 0) >= 2 },
  shovel: { how: 'Finish the timber shelter in a run.', test: (v) => (v.structure | 0) >= 3 },
  soap: { how: 'Reach day 15 in a run.', test: (v) => v.day >= 15 },
};
export const kitName = (k) => k.label;
export const kitDo = (k) => {
  const t = noEmo(k.has);
  return t.charAt(0).toUpperCase() + t.slice(1) + '.';
};
export const hasKit = (id) => (G.V.kit instanceof Set ? G.V.kit.has(id) : Array.isArray(G.V.kit) ? G.V.kit.includes(id) : !!(G.V.kit && G.V.kit[id]));
