// Raccolta di sfondi e cornici compresi nel programma. Ogni immagine ha una versione per formato:
// o = orizzontale, v = verticale, s = striscia. Nelle impostazioni si salva "stock:sfondi/bosco".
export const STOCK = {
  sfondi: {
    bosco: { label: 'Bosco innevato', forms: 'ovs', bg: '#dfeaf1', ink: '#12304a', accent: '#8c2130', festa: 'natale' },
    villaggio: { label: 'Villaggio di Natale', forms: 'ovs', bg: '#dfeaf1', ink: '#12304a', accent: '#8c2130', festa: 'natale' },
    legno: { label: 'Legno e abete', forms: 'ovs', bg: '#4a2f1b', ink: '#fff4dc', accent: '#ffd27a', festa: 'natale' },
    velluto: { label: 'Velluto rosso', forms: 'ovs', bg: '#6d1019', ink: '#fff1cf', accent: '#f0c869', festa: 'natale' },
    luci: { label: 'Luci dorate', forms: 'ovs', bg: '#f0dfbd', ink: '#5a3510', accent: '#8a5a1c', festa: 'natale' },
    caminetto: { label: 'Caminetto', forms: 'ovs', bg: '#4a2b18', ink: '#fff4dc', accent: '#ffd27a', festa: 'natale' },
    capodanno: { label: 'Capodanno', forms: 'ovs', bg: '#161514', ink: '#fff1cf', accent: '#f0c869', festa: 'capodanno' },
    compleanno: { label: 'Compleanno', forms: 'ovs', bg: '#46287a', ink: '#ffffff', accent: '#ff7f8f', festa: 'compleanno' },
    diciotto: { label: '18 anni', forms: 'ovs', bg: '#15120d', ink: '#fff3d6', accent: '#e3b04b', festa: 'diciotto' },
    matrimonio: { label: 'Matrimonio', forms: 'ovs', bg: '#f6f1ea', ink: '#4d4338', accent: '#c98f86', festa: 'matrimonio' },
    anniversario: { label: 'Anniversario', forms: 'ovs', bg: '#efe0c8', ink: '#573a20', accent: '#b5843c', festa: 'anniversario' },
    amore: { label: 'San Valentino', forms: 'ovs', bg: '#9d0f24', ink: '#fff3f0', accent: '#ffb3c0', festa: 'amore' },
    laurea: { label: 'Laurea', forms: 'ovs', bg: '#6a1f2b', ink: '#fff6e0', accent: '#e6b84c', festa: 'laurea' },
    battesimo: { label: 'Battesimo', forms: 'ovs', bg: '#dcebf5', ink: '#2f4d66', accent: '#7fb0d6', festa: 'battesimo' },
    comunione: { label: 'Comunione e cresima', forms: 'ovs', bg: '#fbf6ea', ink: '#5a4728', accent: '#d3a94c', festa: 'comunione' },
    nascita: { label: 'Nascita', forms: 'ovs', bg: '#f7ecdd', ink: '#4a4f6b', accent: '#e98fa6', festa: 'nascita' },
    halloween: { label: 'Halloween', forms: 'ovs', bg: '#2a1650', ink: '#fff0dc', accent: '#ff8a1f', festa: 'halloween' },
    carnevale: { label: 'Carnevale', forms: 'ovs', bg: '#6fcbd2', ink: '#3b1452', accent: '#d8357f', festa: 'carnevale' },
    pasqua: { label: 'Pasqua', forms: 'ovs', bg: '#e2f1e0', ink: '#35533d', accent: '#e78aa9', festa: 'pasqua' },
    epifania: { label: 'Epifania', forms: 'ovs', bg: '#20344e', ink: '#fff2d8', accent: '#f0a83a', festa: 'epifania' },
    estate: { label: 'Estate', forms: 'ovs', bg: '#c4e9ee', ink: '#0f4f5c', accent: '#ef6a3c', festa: 'estate' },
    festa: { label: 'Festa', forms: 'ovs', bg: '#f8bd2f', ink: '#2b1a52', accent: '#d93a62', festa: 'festa' },
  },
  scene: { // solo per lo sfondo verde
    slitta: { label: 'Slitta di Babbo Natale', forms: 'o' },
    laboratorio: { label: 'Laboratorio degli elfi', forms: 'o' },
    palla: { label: 'Palla di neve', forms: 'o' },
    zenzero: { label: 'Casa di pan di zenzero', forms: 'o' },
    regali: { label: 'Montagna di regali', forms: 'o' },
    baita: { label: 'Baita e aurora', forms: 'o' },
    mercatino: { label: 'Mercatino di Natale', forms: 'o' },
    terrazza: { label: 'Capodanno in terrazza', forms: 'o' },
    compleanno: { label: 'Sala del compleanno', forms: 'o', festa: 'compleanno' },
    diciotto: { label: 'Salone oro e nero', forms: 'o', festa: 'diciotto' },
    matrimonio: { label: 'Giardino in villa', forms: 'o', festa: 'matrimonio' },
    anniversario: { label: 'Terrazza sul lago', forms: 'o', festa: 'anniversario' },
    amore: { label: 'Parigi al tramonto', forms: 'o', festa: 'amore' },
    laurea: { label: 'Chiostro dell\'università', forms: 'o', festa: 'laurea' },
    battesimo: { label: 'Giardino celeste', forms: 'o', festa: 'battesimo' },
    comunione: { label: 'Chiesetta tra gli ulivi', forms: 'o', festa: 'comunione' },
    nascita: { label: 'Stanza degli orsetti', forms: 'o', festa: 'nascita' },
    halloween: { label: 'Casa stregata', forms: 'o', festa: 'halloween' },
    carnevale: { label: 'Venezia di sera', forms: 'o', festa: 'carnevale' },
    pasqua: { label: 'Prato di Pasqua', forms: 'o', festa: 'pasqua' },
    epifania: { label: 'Cucina della Befana', forms: 'o', festa: 'epifania' },
    estate: { label: 'Spiaggia al tramonto', forms: 'o', festa: 'estate' },
    festa: { label: 'Discoteca', forms: 'o', festa: 'festa' },
  },
  cornici: {
    fiocchi: { label: 'Fiocchi rossi', forms: 'ov', bg: '#7d1522' },
    palline: { label: 'Palline', forms: 'ov', bg: '#5c1520' },
    biscotti: { label: 'Pan di zenzero', forms: 'ov', bg: '#5a3420' },
    argento: { label: 'Argento', forms: 'ov', bg: '#4a6278' },
    lucine: { label: 'Lucine colorate', forms: 'ov', bg: '#14342a' },
    fuochi: { label: 'Fuochi d\'artificio', forms: 'ov', bg: '#14121f' },
  },
};
export const formOf = (w, h) => (w / h < 0.5 ? 's' : w > h ? 'o' : 'v');
export const stockItem = (n) => { const [kind, id] = n.startsWith('stock:') ? n.slice(6).split('/') : []; return STOCK[kind]?.[id]; };
export function stockUrl(n, w = 3, h = 2, small) {
  const it = stockItem(n), f = formOf(w, h);
  if (!it) return '';
  return `booth://app/stock/${n.slice(6)}-${it.forms.includes(f) ? f : f === 's' ? 'v' : it.forms[0]}${small ? '-p' : ''}.webp`;
}
