// Occasioni: tutto ciò che cambia da una festa all'altra. Le impostazioni di macchina, stampante e rete restano fuori.
import { STOCK } from './stock.js';
import { THEMES } from './render.js';
import { FESTE } from './feste.js';
import { byTopic } from './effetti.js';

export const LOOK = ['festa', 'eventName', 'eventSub', 'titleOn', 'subOn', 'date', 'custom', 'layouts', 'theme', 'bg', 'ink', 'accent', 'deco', 'titleColor', 'subColor', 'font', 'titleSize', 'decor', 'border', 'round',
  'logo', 'background', 'overlayL', 'overlayP', 'homeText', 'qrText', 'thanksText', 'homeTitle', 'homeTitleOn', 'homeFont', 'homeTitleSize', 'homeBg', 'homeInk', 'homeBtn', 'homeBtnInk', 'homeBtnSize', 'homeShape',
  'homeDecor', 'homeImage', 'homeShade', 'homePos', 'homeLogo', 'homeNames', 'galleryText', 'cheeseText', 'startText', 'readyText', 'countSound', 'shotSound', 'readyMusic', 'xmas', 'bdFixed', 'bdOff', 'fxList', 'fxFixed', 'bgMusic'];
export const snapshot = (c) => structuredClone(Object.fromEntries(LOOK.filter((k) => c[k] !== undefined).map((k) => [k, c[k]])));

const noXmas = ['scene', 'sfondi'].flatMap((k) => Object.keys(STOCK[k]).map((id) => `f:stock:${k}/${id}`)).concat('bosco');
// Sfondo delle schermate e delle stampe e luogo dietro alle persone, per le feste che li hanno
const pics = (k) => (STOCK.sfondi[k]?.festa ? { background: `stock:sfondi/${k}`, decor: 'nessuna', bdFixed: `f:stock:scene/${k}`, bdOff: noXmas.filter((x) => x !== `f:stock:scene/${k}`) } : { bdOff: noXmas, bdFixed: 'stelle' });
const T = (label, theme, o, topics = [theme, 'festa']) => ({ label, look: () => { const { label: _, ...t } = THEMES[theme]; return { ...t, theme, festa: FESTE[theme] ? theme : 'semplice', cheeseText: FESTE[theme]?.posa || 'Sorridete!', eventName: label, eventSub: '', xmas: false, ...pics(FESTE[theme] ? theme : ''), countSound: 'marimba', fxList: byTopic(...topics), ...o }; } });
export const READYMADE = {
  natale: { label: 'Natale', look: () => ({ background: 'stock:sfondi/velluto', decor: 'nessuna' }) },
  compleanno: T('Compleanno', 'compleanno', { bgMusic: 'festa', eventName: 'Buon Compleanno', readyMusic: 'compleanno', homeShape: 'tondi' }),
  matrimonio: T('Matrimonio', 'matrimonio', { bgMusic: 'romantica', eventName: 'Viva gli Sposi', readyMusic: 'nozze', countSound: 'campanelli', homeShape: 'tondi' }),
  capodanno: T('Capodanno', 'capodanno', { background: 'stock:sfondi/capodanno', decor: 'nessuna', bdFixed: 'f:stock:scene/terrazza', bdOff: noXmas.filter((x) => x !== 'f:stock:scene/terrazza'), bgMusic: 'festa', eventName: 'Buon Anno', readyMusic: 'fanfara', countSound: 'timpani' }),
  halloween: T('Halloween', 'halloween', { bgMusic: 'brivido', readyMusic: 'brivido', countSound: 'legno', homeText: 'Scegli, se hai coraggio' }),
  epifania: T('Epifania', 'epifania', { bgMusic: 'carillon', eventName: 'Buona Epifania', readyMusic: 'magia', countSound: 'slitta' }, ['natale', 'halloween', 'festa']),
  carnevale: T('Carnevale', 'carnevale', { bgMusic: 'festa', eventName: 'Viva il Carnevale', readyMusic: 'festa', homeShape: 'tondi' }, ['festa', 'compleanno', 'halloween']),
  pasqua: T('Pasqua', 'pasqua', { bgMusic: 'salotto', eventName: 'Buona Pasqua', readyMusic: 'magia', countSound: 'campanelli', homeShape: 'tondi' }, ['festa', 'battesimo']),
  estate: T('Estate', 'estate', { bgMusic: 'festa', eventName: 'Festa d\'estate', readyMusic: 'festa', homeShape: 'tondi' }, ['festa', 'compleanno']),
  diciotto: T('18 anni', 'diciotto', { bgMusic: 'festa', eventName: 'I miei 18 anni', readyMusic: 'compleanno', countSound: 'timpani' }, ['compleanno', 'capodanno', 'festa']),
  anniversario: T('Anniversario', 'anniversario', { bgMusic: 'romantica', eventName: 'Buon Anniversario', readyMusic: 'magia', countSound: 'campanelli', homeShape: 'tondi' }, ['matrimonio', 'amore', 'festa']),
  nascita: T('Nascita', 'nascita', { bgMusic: 'romantica', eventName: 'Un dolce arrivo', readyMusic: 'magia', countSound: 'campanelli', homeShape: 'tondi' }, ['battesimo', 'compleanno']),
  comunione: T('Comunione e cresima', 'comunione', { bgMusic: 'romantica', eventName: 'La mia Comunione', readyMusic: 'campane', countSound: 'campanelli', homeShape: 'tondi' }, ['battesimo', 'festa']),
  laurea: T('Laurea', 'laurea', { bgMusic: 'salotto', eventName: 'Congratulazioni', readyMusic: 'fanfara', countSound: 'timpani' }),
  battesimo: T('Battesimo', 'battesimo', { bgMusic: 'romantica', eventName: 'Il mio Battesimo', readyMusic: 'magia', countSound: 'campanelli', homeShape: 'tondi' }),
  amore: T('San Valentino', 'amore', { bgMusic: 'romantica', readyMusic: 'magia', countSound: 'campanelli', homeShape: 'tondi' }),
  festa: T('Festa', 'festa', { bgMusic: 'festa', eventName: 'Che Festa!', cheeseText: '*', readyMusic: 'festa' }, ['festa', 'compleanno', 'capodanno']),
  semplice: T('Semplice', 'chiaro', { festa: 'semplice', bgMusic: 'salotto', eventName: 'Il tuo evento', readyMusic: 'magia', homeShape: 'dritti' }, ['festa', 'laurea']),
};
