// Every small picture on the screen, drawn in the six colours. One 24 x 24 sheet, no emoji, no files.
import { CASE, FIRE, FUR, GRASS, HARE, INK, LAKE, PINE, RED, SNOW, STEEL, STONE, WOOD, css, mix, type Rgb } from './world/ink.ts';

const c = (r: Rgb): string => css(r);
const W = c(SNOW), K = c(INK), F = c(FIRE), F2 = c(mix(FIRE, SNOW, 0.5)), D = c(mix(WOOD, FIRE, 0.12)), D2 = c(mix(mix(FIRE, SNOW, 0.45), GRASS, 0.25)), S = c(mix(STEEL, SNOW, 0.25)), R = c(mix(STONE, SNOW, 0.2)),
  L = c(mix(LAKE, SNOW, 0.35)), L2 = c(mix(LAKE, SNOW, 0.6)), P = c(mix(PINE, SNOW, 0.22)), P2 = c(mix(PINE, GRASS, 0.55)), C = c(mix(RED, SNOW, 0.12)), Y = c(CASE), M = c(mix([140, 56, 44], SNOW, 0.12)), H = c(mix(HARE, SNOW, 0.35)), G = c(mix(GRASS, SNOW, 0.2)), U = c(FUR);

const log = (y: number, x = 3): string => `<rect x="${x}" y="${y}" width="17" height="5.4" rx="2.7" fill="${D}"/><circle cx="${x + 15.4}" cy="${y + 2.7}" r="2.7" fill="${D2}"/><circle cx="${x + 15.4}" cy="${y + 2.7}" r="1" fill="${D}"/>`;
const flame = (x = 12, y = 2, s = 1): string => `<g transform="translate(${x - 12 * s} ${y}) scale(${s})"><path d="M12 0c1 4 5.6 6 5.6 11.2A5.6 5.6 0 0 1 12 17a5.6 5.6 0 0 1-5.6-5.8C6.400 8 9 7 9 3.600 11 5 11 3 12 0z" fill="${F}"/><path d="M12 7c.6 2 2.800 3 2.800 5.600a2.800 2.800 0 0 1-5.600 0C9.200 10.600 11.400 9.800 12 7z" fill="${F2}"/></g>`;
const fish = (y = 12, col = L2, k = 1): string => `<g transform="translate(0 ${y - 12}) scale(1 ${k})"><path d="M2 12c3.500-5.600 11.500-6 15 0-3.500 6-11.500 5.600-15 0z" fill="${col}"/><path d="M16 12l6-4.600v9.200z" fill="${col}"/><circle cx="6" cy="11" r="1.100" fill="${K}"/><path d="M10 8.600c1.400 2 1.400 4.800 0 6.800" stroke="${K}" stroke-opacity=".4" fill="none"/></g>`;

const PICS: Record<string, string> = {
  // The seven bars.
  energy: `<path d="M14 1.500 4.500 13.500H11L9 22.500 19.500 9.500H13z" fill="${Y}"/>`,
  health: `<path d="M12 21C4 15.500 2 11.500 2 8.200A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10 2.200c0 3.300-2 7.300-10 12.800z" fill="${C}"/>`,
  hunger: `<path d="M9 15c-3-3-2-9 3.500-11.500C17 1.600 22 6 20 10.800 18 16 12 17.600 9 15z" fill="${D2}"/><path d="M10 14l-5 5" stroke="${W}" stroke-width="3" stroke-linecap="round"/><circle cx="4" cy="18.500" r="2" fill="${W}"/><circle cx="5.600" cy="20.200" r="2" fill="${W}"/>`,
  thirst: `<path d="M12 2c4 5.600 7 8.800 7 12.800a7 7 0 0 1-14 0C5 10.800 8 7.600 12 2z" fill="${L2}"/><path d="M8.500 15a3.500 3.500 0 0 0 3 3.600" stroke="${W}" stroke-width="1.600" fill="none" stroke-linecap="round"/>`,
  warmth: flame(12, 3, 1.05),
  morale: `<circle cx="12" cy="12" r="5" fill="${W}"/><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2.100 2.100M17.300 17.300l2.100 2.100M4.600 19.400l2.100-2.100M17.300 6.700l2.100-2.100" stroke="${W}" stroke-width="2" stroke-linecap="round"/>`,
  stress: `<path d="M12 12c0-1.800 2.600-1.800 2.600.4 0 3.200-5.600 3.200-5.600-.6 0-5 8.800-5 8.800.8 0 6.800-12 6.800-12-.8C5.800 3.400 20.800 3 21 12.400" fill="none" stroke="${G}" stroke-width="2.200" stroke-linecap="round"/>`,
  // Fire, food, water.
  fire: flame(12, 1, 0.98) + `<rect x="2.500" y="18.600" width="19" height="3" rx="1.500" fill="${D}" transform="rotate(-9 12 20)"/><rect x="2.500" y="18.600" width="19" height="3" rx="1.500" fill="${c(WOOD)}" transform="rotate(9 12 20)"/>`,
  pot: `<path d="M4 10h16l-1.500 8.600a2.200 2.200 0 0 1-2.200 1.900H7.700a2.200 2.200 0 0 1-2.200-1.900z" fill="${S}"/><rect x="3" y="8.200" width="18" height="2.600" rx="1.300" fill="${W}"/><path d="M8 5.800c-1-1 1-2 0-3.600M12 5.800c-1-1 1-2 0-3.600M16 5.800c-1-1 1-2 0-3.600" stroke="${L2}" stroke-width="1.500" fill="none" stroke-linecap="round"/>`,
  meal: `<path d="M2.500 11h19a9.500 8.500 0 0 1-19 0z" fill="${D}"/><ellipse cx="12" cy="11" rx="9.500" ry="3" fill="${D2}"/><circle cx="9" cy="10.600" r="1.700" fill="${M}"/><circle cx="13.500" cy="11.300" r="1.700" fill="${M}"/><path d="M9 6.500c-1-1 1-2 0-3.500M14 6.500c-1-1 1-2 0-3.500" stroke="${W}" stroke-width="1.400" fill="none" stroke-linecap="round"/>`,
  smoked: `<path d="M3 4h18" stroke="${D}" stroke-width="2.400" stroke-linecap="round"/><path d="M6 5h3.600l.6 7-2 7-2.600-6z" fill="${M}"/><path d="M13.500 5h3.600l1 8-2.800 6.500-1.800-7z" fill="${c(mix([140, 56, 44], INK, 0.25))}"/>`,
  meat: `<path d="M4 14c-2-5 3-10.500 9-10 5.500.4 8 4.600 6.600 9C18 18 7 20.500 4 14z" fill="${M}"/><path d="M8 13c-.6-3 2-5.800 5.400-5.400 2.600.3 3.800 2.200 3 4.400-1 2.800-7.400 4-8.400 1z" fill="${c(mix([140, 56, 44], SNOW, 0.45))}"/><circle cx="12.500" cy="10.800" r="1.700" fill="${W}"/>`,
  berries: `<path d="M12 9C11 5 7 3 4 4c1 4 5 5.600 8 5z" fill="${P2}"/><circle cx="8" cy="13.500" r="4" fill="${C}"/><circle cx="15.500" cy="12.500" r="4" fill="${C}"/><circle cx="12" cy="18.500" r="4" fill="${C}"/><circle cx="7" cy="12.500" r="1" fill="${W}"/><circle cx="14.500" cy="11.500" r="1" fill="${W}"/><circle cx="11" cy="17.500" r="1" fill="${W}"/>`,
  water: `<path d="M5 4h14l-1.600 15a2 2 0 0 1-2 1.800H8.600a2 2 0 0 1-2-1.800z" fill="${S}"/><path d="M6.300 10h11.400l-1 8.600a1.400 1.400 0 0 1-1.400 1.200H8.700a1.400 1.400 0 0 1-1.400-1.200z" fill="${L2}"/>`,
  lakewater: `<path d="M4 9h16l-1.500 9a2 2 0 0 1-2 1.700H7.500a2 2 0 0 1-2-1.700z" fill="${S}"/><path d="M4.600 12h14.800l-.9 5.600a1.600 1.600 0 0 1-1.600 1.400H7.100a1.600 1.600 0 0 1-1.600-1.400z" fill="${L}"/><path d="M7 9c0-4.600 10-4.600 10 0" fill="none" stroke="${W}" stroke-width="1.500"/>`,
  ration: `<rect x="4" y="5" width="16" height="15" rx="2" fill="${P2}"/><rect x="4" y="9.500" width="16" height="5.500" fill="${W}"/><path d="M8 12.200h8" stroke="${K}" stroke-width="1.400"/>`,
  // What lies at camp.
  logs: log(4, 1.5) + log(9.800, 3.400) + log(15.600, 1.500),
  sticks: `<path d="M4 18 9 5l3 13zM11 18l3.500-13L18 18zM15 19l4-10 2.500 10z" fill="${D2}"/><path d="M4 18 9 5v13zM11 18l3.500-13v13z" fill="${D}"/><rect x="2.500" y="18" width="19" height="2.600" rx="1.300" fill="${c(WOOD)}"/>`,
  rocks: `<path d="M2 18l2-6 5-2 4 3 .5 5z" fill="${R}"/><path d="M11 18l1.500-8.500L17 7l4 4.500 1 6.500z" fill="${c(mix(STONE, SNOW, 0.4))}"/><path d="M12.500 9.500 17 7l1 4.500z" fill="${W}" opacity=".5"/>`,
  moss: `<path d="M2 18c0-4 2-5 4-4.500C6.500 10 9 9 11 10.500 12.500 8 17 8 18 12c2.600 0 4 2.600 4 6z" fill="${P2}"/><path d="M6 17v-3M10 17v-5M14 17v-5M18 17v-3" stroke="${P}" stroke-width="1.300"/>`,
  clay: `<path d="M3 18c0-6 4-10 9-10s9 4 9 10z" fill="${c(mix(mix(FIRE, GRASS, 0.45), SNOW, 0.1))}"/><path d="M8 13c1-2 3-3 5-3" stroke="${W}" stroke-opacity=".5" stroke-width="1.600" fill="none" stroke-linecap="round"/>`,
  tinder: `<path d="M12 21C8 15 5 11 5 5M12 21c-1-7-1-12 0-18M12 21c4-6 7-10 7-16M12 21C10 14 8 10 8.500 4M12 21c2-7 4-11 3.500-17" stroke="${D2}" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M8 16h8" stroke="${C}" stroke-width="2"/>`,
  hide: `<path d="M5 3l4 2h6l4-2 1 5-2.500 3 2.500 8-5 2-3-3-3 3-5-2 2.500-8L4 8z" fill="${H}"/>`,
  arrows: `<path d="M4 20 19 5M8 21 21 8M3 16 16 3" stroke="${D2}" stroke-width="1.600"/><path d="M19 5l2.500-2.500M21 8l1.500-3.500M16 3l3-1.500" stroke="${S}" stroke-width="3" stroke-linecap="round"/><path d="M3 21l3-1-2-2z" fill="${C}"/>`,
  // Hurt.
  leg: `<path d="M8.500 2h6l-.6 8.500.2 6.500 5.400 2.200V22H8.200l.2-8z" fill="${C}"/><path d="M8.300 12.500l5.800 1.600M8.300 15.500l5.800 1.600" stroke="${W}" stroke-width="2" stroke-linecap="round"/>`,
  hand: `<path d="M8 22v-7L4 10.500a1.700 1.700 0 0 1 2.500-2.200L8.500 10V4a1.600 1.600 0 0 1 3.200 0V2.800a1.600 1.600 0 0 1 3.200 0V4.500a1.500 1.500 0 0 1 3 0v3a1.400 1.400 0 0 1 2.800 0V14c0 3-1.200 4.500-2.700 5.500V22z" fill="${C}"/><path d="M7.500 18.500 18.500 17M8 21 18 19.800" stroke="${W}" stroke-width="1.800" stroke-linecap="round"/>`,
  // Building.
  hut: `<path d="M2 11 12 3l10 8-1.500 2L12 6.500 3.500 13z" fill="${L}"/><path d="M5 12.500 12 7l7 5.500V21H5z" fill="${D}"/><path d="M5 15h14M5 18h14" stroke="${K}" stroke-opacity=".4" stroke-width="1"/><rect x="13" y="14" width="4" height="7" fill="${K}"/>`,
  shovel: `<path d="M12 2v11" stroke="${D2}" stroke-width="2.600" stroke-linecap="round"/><path d="M8.500 2.500h7" stroke="${D2}" stroke-width="2.200" stroke-linecap="round"/><path d="M7 12.500h10v4a5 5.500 0 0 1-10 0z" fill="${S}"/>`,
  firepit: flame(12, 2, 0.72) + `<ellipse cx="4.500" cy="16.500" rx="3" ry="2.400" fill="${R}"/><ellipse cx="9" cy="19" rx="3.200" ry="2.500" fill="${c(mix(STONE, SNOW, 0.4))}"/><ellipse cx="15" cy="19" rx="3.200" ry="2.500" fill="${R}"/><ellipse cx="19.500" cy="16.500" rx="3" ry="2.400" fill="${c(mix(STONE, SNOW, 0.4))}"/>`,
  rack: `<path d="M3 21 6 4M21 21 18 4M4 8h16M3.500 13h17" stroke="${D}" stroke-width="2" stroke-linecap="round"/><path d="M8 8.500h2.400v6L9 16.500l-1-2zM13.500 8.500h2.400v5l-1.400 2-1-2z" fill="${M}"/>`,
  cache: `<path d="M5 21v-9M19 21v-9" stroke="${c(WOOD)}" stroke-width="2.400"/><rect x="3" y="5.500" width="18" height="8" rx="1" fill="${D}"/><path d="M3 8.200h18M3 11h18" stroke="${K}" stroke-opacity=".45"/><path d="M2 5.500 12 1.500l10 4z" fill="${P2}"/>`,
  jug: `<path d="M9 3h6v3.500c4 2 5 5 5 8a6 6 0 0 1-6 6.500h-4a6 6 0 0 1-6-6.500c0-3 1-6 5-8z" fill="${c(mix(mix(FIRE, GRASS, 0.4), SNOW, 0.08))}"/><path d="M15 5c4 0 5 3 3.500 5.500" stroke="${c(mix(FIRE, GRASS, 0.4))}" stroke-width="1.800" fill="none"/><path d="M5 13h14" stroke="${K}" stroke-opacity=".35"/>`,
  basket: `<path d="M3 10h18l-2.500 10h-13z" fill="${D}"/><path d="M5 10C5 3 19 3 19 10" fill="none" stroke="${D2}" stroke-width="1.800"/><path d="M4 13.500h16M4.800 17h14.400M9 10l1 10M15 10l-1 10" stroke="${K}" stroke-opacity=".4"/>`,
  stove: `<path d="M4 20V11l3-3h10l3 3v9z" fill="${R}"/><path d="M14 8V2h4v7" fill="${c(mix(STONE, SNOW, 0.4))}"/><path d="M8.500 20v-5a3.500 3.500 0 0 1 7 0v5z" fill="${K}"/><path d="M12 13.500c1 1.600 2.200 2.200 2.200 4a2.200 2.200 0 0 1-4.400 0c0-1.800 1.600-2.200 2.200-4z" fill="${F}"/>`,
  wall: `<path d="M5 21V4M19 21V4" stroke="${c(WOOD)}" stroke-width="2.200"/><rect x="3" y="5" width="18" height="3.600" rx="1.800" fill="${D}"/><rect x="3" y="9.400" width="18" height="3.600" rx="1.800" fill="${D2}"/><rect x="3" y="13.800" width="18" height="3.600" rx="1.800" fill="${D}"/>`,
  shingles: `<path d="M2 9 12 3l10 6v3H2z" fill="${D}"/><path d="M3 12h5v5H3zM9.500 12h5v5h-5zM16 12h5v5h-5zM6 17h5v4H6zM13 17h5v4h-5z" fill="${W}" stroke="${K}" stroke-opacity=".35"/>`,
  snowblock: `<rect x="2" y="14" width="9" height="6.500" rx="1.400" fill="${W}"/><rect x="12.500" y="14" width="9.500" height="6.500" rx="1.400" fill="${L2}"/><rect x="7" y="6.500" width="10" height="6.500" rx="1.400" fill="${W}"/>`,
  // Tools and repairs.
  axe: `<path d="M6 21 16 5" stroke="${D2}" stroke-width="2.800" stroke-linecap="round"/><path d="M12.500 4c3-2.400 7.500-.4 9 3l-5.500 4c-1-2-2.200-3.200-4.500-3.600z" fill="${S}"/>`,
  saw: `<path d="M3 15C5 4 19 4 21 15" fill="none" stroke="${C}" stroke-width="2.200"/><path d="M3 14.500h18V17l-1.500 1.500L18 17l-1.500 1.500L15 17l-1.500 1.500L12 17l-1.500 1.500L9 17l-1.500 1.500L6 17l-1.500 1.500L3 17z" fill="${S}"/>`,
  ferro: `<rect x="2.500" y="14.500" width="11" height="4.600" rx="2.300" fill="${D}"/><rect x="12" y="15.600" width="9.500" height="2.400" rx="1" fill="${S}"/><path d="M15 12.500 16.500 8M18.500 12.500l3-3.500M17 5.500l.4-2.500" stroke="${F2}" stroke-width="1.700" stroke-linecap="round"/>`,
  boot: `<path d="M7 3h7v9.500l6 3.500c1 .6 1 3 1 4H6V9z" fill="${D}"/><path d="M6 18h15v2.600H6z" fill="${K}"/><path d="M8.500 8H13M8.500 11H13" stroke="${D2}" stroke-width="1.500"/>`,
  tarp: `<path d="M2 18 11 5l11 11z" fill="${L}"/><path d="M11 5l3 12" stroke="${K}" stroke-opacity=".4"/><path d="M2 18l-1 3M22 16l1 4" stroke="${W}" stroke-width="1.300"/>`,
  bandage: `<rect x="1.500" y="8" width="21" height="8" rx="4" fill="${W}" transform="rotate(-35 12 12)"/><rect x="8.500" y="8" width="7" height="8" fill="${D2}" transform="rotate(-35 12 12)"/>`,
  knife: `<path d="M3.500 20.500l8-8" stroke="${D}" stroke-width="3.600" stroke-linecap="round"/><path d="M11 12.500 20.500 3c1.300 3 0 6.600-3.500 9.500l-3 2.500z" fill="${S}"/>`,
  rope: `<path d="M12 3c5 0 8 3.500 8 7s-3 7-8 7-8-3.500-8-7 3-7 8-7zm0 3.200c-3 0-4.600 1.800-4.600 3.800s1.600 3.800 4.600 3.800 4.600-1.800 4.600-3.800S15 6.200 12 6.200z" fill="${D2}"/><path d="M15 16.500c1 3 3 4.500 6 4.500" stroke="${D2}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`,
  // Comforts.
  flute: `<path d="M3 20.500 20.500 3" stroke="${D2}" stroke-width="4" stroke-linecap="round"/><circle cx="9" cy="14.500" r="1" fill="${K}"/><circle cx="12" cy="11.500" r="1" fill="${K}"/><circle cx="15" cy="8.500" r="1" fill="${K}"/>`,
  chair: `<path d="M5 2.500 9 14h10M9 14 5 21.500M18 14l2.500 7.500" stroke="${D}" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M5.500 3 9.500 13.500" stroke="${H}" stroke-width="4.200" stroke-linecap="round"/>`,
  table: `<rect x="2" y="7" width="20" height="3.600" rx="1" fill="${D2}"/><path d="M5 10.500 4 21M19 10.500 20 21" stroke="${D}" stroke-width="2.600" stroke-linecap="round"/>`,
  bed: `<path d="M2 18c4-3 16-3 20 0v2H2z" fill="${P2}"/><path d="M4 16.500c0-5 3-6 8-6s8.500 2 8.500 6z" fill="${P}"/><ellipse cx="6.500" cy="12.500" rx="3" ry="2.200" fill="${W}"/>`,
  camera: `<rect x="2" y="7" width="13.500" height="11" rx="2" fill="${Y}"/><path d="M15.500 11 22 7.500v10L15.500 14z" fill="${S}"/><circle cx="8" cy="12.500" r="3.200" fill="${K}"/><circle cx="8" cy="12.500" r="1.300" fill="${L2}"/>`,
  tally: `<rect x="6" y="1.500" width="12" height="21" rx="1.500" fill="${D2}"/><path d="M9 7v7M11 7v7M13 7v7M15 7v7M8 13.500l8.500-5.500" stroke="${K}" stroke-width="1.300" stroke-linecap="round"/>`,
  jay: `<path d="M4 9.500c1-4 5-5.500 8-3.500 4 1 7 4 8.500 9.500L14 17c-5 1-9-2-10-7.500z" fill="${R}"/><path d="M12 6c3.600.6 6.600 3.600 8.500 9.500l-5-2C13 12 12 9 12 6z" fill="${c(mix(STONE, INK, 0.2))}"/><path d="M4 9 1.500 10.500 4.200 11z" fill="${K}"/><circle cx="7" cy="8.600" r=".9" fill="${K}"/><path d="M11 17v4M13.500 17v4" stroke="${D}" stroke-width="1.200"/>`,
  soap: `<rect x="3" y="11" width="16" height="9" rx="3.500" fill="${G}"/><circle cx="17" cy="7" r="3" fill="none" stroke="${W}" stroke-width="1.300"/><circle cx="11" cy="6" r="1.800" fill="none" stroke="${W}" stroke-width="1.200"/>`,
  letter: `<rect x="2.500" y="5" width="19" height="14" rx="1.200" fill="${W}"/><path d="M2.500 6l9.500 7.500L21.500 6" fill="none" stroke="${G}" stroke-width="1.700"/>`,
  rest: `<path d="M4 20c0-7 2-12 8-12s8 5 8 12z" fill="${P}"/><circle cx="12" cy="6.500" r="3.800" fill="${c(mix(FIRE, SNOW, 0.62))}"/><path d="M8 6c0-5 8-5 8 0z" fill="${c(mix(PINE, LAKE, 0.45))}"/>`,
  eye: `<path d="M1.500 12C6 5 18 5 22.500 12 18 19 6 19 1.500 12z" fill="${W}"/><circle cx="12" cy="12" r="4" fill="${L}"/><circle cx="12" cy="12" r="1.800" fill="${K}"/>`,
  moon: `<path d="M15 2.500a10 10 0 1 0 6.500 14A8.500 8.500 0 0 1 15 2.500z" fill="${W}"/><circle cx="19" cy="6" r="1" fill="${W}"/><circle cx="21.500" cy="10" r=".7" fill="${W}"/>`,
  // Shore and woods.
  hook: `<path d="M3 3c6 0 9 2 9 7v6a4 4 0 0 0 8 0" fill="none" stroke="${W}" stroke-width="1.700"/><path d="M20 16l-2.500 1.500M20 16l1.500 2.500" stroke="${S}" stroke-width="1.800"/><circle cx="12" cy="9" r="2.600" fill="${F}"/>`,
  icehole: `<path d="M1.500 15 6 9h12l4.500 6-4.500 6H6z" fill="${W}"/><ellipse cx="12" cy="15" rx="6" ry="3" fill="${c(mix(LAKE, INK, 0.4))}"/><path d="M12 15V2" stroke="${D2}" stroke-width="1.500"/><path d="M8.500 2.500h7" stroke="${D2}" stroke-width="2" stroke-linecap="round"/>`,
  ice: `<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M12 6 9 3.500M12 6l3-2.500M12 18l-3 2.500M12 18l3 2.500" stroke="${L2}" stroke-width="1.700" stroke-linecap="round"/>`,
  net: `<path d="M3 6h18v13H3z" fill="none" stroke="${W}" stroke-width="1.400"/><path d="M3 10.300h18M3 14.600h18M7.500 6v13M12 6v13M16.500 6v13" stroke="${W}" stroke-width="1" opacity=".8"/><circle cx="4.500" cy="5" r="1.900" fill="${F}"/><circle cx="12" cy="5" r="1.900" fill="${F}"/><circle cx="19.500" cy="5" r="1.900" fill="${F}"/>`,
  fish: fish(),
  snare: `<path d="M4 21c-1-9 2-17 10-17" stroke="${D}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M14 4v5" stroke="${W}" stroke-width="1.200"/><ellipse cx="14" cy="14.500" rx="4.500" ry="5.500" fill="none" stroke="${D2}" stroke-width="1.800"/>`,
  hare: `<path d="M9 9C6 6 6 1.500 8 1.500S11 5 11 8M12 8c0-4 1.500-6.500 3-6S15.500 6 14 9" fill="${H}"/><ellipse cx="11" cy="11.500" rx="4.500" ry="4" fill="${H}"/><ellipse cx="14" cy="17.500" rx="7" ry="4.600" fill="${H}"/><circle cx="8.800" cy="11" r=".9" fill="${K}"/><circle cx="21" cy="16.500" r="1.900" fill="${W}"/>`,
  tracks: `<g fill="${W}"><ellipse cx="7" cy="16" rx="2.400" ry="3.200"/><circle cx="3.800" cy="11.600" r="1.200"/><circle cx="7" cy="10.400" r="1.200"/><circle cx="10.200" cy="11.600" r="1.200"/><ellipse cx="16.500" cy="8.500" rx="2.400" ry="3.200"/><circle cx="13.300" cy="4.100" r="1.200"/><circle cx="16.500" cy="2.900" r="1.200"/><circle cx="19.700" cy="4.100" r="1.200"/></g>`,
  bow: `<path d="M6 2.500c9 4 9 15 0 19" fill="none" stroke="${D}" stroke-width="2.400" stroke-linecap="round"/><path d="M6 2.500v19" stroke="${W}" stroke-width=".9"/><path d="M3 12h16" stroke="${D2}" stroke-width="1.700"/><path d="M22 12l-4-2.500v5z" fill="${S}"/>`,
  horn: `<path d="M3 14c6 0 10-3 15-9l3 7c-6 5-12 6-18 5z" fill="${D2}"/><ellipse cx="19.500" cy="8.500" rx="2" ry="4" fill="${K}" transform="rotate(-23 19.500 8.500)"/>`,
  // The rest.
  pack: `<rect x="5" y="6" width="14" height="15" rx="3.500" fill="${P}"/><rect x="5" y="6" width="14" height="5.500" rx="2.600" fill="${P2}"/><rect x="8" y="14" width="8" height="5" rx="1.200" fill="${P2}"/><rect x="4" y="2.500" width="16" height="4" rx="2" fill="${L}"/>`,
  jacket: `<path d="M8 3h8l5 4-2 5-2-1v10H7V11l-2 1-2-5z" fill="${C}"/><path d="M8 3h8l-1.500 3h-5z" fill="${W}"/><path d="M12 6v15" stroke="${K}" stroke-opacity=".4"/>`,
  shell: `<path d="M8 3h8l5 4-2 5-2-1v10H7V11l-2 1-2-5z" fill="${L}"/><path d="M12 5v16" stroke="${K}" stroke-opacity=".4"/>`,
  phone: `<rect x="7" y="6" width="10" height="16" rx="2" fill="${S}"/><path d="M15 6V1.500" stroke="${S}" stroke-width="2.400" stroke-linecap="round"/><rect x="9" y="8.500" width="6" height="4.500" fill="${c(mix(LAKE, INK, 0.2))}"/><path d="M9 15.500h6M9 18.500h6" stroke="${K}" stroke-width="1.300"/>`,
  menu: `<path d="M4 6.500h16M4 12h16M4 17.500h16" stroke="${W}" stroke-width="2.200" stroke-linecap="round"/>`,
  rivals: `<path d="M3 20c0-5 2-8 5-8s5 3 5 8zM12.500 20c0-5 1.500-7.500 4-7.500s4.500 2.500 4.500 7.500z" fill="${G}"/><circle cx="8" cy="8" r="3" fill="${G}"/><circle cx="16.500" cy="9" r="2.600" fill="${G}"/>`,
  tooth: `<path d="M5 4c2-2 5-.5 7-.5S17 2 19 4c2.500 3 .5 7-.6 10-.8 2.600-1 7-2.800 7-2 0-1.400-6-3.600-6s-1.600 6-3.600 6c-1.800 0-2-4.400-2.800-7C4.500 11 2.500 7 5 4z" fill="${W}"/>`,
  bone: `<path d="M7 15 15 7" stroke="${W}" stroke-width="3.400"/><circle cx="4.800" cy="15.800" r="2.400" fill="${W}"/><circle cx="8" cy="19" r="2.400" fill="${W}"/><circle cx="16" cy="5" r="2.400" fill="${W}"/><circle cx="19.200" cy="8.200" r="2.400" fill="${W}"/>`,
  mould: `<path d="M6 4h12l1 9-3 7H8l-3-7z" fill="${M}"/><circle cx="9.500" cy="9" r="2" fill="${P2}"/><circle cx="14.500" cy="13" r="2.500" fill="${P2}"/><circle cx="10.500" cy="15.500" r="1.400" fill="${P2}"/>`,
  shiver: `<path d="M5 3v4M5 10v4M5 17v4M19 3v4M19 10v4M19 17v4" stroke="${L2}" stroke-width="1.700" stroke-linecap="round"/><path d="M8.500 21c0-7 1-11 3.500-11s3.500 4 3.500 11z" fill="${C}"/><circle cx="12" cy="6.500" r="3" fill="${c(mix(FIRE, SNOW, 0.62))}"/>`,
  dread: `<path d="M3 21c0-9 3-14 9-14s9 5 9 14z" fill="${U}"/><path d="M5.500 9 5 5l3.500 2zM18.500 9 19 5l-3.500 2z" fill="${U}"/><circle cx="9" cy="13" r="1.200" fill="${F}"/><circle cx="15" cy="13" r="1.200" fill="${F}"/>`,
  home: `<path d="M2.500 12 12 4l9.500 8" stroke="${W}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M5.500 11v9h13v-9L12 5.500z" fill="${L}"/><rect x="10" y="14" width="4" height="6" fill="${F}"/>`,
  candle: `<rect x="8.500" y="10" width="7" height="12" rx="1.200" fill="${W}"/><path d="M12 1.500c1.500 2.600 3 3.500 3 5.500a3 3 0 0 1-6 0c0-2 2-3 3-5.500z" fill="${F}"/>`,
  hour: `<path d="M5 2.500h14M5 21.500h14" stroke="${W}" stroke-width="2.200" stroke-linecap="round"/><path d="M7 3.500h10c0 5-3.500 6-3.500 8.500s3.500 3.500 3.500 8.500H7c0-5 3.500-6 3.500-8.500S7 8.500 7 3.500z" fill="${L2}"/><path d="M9 19c1-2.500 5-2.500 6 0z" fill="${F}"/>`,
  battery: `<rect x="2.500" y="7" width="17" height="10" rx="2" fill="none" stroke="${W}" stroke-width="1.800"/><rect x="20" y="10" width="2.200" height="4" fill="${W}"/><rect x="4.500" y="9" width="4" height="6" fill="${F}"/>`,
  paw: `<ellipse cx="12" cy="15.500" rx="5" ry="4.200" fill="${W}"/><circle cx="5.500" cy="10.500" r="2.100" fill="${W}"/><circle cx="9.500" cy="6.500" r="2.200" fill="${W}"/><circle cx="14.500" cy="6.500" r="2.200" fill="${W}"/><circle cx="18.500" cy="10.500" r="2.100" fill="${W}"/>`,
  weight: `<path d="M5 9h14l2 12H3z" fill="${S}"/><circle cx="12" cy="6" r="3" fill="none" stroke="${S}" stroke-width="2"/>`,
  sun: `<circle cx="12" cy="12" r="5" fill="${F2}"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300 19 19M5 19l1.700-1.700M17.300 6.700 19 5" stroke="${F2}" stroke-width="1.800" stroke-linecap="round"/>`,
  cloud: `<path d="M6 18a4.500 4.500 0 0 1 0-9 6 6 0 0 1 11.500 1.500A3.900 3.900 0 0 1 17.500 18z" fill="${R}"/>`,
  rain: `<path d="M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1A3.600 3.600 0 0 1 17.500 14z" fill="${R}"/><path d="M8 16.500 6.500 21M12.500 16.500 11 21M17 16.500 15.500 21" stroke="${L2}" stroke-width="1.800" stroke-linecap="round"/>`,
  snowing: `<path d="M6 13.500a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1 3.600 3.600 0 0 1 0 7z" fill="${R}"/><g fill="${W}"><circle cx="7.500" cy="17" r="1.300"/><circle cx="12.500" cy="19" r="1.300"/><circle cx="17" cy="17" r="1.300"/><circle cx="9" cy="21.500" r="1.100"/><circle cx="16" cy="21.500" r="1.100"/></g>`,
  storm: `<path d="M2 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M2 16h8a2.600 2.600 0 1 1-2.600 2.600" stroke="${W}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
};

/** One picture as markup. */
export const icon = (name: string, cls = 'ic'): string => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${PICS[name] ?? PICS['eye']}</svg>`;
export const hasIcon = (name: string): boolean => name in PICS;

/** Which picture belongs to which action. */
export const ACTION_ICON: Record<string, string> = {
  'a-fire': 'fire', 'a-friction': 'fire', 'a-firenoferro': 'fire', 'a-boil': 'pot', 'a-cook': 'meal', 'a-smoke': 'smoked', 'a-smokeHuge': 'smoked', 'a-woodCamp': 'sticks', 'a-firewood': 'sticks', 'a-wood': 'logs', 'a-rocks': 'rocks', 'a-dropoff': 'pack',
  'a-shelter': 'hut', 'a-dugout': 'shovel', 'a-insulate': 'moss', 'a-firepit': 'firepit', 'a-rack': 'rack', 'a-hugeRack': 'rack', 'a-cache': 'cache', 'a-jug': 'jug', 'a-picker': 'basket', 'a-campSnares': 'snare', 'a-stove': 'stove', 'a-reflector': 'wall', 'a-shingles': 'shingles', 'a-snowWall': 'snowblock',
  'a-sharpenAxe': 'axe', 'a-haftAxe': 'axe', 'a-maintainFerro': 'ferro', 'a-repairBoots': 'boot', 'a-patchRoof': 'tarp', 'a-poultice': 'bandage', 'a-flute': 'flute', 'a-music': 'flute', 'a-chair': 'chair', 'a-table': 'table', 'a-bed': 'bed', 'a-confess': 'camera', 'a-treemark': 'tally', 'a-feedjay': 'jay', 'a-wash': 'soap',
  'a-letterPartner': 'letter', 'a-letterParents': 'letter', 'a-lines': 'hook', 'a-moveLine': 'hook', 'a-iceLine': 'icehole', 'a-iceFish': 'icehole', 'a-checkIce': 'ice', 'a-iceCache': 'snowblock', 'a-net': 'net', 'a-deploynet': 'net', 'a-checkShore': 'fish', 'a-fetch': 'lakewater', 'a-stream': 'thirst', 'a-clay': 'clay',
  'a-forage': 'berries', 'a-snare': 'snare', 'a-moveSnare': 'snare', 'a-checkTraps': 'hare', 'a-scout': 'tracks', 'a-follow': 'tracks', 'a-trail': 'tracks', 'a-shot': 'bow', 'a-carve': 'knife', 'a-haul': 'rope', 'a-invest': 'eye', 'a-moss': 'moss', 'a-tinder': 'tinder', 'a-call': 'horn', 'a-rest': 'rest', 'a-sitwatch': 'eye',
  sleep: 'moon', early: 'moon', pack: 'pack', berries: 'berries', meal: 'meal', smoked: 'smoked', ration: 'ration', water: 'water',
};
/** Pictures for the conditions, by their id in modifiers.ts. */
export const CONDITION_ICON: Record<string, string> = {
  onARoll: 'meal', wallsAtLast: 'hut', aCold: 'shiver', salvageClock: 'hour', salvageClockTip: 'hour', vow: 'candle', wolverineFreeNights: 'cache', homesick: 'home', soakedThrough: 'thirst', betty: 'jay', nightFright: 'dread', moldyStock: 'mould',
  rotStreakTip: 'mould', shiveringTip: 'shiver', energyDebtTip: 'battery', wetBedding: 'bed', coldSnap: 'ice', medical: 'bandage', ankle: 'leg', wrist: 'hand', wet: 'thirst', wolf: 'paw', tooth: 'tooth',
};
