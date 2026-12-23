// Raccolta di sfondi e cornici compresi nel programma. Ogni immagine ha una versione per formato:
// o = orizzontale, v = verticale, s = striscia. Nelle impostazioni si salva "stock:sfondi/bosco".
export const STOCK = {
  sfondi: {
    bosco: { label: 'Bosco innevato', forms: 'ovs', bg: '#dfeaf1', ink: '#12304a', accent: '#8c2130' },
    villaggio: { label: 'Villaggio di Natale', forms: 'ovs', bg: '#dfeaf1', ink: '#12304a', accent: '#8c2130' },
    legno: { label: 'Legno e abete', forms: 'ovs', bg: '#4a2f1b', ink: '#fff4dc', accent: '#ffd27a' },
    velluto: { label: 'Velluto rosso', forms: 'ovs', bg: '#6d1019', ink: '#fff1cf', accent: '#f0c869' },
    luci: { label: 'Luci dorate', forms: 'ovs', bg: '#f0dfbd', ink: '#5a3510', accent: '#8a5a1c' },
    caminetto: { label: 'Caminetto', forms: 'ovs', bg: '#4a2b18', ink: '#fff4dc', accent: '#ffd27a' },
    capodanno: { label: 'Capodanno', forms: 'ovs', bg: '#161514', ink: '#fff1cf', accent: '#f0c869' },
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
