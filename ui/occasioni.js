// Occasioni: tutto ciò che cambia da una festa all'altra. Le impostazioni di macchina, stampante e rete restano fuori.
import { STOCK } from './stock.js';
import { THEMES } from './render.js';
import { byTopic } from './effetti.js';

export const LOOK = ['eventName', 'eventSub', 'titleOn', 'subOn', 'date', 'custom', 'layouts', 'theme', 'bg', 'ink', 'accent', 'deco', 'titleColor', 'subColor', 'font', 'titleSize', 'decor', 'border', 'round',
  'logo', 'background', 'overlayL', 'overlayP', 'homeText', 'qrText', 'thanksText', 'homeTitle', 'homeTitleOn', 'homeFont', 'homeTitleSize', 'homeBg', 'homeInk', 'homeBtn', 'homeBtnInk', 'homeBtnSize', 'homeShape',
  'homeDecor', 'homeImage', 'homeShade', 'homePos', 'homeLogo', 'homeNames', 'galleryText', 'cheeseText', 'startText', 'readyText', 'countSound', 'shotSound', 'readyMusic', 'xmas', 'bdFixed', 'bdOff', 'fxList', 'fxFixed', 'bgMusic'];
export const snapshot = (c) => structuredClone(Object.fromEntries(LOOK.filter((k) => c[k] !== undefined).map((k) => [k, c[k]])));

const noXmas = ['scene', 'sfondi'].flatMap((k) => Object.keys(STOCK[k]).map((id) => `f:stock:${k}/${id}`)).concat('bosco');
const T = (label, theme, o, topics = [theme, 'festa']) => ({ label, look: () => { const { label: _, ...t } = THEMES[theme]; return { ...t, theme, eventName: label, eventSub: '', xmas: false, bdOff: noXmas, bdFixed: 'stelle', countSound: 'marimba', fxList: byTopic(...topics), ...o }; } });
export const READYMADE = {
  natale: { label: 'Natale', look: () => ({}) },
  compleanno: T('Compleanno', 'compleanno', { bgMusic: 'festa', eventName: 'Buon Compleanno', cheeseText: 'Fate una faccia buffa!', readyMusic: 'compleanno', homeShape: 'tondi', bdFixed: 'luci' }),
  matrimonio: T('Matrimonio', 'matrimonio', { bgMusic: 'romantica', eventName: 'Viva gli Sposi', cheeseText: 'Mandate un bacio!', readyMusic: 'nozze', countSound: 'campanelli', homeShape: 'tondi', bdFixed: 'mare' }),
  capodanno: T('Capodanno', 'capodanno', { bgMusic: 'festa', eventName: 'Buon Anno', cheeseText: 'Tutti insieme: auguri!', readyMusic: 'fanfara', countSound: 'timpani' }),
  halloween: T('Halloween', 'halloween', { bgMusic: 'brivido', cheeseText: 'Fate una faccia buffa!', readyMusic: 'brivido', countSound: 'legno', homeText: 'Scegli, se hai coraggio' }),
  laurea: T('Laurea', 'laurea', { bgMusic: 'salotto', eventName: 'Congratulazioni', readyMusic: 'fanfara', countSound: 'timpani' }),
  battesimo: T('Battesimo', 'battesimo', { bgMusic: 'romantica', eventName: 'Il mio Battesimo', readyMusic: 'magia', countSound: 'campanelli', homeShape: 'tondi', bdFixed: 'mare' }),
  amore: T('San Valentino', 'amore', { bgMusic: 'romantica', cheeseText: 'Mandate un bacio!', readyMusic: 'magia', countSound: 'campanelli', homeShape: 'tondi', bdFixed: 'mare' }),
  festa: T('Festa', 'festa', { bgMusic: 'festa', eventName: 'Che Festa!', cheeseText: '*', readyMusic: 'festa', bdFixed: 'luci' }, ['festa', 'compleanno', 'capodanno']),
  semplice: T('Semplice', 'chiaro', { bgMusic: 'salotto', eventName: 'Il tuo evento', readyMusic: 'magia', homeShape: 'dritti' }, ['festa', 'laurea']),
};
