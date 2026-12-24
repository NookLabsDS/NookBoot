// Effetti che seguono il viso. Il viso si trova sul PC con MediaPipe (ui/viso, licenza Apache 2.0): nessuna immagine esce dal photobooth.
// Gli oggetti sono immagini 3D in ui/effetti, fatte apposta per NookBooth (scripts/effetti). PICS dice dove vanno: centro e misura rispetto al punto fra gli occhi, in larghezze del viso.
import { PICS } from './effetti-misure.js';
import { reshape, swapFaces, WARPS, fall, FALLS, tools } from './filtri.js';
import { paintFace, onObject, OBJECTS, PAINTS, sheetPic, fourEyes, upsideDown, cry, rainbow, flames, lasers, heartEyes } from './trucchi.js';
import { dress, clothPic, CLOTHES, HAIR } from './vestiti.js';
import { stylize, isStyle } from './stili.js';

const TAU = Math.PI * 2;
// h: consiglio, f: fogli dei trucchi, m: cosa fa la bocca o gli occhi, w: filtro del viso da usare
// n: nome, s: parte del viso, t: temi, p: pezzi (se diversi dal nome), i: simbolo per i filtri che cambiano il viso
export const EFFECTS = {
  // ---------- filtri ----------
  cagnolino: { n: 'Cagnolino', s: 'tipo', t: ['compleanno', 'festa'], p: ['orecchiecane', 'cane', 'lingua'] },
  gattino: { n: 'Gattino', s: 'tipo', t: ['compleanno', 'festa', 'halloween'], p: ['gatto', 'micio'] },
  coniglietto: { n: 'Coniglietto', s: 'tipo', t: ['compleanno', 'festa', 'battesimo'], p: ['coniglio', 'micio'] },
  rennina: { n: 'Renna Rudolph', s: 'tipo', t: ['natale'], p: ['renna', 'nasorosso'] },
  santa: { n: 'Babbo Natale', s: 'tipo', t: ['natale'], p: ['babbo', 'barbababbo'] },
  occhioni: { n: 'Occhioni', s: 'viso', t: ['compleanno', 'festa'], i: '👀' },
  boccona: { n: 'Boccona', s: 'viso', t: ['compleanno', 'festa'], i: '👄' },
  nasone: { n: 'Nasone', s: 'viso', t: ['compleanno', 'festa'], i: '👃' },
  faccione: { n: 'Faccione', s: 'viso', t: ['compleanno', 'festa', 'laurea'], i: '🎈' },
  alieno: { n: 'Alieno', s: 'viso', t: ['halloween', 'festa', 'capodanno'], i: '👽' },
  scambio: { n: 'Scambio di facce', s: 'viso', t: ['compleanno', 'festa', 'capodanno', 'matrimonio'], i: '🔄' },
  liscia: { n: 'Pelle liscia', s: 'viso', t: ['matrimonio', 'amore', 'laurea'], i: '✨' },
  trucco: { n: 'Trucco da festa', s: 'viso', t: ['matrimonio', 'amore', 'capodanno'], i: '💄' },
  testina: { n: 'Faccino', s: 'viso', t: ['compleanno', 'festa'], i: '🐣' },
  boccuccia: { n: 'Boccuccia', s: 'viso', t: ['compleanno', 'festa', 'amore'], i: '😗' },
  guanciotte: { n: 'Guanciotte', s: 'viso', t: ['compleanno', 'festa', 'battesimo'], i: '🐹' },
  faccialunga: { n: 'Faccia lunga', s: 'viso', t: ['compleanno', 'festa'], i: '🐴' },
  faccialarga: { n: 'Faccia larga', s: 'viso', t: ['compleanno', 'festa'], i: '🐸' },
  specchio: { n: 'Specchio', s: 'viso', t: ['compleanno', 'festa'], i: '🌗' },
  specchio2: { n: 'Specchio 2', s: 'viso', t: ['compleanno', 'festa'], i: '🌓' },
  boccocchi: { n: 'Tre bocche', s: 'viso', t: ['halloween', 'festa', 'compleanno'], i: '😮' },
  pupazzo: { n: 'Pupazzo di neve', s: 'tipo', t: ['natale'], p: ['cilindro', 'carota', 'sciarpa'] },
  ghiaccio: { n: 'Regina dei ghiacci', s: 'tipo', t: ['natale', 'capodanno'], p: ['velo', 'stelline'] },
  vampiretto: { n: 'Vampiro', s: 'tipo', t: ['halloween'], p: ['vampiro'], i: '🧛' },
  zombi: { n: 'Zombi', s: 'viso', t: ['halloween'], i: '🧟' },
  stregaverde: { n: 'Strega', s: 'tipo', t: ['halloween'], p: ['strega'] },
  diavoletto: { n: 'Diavoletto', s: 'tipo', t: ['halloween', 'festa'], p: ['diavolo'] },
  angioletto: { n: 'Angioletto', s: 'tipo', t: ['natale', 'battesimo', 'amore'], p: ['aureola', 'stelline'], w: 'liscia' },
  piratone: { n: 'Pirata', s: 'tipo', t: ['festa', 'compleanno', 'halloween'], p: ['pirata', 'barbanera'] },
  sposina: { n: 'Sposa', s: 'tipo', t: ['matrimonio'], p: ['velo'], w: 'trucco' },
  signore: { n: 'Gran signore', s: 'tipo', t: ['matrimonio', 'capodanno'], p: ['cilindro', 'manubrio', 'papillon'] },
  laureato: { n: 'Laureato', s: 'tipo', t: ['laurea'], p: ['tocco', 'tondi', 'papillon'] },
  arcobaleno: { n: 'Arcobaleno', h: 'Apri la bocca!', s: 'viso', t: ['compleanno', 'festa'], i: '🌈', m: 'arcobaleno' },
  drago: { n: 'Drago', h: 'Apri la bocca!', s: 'viso', t: ['compleanno', 'festa', 'halloween'], i: '🐉', m: 'fiamme' },
  laser: { n: 'Laser dagli occhi', s: 'viso', t: ['compleanno', 'festa', 'halloween'], i: '🔴', m: 'laser' },
  innamorato: { n: 'Innamorato', s: 'viso', t: ['amore', 'matrimonio', 'compleanno'], i: '😍', m: 'cuori' },
  piantone: { n: 'Pianto', s: 'viso', t: ['compleanno', 'festa'], i: '😭', m: 'pianto' },
  sorrisone: { n: 'Sorrisone', s: 'viso', t: ['compleanno', 'festa'], i: '😁' },
  musone: { n: 'Musone', s: 'viso', t: ['compleanno', 'festa'], i: '☹️' },
  arrabbiato: { n: 'Arrabbiato', s: 'viso', t: ['compleanno', 'festa'], i: '😡' },
  bebe: { n: 'Bebè', s: 'viso', t: ['compleanno', 'festa', 'battesimo'], i: '👶' },
  glamour: { n: 'Super glamour', s: 'viso', t: ['matrimonio', 'capodanno', 'amore'], i: '👑' },
  occhiazzurri: { n: 'Occhi azzurri', s: 'viso', t: ['matrimonio', 'amore', 'festa'], i: '🔵' },
  occhiverdi: { n: 'Occhi verdi', s: 'viso', t: ['matrimonio', 'amore', 'festa'], i: '🟢' },
  occhiviola: { n: 'Occhi viola', s: 'viso', t: ['compleanno', 'festa'], i: '🟣' },
  occhidoro: { n: 'Occhi d’oro', s: 'viso', t: ['capodanno', 'halloween', 'festa'], i: '🟡' },
  quattrocchi: { n: 'Quattro occhi', s: 'viso', t: ['compleanno', 'festa', 'halloween'], i: '👀', m: 'quattro' },
  sottosopra: { n: 'Faccia sottosopra', s: 'viso', t: ['compleanno', 'festa'], i: '🙃', m: 'sottosopra' },
  nonno: { n: 'Nonno', s: 'tipo', t: ['compleanno', 'festa'], p: ['tondi', 'folti'], g: true, f: ['rughe', 'ciglia'] },
  nonna: { n: 'Nonna', s: 'tipo', t: ['compleanno', 'festa'], p: ['tondi'], f: ['rughe', 'ciglia'], i: '👵' },
  orsetto: { n: 'Orsetto', s: 'tipo', t: ['compleanno', 'festa', 'battesimo'], p: ['orso', 'cane'] },
  volpina: { n: 'Volpe', s: 'tipo', t: ['compleanno', 'festa'], p: ['volpe', 'micio'] },
  topino: { n: 'Topino', s: 'tipo', t: ['compleanno', 'festa'], p: ['topo', 'micio'] },
  maialino: { n: 'Maialino', s: 'tipo', t: ['compleanno', 'festa'], p: ['maiale', 'musomaiale'] },
  leoncino: { n: 'Leone', s: 'tipo', t: ['compleanno', 'festa'], p: ['leone', 'micio'] },
  unicornino: { n: 'Unicorno', s: 'tipo', t: ['compleanno', 'festa', 'battesimo'], p: ['unicorno', 'stelline'] },
  sciatore: { n: 'Sciatore', s: 'tipo', t: ['natale', 'capodanno'], p: ['sci', 'sciarpa'] },
  messicano: { n: 'Messicano', s: 'tipo', t: ['compleanno', 'festa'], p: ['sombrero', 'folti'] },
  gamer: { n: 'Gamer', s: 'tipo', t: ['compleanno', 'festa', 'laurea'], p: ['cuffie', 'pixel'] },
  // ---------- trucchi dipinti ----------
  trtigre: { n: 'Tigre', s: 'trucco', t: ['compleanno', 'festa', 'halloween'], f: ['tigre'] },
  trleopardo: { n: 'Leopardo', s: 'trucco', t: ['compleanno', 'festa'], f: ['leopardo'] },
  trfarfalla: { n: 'Farfalla', s: 'trucco', t: ['compleanno', 'festa', 'amore'], f: ['farfalla'] },
  trteschio: { n: 'Teschio messicano', s: 'trucco', t: ['halloween', 'festa'], f: ['teschio'] },
  trclown: { n: 'Clown', s: 'trucco', t: ['compleanno', 'festa', 'halloween'], f: ['clown'] },
  trpanda: { n: 'Panda', s: 'trucco', t: ['compleanno', 'festa'], f: ['panda'] },
  trzebra: { n: 'Zebra', s: 'trucco', t: ['compleanno', 'festa'], f: ['zebra'] },
  trtricolore: { n: 'Tricolore', s: 'trucco', t: ['festa', 'laurea'], f: ['tricolore'] },
  trragnatela: { n: 'Ragnatela', s: 'trucco', t: ['halloween'], f: ['ragnatela'] },
  trbrina: { n: 'Fiocchi di neve', s: 'trucco', t: ['natale', 'capodanno'], f: ['brina'] },
  trglitter: { n: 'Glitter', s: 'trucco', t: ['capodanno', 'compleanno', 'festa', 'matrimonio'], f: ['glitter'] },
  trzucca: { n: 'Zucca dipinta', s: 'trucco', t: ['halloween'], f: ['zuccoso'] },
  trcuciture: { n: 'Cuciture', s: 'trucco', t: ['halloween'], f: ['cuciture'] },
  trmimo: { n: 'Mimo', s: 'trucco', t: ['compleanno', 'festa'], f: ['mimo'] },
  trlentiggini: { n: 'Lentiggini', s: 'trucco', t: ['amore', 'battesimo', 'laurea'], f: ['lentiggini'] },
  trcerbiatto: { n: 'Cerbiatto', s: 'trucco', t: ['compleanno', 'festa', 'natale'], f: ['cerbiatto'] },
  trsirena: { n: 'Sirena', s: 'trucco', t: ['compleanno', 'festa'], f: ['sirena'] },
  trdorato: { n: 'Statua d’oro', s: 'trucco', t: ['capodanno', 'festa'], f: ['dorato'] },
  trmarmo: { n: 'Statua di marmo', s: 'trucco', t: ['festa', 'halloween'], f: ['marmo'] },
  trrobot: { n: 'Robot', s: 'trucco', t: ['compleanno', 'festa'], f: ['robot'] },
  trcranio: { n: 'Teschio', s: 'trucco', t: ['halloween'], f: ['cranio'] },
  trgalassia: { n: 'Galassia', s: 'trucco', t: ['capodanno', 'festa'], f: ['galassia'] },
  trmicetta: { n: 'Micetta', s: 'trucco', t: ['compleanno', 'festa'], f: ['micetta'] },
  trmaschera: { n: 'Maschera da eroe', s: 'trucco', t: ['compleanno', 'festa'], f: ['maschera'] },
  trinnamorata: { n: 'Cuori', s: 'trucco', t: ['amore', 'matrimonio', 'compleanno'], f: ['innamorata'] },
  // ---------- vestiti e capelli (ui/vestiti.js) ----------
  v_babbo: { n: 'Babbo Natale', s: 'vestito', t: ['natale'], v: 'babbo' },
  v_elfo: { n: 'Elfo', s: 'vestito', t: ['natale'], v: 'elfo' },
  v_renna: { n: 'Renna', s: 'vestito', t: ['natale'], v: 'renna' },
  v_maglione: { n: 'Maglione natalizio', s: 'vestito', t: ['natale'], v: 'maglione' },
  v_smoking: { n: 'Smoking', s: 'vestito', t: ['matrimonio', 'capodanno', 'laurea'], v: 'smoking' },
  v_sposo: { n: 'Sposo', s: 'vestito', t: ['matrimonio'], v: 'sposo' },
  v_pizzo: { n: 'Pizzo bianco', s: 'vestito', t: ['matrimonio', 'battesimo'], v: 'pizzo' },
  v_principe: { n: 'Principe', s: 'vestito', t: ['compleanno', 'festa', 'matrimonio'], v: 'principe' },
  v_oro: { n: 'Paillettes oro', s: 'vestito', t: ['capodanno', 'festa', 'compleanno'], v: 'oro' },
  v_argento: { n: 'Paillettes argento', s: 'vestito', t: ['capodanno', 'festa'], v: 'argento' },
  v_fucsia: { n: 'Paillettes fucsia', s: 'vestito', t: ['capodanno', 'festa', 'amore'], v: 'fucsia' },
  v_marinaio: { n: 'Marinaio', s: 'vestito', t: ['compleanno', 'festa'], v: 'marinaio' },
  v_pirata: { n: 'Pirata', s: 'vestito', t: ['compleanno', 'festa', 'halloween'], v: 'pirata' },
  v_scheletro: { n: 'Scheletro', s: 'vestito', t: ['halloween'], v: 'scheletro' },
  v_supereroe: { n: 'Supereroe', s: 'vestito', t: ['compleanno', 'festa'], v: 'supereroe' },
  v_chef: { n: 'Chef', s: 'vestito', t: ['compleanno', 'festa'], v: 'chef' },
  v_dottore: { n: 'Dottore', s: 'vestito', t: ['compleanno', 'festa', 'laurea'], v: 'dottore' },
  v_azzurri: { n: 'Maglia azzurra', s: 'vestito', t: ['compleanno', 'festa'], v: 'azzurri' },
  v_hawaii: { n: 'Camicia hawaiana', s: 'vestito', t: ['compleanno', 'festa'], v: 'hawaii' },
  v_jeans: { n: 'Giacca di jeans', s: 'vestito', t: ['compleanno', 'festa'], v: 'jeans' },
  v_pelle: { n: 'Giacca di pelle', s: 'vestito', t: ['compleanno', 'festa'], v: 'pelle' },
  v_scozzese: { n: 'Camicia scozzese', s: 'vestito', t: ['compleanno', 'festa', 'natale'], v: 'scozzese' },
  v_righe: { n: 'Carcerato', s: 'vestito', t: ['compleanno', 'festa', 'halloween'], v: 'righe' },
  v_leopardo: { n: 'Leopardata', s: 'vestito', t: ['compleanno', 'festa'], v: 'leopardo' },
  v_tigre: { n: 'Tigrata', s: 'vestito', t: ['compleanno', 'festa', 'halloween'], v: 'tigre' },
  v_mucca: { n: 'Mucca', s: 'vestito', t: ['compleanno', 'festa'], v: 'mucca' },
  v_mimetica: { n: 'Mimetica', s: 'vestito', t: ['compleanno', 'festa'], v: 'mimetica' },
  v_arcobaleno: { n: 'Arcobaleno', s: 'vestito', t: ['compleanno', 'festa'], v: 'arcobaleno' },
  v_galassia: { n: 'Galassia', s: 'vestito', t: ['compleanno', 'festa', 'capodanno'], v: 'galassia' },
  v_neon: { n: 'Luci al neon', s: 'vestito', t: ['capodanno', 'festa'], v: 'neon' },
  c_biondo: { n: 'Biondo', s: 'capelli', t: ['compleanno', 'festa'], c: 'biondo' },
  c_platino: { n: 'Platino', s: 'capelli', t: ['compleanno', 'festa'], c: 'platino' },
  c_rame: { n: 'Rame', s: 'capelli', t: ['compleanno', 'festa'], c: 'rame' },
  c_rosso: { n: 'Rosso', s: 'capelli', t: ['compleanno', 'festa'], c: 'rosso' },
  c_rosa: { n: 'Rosa', s: 'capelli', t: ['compleanno', 'festa'], c: 'rosa' },
  c_viola: { n: 'Viola', s: 'capelli', t: ['compleanno', 'festa'], c: 'viola' },
  c_blu: { n: 'Blu', s: 'capelli', t: ['compleanno', 'festa'], c: 'blu' },
  c_turchese: { n: 'Turchese', s: 'capelli', t: ['compleanno', 'festa'], c: 'turchese' },
  c_verde: { n: 'Verde', s: 'capelli', t: ['compleanno', 'festa'], c: 'verde' },
  c_nero: { n: 'Nero', s: 'capelli', t: ['compleanno', 'festa'], c: 'nero' },
  c_argento: { n: 'Argento', s: 'capelli', t: ['compleanno', 'festa'], c: 'argento' },
  c_arcobaleno: { n: 'Arcobaleno', s: 'capelli', t: ['compleanno', 'festa'], c: 'arcobaleno' },
  // ---------- faccia su un oggetto ----------
  arancia: { n: 'Arancia', s: 'oggetto', t: ['compleanno', 'festa'] },
  patata: { n: 'Patata', s: 'oggetto', t: ['compleanno', 'festa'] },
  biscotto: { n: 'Biscotto', s: 'oggetto', t: ['natale'] },
  pallina: { n: 'Pallina di Natale', s: 'oggetto', t: ['natale'] },
  toast: { n: 'Toast', s: 'oggetto', t: ['compleanno', 'festa'] },
  girasole: { n: 'Girasole', s: 'oggetto', t: ['compleanno', 'festa', 'amore'] },
  avocado: { n: 'Avocado', s: 'oggetto', t: ['compleanno', 'festa'] },
  luna: { n: 'Luna', s: 'oggetto', t: ['halloween', 'capodanno', 'battesimo'] },
  panettone: { n: 'Panettone', s: 'oggetto', t: ['natale'] },
  ciambella: { n: 'Ciambella', s: 'oggetto', t: ['compleanno', 'festa'] },
  pizza: { n: 'Pizza', s: 'oggetto', t: ['compleanno', 'festa'] },
  anguria: { n: 'Anguria', s: 'oggetto', t: ['compleanno', 'festa'] },
  uovo: { n: 'Uovo al tegamino', s: 'oggetto', t: ['compleanno', 'festa'] },
  fragola: { n: 'Fragola', s: 'oggetto', t: ['compleanno', 'festa', 'amore'] },
  limone: { n: 'Limone', s: 'oggetto', t: ['compleanno', 'festa'] },
  formaggio: { n: 'Formaggio', s: 'oggetto', t: ['compleanno', 'festa'] },
  zuccona: { n: 'Zucca', s: 'oggetto', t: ['halloween'] },
  cactus: { n: 'Cactus', s: 'oggetto', t: ['compleanno', 'festa'] },
  pallone: { n: 'Pallone da calcio', s: 'oggetto', t: ['compleanno', 'festa'] },
  basket: { n: 'Palla da basket', s: 'oggetto', t: ['compleanno', 'festa'] },
  // ---------- stile di tutta la foto ----------
  fumetto: { n: 'Fumetto', s: 'stile', t: ['compleanno', 'festa'], i: '💬' },
  matita: { n: 'Matita', s: 'stile', t: ['compleanno', 'festa', 'laurea'], i: '✏️' },
  acquerello: { n: 'Acquerello', s: 'stile', t: ['matrimonio', 'amore', 'battesimo'], i: '🎨' },
  popart: { n: 'Pop art', s: 'stile', t: ['compleanno', 'festa'], i: '🟨' },
  vhs: { n: 'VHS', s: 'stile', t: ['festa', 'capodanno'], i: '📼' },
  glitch: { n: 'Glitch', s: 'stile', t: ['festa', 'capodanno', 'halloween'], i: '⚡' },
  neon: { n: 'Neon', s: 'stile', t: ['capodanno', 'festa'], i: '🌃' },
  termica: { n: 'Termica', s: 'stile', t: ['compleanno', 'festa'], i: '🌡️' },
  pixelato: { n: 'Videogioco', s: 'stile', t: ['compleanno', 'festa'], i: '👾' },
  caleidoscopio: { n: 'Caleidoscopio', s: 'stile', t: ['capodanno', 'festa'], i: '🔮' },
  meta: { n: 'Gemelli', s: 'stile', t: ['compleanno', 'festa'], i: '👯' },
  quattro: { n: 'Quattro', s: 'stile', t: ['compleanno', 'festa'], i: '🔲' },
  nove: { n: 'Nove', s: 'stile', t: ['compleanno', 'festa'], i: '🔢' },
  bolla: { n: 'Bolla', s: 'stile', t: ['compleanno', 'festa'], i: '🔵' },
  onde: { n: 'Sott\'acqua', s: 'stile', t: ['compleanno', 'festa'], i: '🌊' },
  sogno: { n: 'Sogno', s: 'stile', t: ['matrimonio', 'amore', 'battesimo'], i: '💭' },
  tridi: { n: '3D rosso e blu', s: 'stile', t: ['compleanno', 'festa'], i: '🎬' },
  notturna: { n: 'Visione notturna', s: 'stile', t: ['halloween', 'festa'], i: '🔦' },
  pellicola: { n: 'Pellicola', s: 'stile', t: ['matrimonio', 'compleanno', 'laurea'], i: '🎞️' },
  scintille: { n: 'Scintille', s: 'stile', t: ['capodanno', 'natale', 'matrimonio'], i: '💫' },
  vortice: { n: 'Vortice', s: 'stile', t: ['compleanno', 'festa'], i: '🌀' },
  fantasma: { n: 'Fantasma', s: 'stile', t: ['halloween'], i: '👻' },
  vetrata: { n: 'Vetrata', s: 'stile', t: ['natale', 'matrimonio', 'battesimo'], i: '🪟' },
  banconota: { n: 'Banconota', s: 'stile', t: ['compleanno', 'festa'], i: '💶' },
  raggix: { n: 'Raggi X', s: 'stile', t: ['halloween', 'festa'], i: '🩻' },
  ologramma: { n: 'Ologramma', s: 'stile', t: ['festa', 'capodanno'], i: '🛸' },
  mosaico: { n: 'Mosaico', s: 'stile', t: ['compleanno', 'festa'], i: '🧱' },
  giornale: { n: 'Giornale', s: 'stile', t: ['compleanno', 'festa', 'laurea'], i: '📰' },
  manifesto: { n: 'Manifesto', s: 'stile', t: ['compleanno', 'festa'], i: '🖼️' },
  pioggia: { n: 'Pioggia sul vetro', s: 'stile', t: ['amore', 'festa'], i: '🌧️' },
  sole70: { n: 'Anni 70', s: 'stile', t: ['compleanno', 'festa', 'matrimonio'], i: '🌅' },
  ghiacciato: { n: 'Vetro ghiacciato', s: 'stile', t: ['natale', 'capodanno'], i: '🧊' },
  // ---------- atmosfera ----------
  nevicata: { n: 'Nevicata', s: 'aria', t: ['natale', 'capodanno'], i: '🌨️' },
  cuoricini: { n: 'Cuori', s: 'aria', t: ['amore', 'matrimonio', 'compleanno'], p: ['cuore'] },
  petali: { n: 'Petali di rosa', s: 'aria', t: ['amore', 'matrimonio', 'battesimo'], p: ['petalo'] },
  coriandoli: { n: 'Coriandoli', s: 'aria', t: ['compleanno', 'capodanno', 'festa', 'laurea'], i: '🎊' },
  stelledoro: { n: 'Stelle d\'oro', s: 'aria', t: ['natale', 'capodanno', 'festa'], p: ['stella'] },
  fuochi: { n: 'Fuochi d’artificio', s: 'aria', t: ['capodanno', 'compleanno'], i: '🎆' },
  bollicine: { n: 'Bolle di sapone', s: 'aria', t: ['battesimo', 'matrimonio', 'compleanno'], i: '🫧' },
  lucciole: { n: 'Lucciole', s: 'aria', t: ['natale', 'matrimonio', 'amore'], i: '✨' },
  palloncini: { n: 'Palloncini', s: 'aria', t: ['compleanno', 'battesimo', 'laurea', 'festa'], i: '🎈' },
  foglie: { n: 'Foglie d’autunno', s: 'aria', t: ['compleanno', 'festa'], i: '🍂' },
  // ---------- testa ----------
  babbo: { n: 'Cappello di Babbo Natale', s: 'testa', t: ['natale'] },
  elfo: { n: 'Cappello da elfo', s: 'testa', t: ['natale'] },
  renna: { n: 'Corna da renna', s: 'testa', t: ['natale'] },
  albero: { n: 'Albero in testa', s: 'testa', t: ['natale'] },
  festa: { n: 'Cappellino da festa', s: 'testa', t: ['compleanno', 'festa'] },
  corona: { n: 'Corona', s: 'testa', t: ['compleanno', 'festa', 'capodanno'] },
  torta: { n: 'Torta con candeline', s: 'testa', t: ['compleanno'] },
  cilindro: { n: 'Cilindro', s: 'testa', t: ['matrimonio', 'capodanno', 'festa'] },
  velo: { n: 'Velo da sposa', s: 'testa', t: ['matrimonio'] },
  fiori: { n: 'Coroncina di fiori', s: 'testa', t: ['matrimonio', 'battesimo', 'amore'] },
  tocco: { n: 'Tocco da laurea', s: 'testa', t: ['laurea'] },
  alloro: { n: 'Corona d\'alloro', s: 'testa', t: ['laurea'] },
  strega: { n: 'Cappello da strega', s: 'testa', t: ['halloween'] },
  diavolo: { n: 'Corna da diavolo', s: 'testa', t: ['halloween', 'festa'] },
  zucca: { n: 'Zucca in testa', s: 'testa', t: ['halloween'] },
  gatto: { n: 'Orecchie da gatto', s: 'testa', t: ['festa', 'halloween', 'compleanno'] },
  coniglio: { n: 'Orecchie da coniglio', s: 'testa', t: ['festa', 'compleanno', 'battesimo'] },
  aureola: { n: 'Aureola', s: 'testa', t: ['battesimo', 'natale', 'amore'] },
  cowboy: { n: 'Cappello da cowboy', s: 'testa', t: ['festa'] },
  pirata: { n: 'Cappello da pirata', s: 'testa', t: ['festa', 'compleanno', 'halloween'] },
  chef: { n: 'Cappello da cuoco', s: 'testa', t: ['festa'] },
  cuori: { n: 'Cerchietto con cuori', s: 'testa', t: ['amore', 'matrimonio'] },
  unicorno: { n: 'Corno da unicorno', s: 'testa', t: ['compleanno', 'festa', 'battesimo'] },
  orso: { n: 'Orecchie da orso', s: 'testa', t: ['compleanno', 'festa'] },
  topo: { n: 'Orecchie da topo', s: 'testa', t: ['compleanno', 'festa'] },
  volpe: { n: 'Orecchie da volpe', s: 'testa', t: ['compleanno', 'festa'] },
  maiale: { n: 'Orecchie da maialino', s: 'testa', t: ['compleanno', 'festa'] },
  leone: { n: 'Criniera da leone', s: 'testa', t: ['compleanno', 'festa'] },
  sombrero: { n: 'Sombrero', s: 'testa', t: ['compleanno', 'festa'] },
  vichingo: { n: 'Elmo vichingo', s: 'testa', t: ['compleanno', 'festa', 'halloween'] },
  cuffie: { n: 'Cuffie da gamer', s: 'testa', t: ['compleanno', 'festa'] },
  farfalle: { n: 'Coroncina di farfalle', s: 'testa', t: ['amore', 'matrimonio', 'compleanno', 'battesimo'] },
  regalo: { n: 'Pacco regalo', s: 'testa', t: ['natale', 'compleanno'] },
  palladineve: { n: 'Palla di neve', s: 'testa', t: ['natale'] },
  astronauta: { n: 'Casco da astronauta', s: 'testa', t: ['compleanno', 'festa'] },
  tiara: { n: 'Tiara', s: 'testa', t: ['matrimonio', 'compleanno', 'festa'] },
  capodanno: { n: 'Cilindro 2027', s: 'testa', t: ['capodanno'] },
  afro: { n: 'Parrucca afro', s: 'testa', t: ['compleanno', 'festa'] },
  clownparrucca: { n: 'Parrucca arcobaleno', s: 'testa', t: ['compleanno', 'festa'] },
  mago: { n: 'Cappello da mago', s: 'testa', t: ['compleanno', 'festa', 'halloween'] },
  romano: { n: 'Elmo romano', s: 'testa', t: ['compleanno', 'festa'] },
  faraone: { n: 'Faraone', s: 'testa', t: ['compleanno', 'festa'] },
  bombetta: { n: 'Bombetta', s: 'testa', t: ['compleanno', 'festa', 'matrimonio'] },
  basco: { n: 'Basco', s: 'testa', t: ['compleanno', 'festa'] },
  rana: { n: 'Occhi da rana', s: 'testa', t: ['compleanno', 'festa'] },
  antenne: { n: 'Antenne da ape', s: 'testa', t: ['compleanno', 'festa'] },
  antennecuore: { n: 'Antenne a cuore', s: 'testa', t: ['amore', 'compleanno', 'matrimonio'] },
  mucca: { n: 'Corna da mucca', s: 'testa', t: ['compleanno', 'festa'] },
  // ---------- occhi ----------
  sole: { n: 'Occhiali da sole', s: 'occhi', t: ['festa', 'compleanno'] },
  cuoriocchi: { n: 'Occhiali a cuore', s: 'occhi', t: ['amore', 'matrimonio', 'compleanno'] },
  stelleocchi: { n: 'Occhiali a stella', s: 'occhi', t: ['compleanno', 'capodanno', 'festa'] },
  tondi: { n: 'Occhialini tondi', s: 'occhi', t: ['laurea', 'festa', 'natale'] },
  pixel: { n: 'Occhiali pixel', s: 'occhi', t: ['festa', 'laurea'] },
  neve: { n: 'Occhiali con fiocchi di neve', s: 'occhi', t: ['natale'] },
  alberiocchi: { n: 'Occhiali con alberelli', s: 'occhi', t: ['natale'] },
  veneziana: { n: 'Maschera veneziana', s: 'occhi', t: ['capodanno', 'festa', 'matrimonio'] },
  tigre: { n: 'Maschera da supereroe', s: 'occhi', t: ['compleanno', 'halloween'] },
  anno: { n: 'Occhiali 2027', s: 'occhi', t: ['capodanno'] },
  sci: { n: 'Maschera da sci', s: 'occhi', t: ['natale', 'capodanno'] },
  monocolo: { n: 'Monocolo', s: 'occhi', t: ['matrimonio', 'festa'] },
  aviatore: { n: 'Occhiali da aviatore', s: 'occhi', t: ['compleanno', 'festa'] },
  tridocchi: { n: 'Occhiali 3D', s: 'occhi', t: ['compleanno', 'festa'] },
  sub: { n: 'Maschera da sub', s: 'occhi', t: ['compleanno', 'festa'] },
  groucho: { n: 'Occhiali con naso e baffi', s: 'occhi', t: ['compleanno', 'festa'] },
  // ---------- naso ----------
  nasorosso: { n: 'Naso rosso', s: 'naso', t: ['natale', 'compleanno', 'festa'] },
  cane: { n: 'Musetto da cane', s: 'naso', t: ['compleanno', 'festa'], p: ['cane', 'lingua'] },
  micio: { n: 'Nasino e baffi da gatto', s: 'naso', t: ['festa', 'halloween', 'compleanno'] },
  carota: { n: 'Naso da pupazzo di neve', s: 'naso', t: ['natale'] },
  musomaiale: { n: 'Naso da maialino', s: 'naso', t: ['compleanno', 'festa'] },
  // ---------- baffi e barbe ----------
  manubrio: { n: 'Baffi a manubrio', s: 'baffi', t: ['festa', 'matrimonio', 'compleanno'] },
  folti: { n: 'Baffoni', s: 'baffi', t: ['festa', 'natale'] },
  sottili: { n: 'Baffetti', s: 'baffi', t: ['festa', 'matrimonio'] },
  barbababbo: { n: 'Barba di Babbo Natale', s: 'baffi', t: ['natale'] },
  barbanera: { n: 'Barba da pirata', s: 'baffi', t: ['festa', 'halloween'] },
  // ---------- bocca ----------
  vampiro: { n: 'Denti da vampiro', s: 'bocca', t: ['halloween'] },
  bacio: { n: 'Labbra rosse', s: 'bocca', t: ['amore', 'matrimonio', 'compleanno'] },
  rosa: { n: 'Rosa in bocca', s: 'bocca', t: ['amore', 'matrimonio'] },
  trombetta: { n: 'Lingua di Menelik', s: 'bocca', t: ['capodanno', 'compleanno', 'festa'] },
  leccalecca: { n: 'Lecca lecca', s: 'bocca', t: ['compleanno', 'festa'] },
  ciuccio: { n: 'Ciuccio', s: 'bocca', t: ['compleanno', 'festa', 'battesimo'] },
  // ---------- collo ----------
  papillon: { n: 'Papillon', s: 'mento', t: ['matrimonio', 'laurea', 'capodanno'] },
  sciarpa: { n: 'Sciarpa di Natale', s: 'mento', t: ['natale'] },
  luci: { n: 'Collana di lucine', s: 'mento', t: ['natale'] },
  cravatta: { n: 'Cravatta', s: 'mento', t: ['compleanno', 'festa', 'laurea'] },
  medaglia: { n: 'Medaglia', s: 'mento', t: ['laurea', 'festa', 'compleanno'] },
  hawaii: { n: 'Collana di fiori', s: 'mento', t: ['compleanno', 'festa'] },
  perle: { n: 'Collana di perle', s: 'mento', t: ['matrimonio', 'festa'] },
  // ---------- guance ----------
  guance: { n: 'Cuoricini sulle guance', s: 'guance', t: ['amore', 'compleanno', 'battesimo'] },
  stelline: { n: 'Stelline sulle guance', s: 'guance', t: ['capodanno', 'compleanno', 'festa', 'natale'] },
};
export const SLOTS = { viso: 'Filtri', tipo: 'Personaggi', vestito: 'Vestiti', capelli: 'Capelli', trucco: 'Trucchi dipinti', oggetto: 'Faccia su…', stile: 'Stile foto', aria: 'Atmosfera', testa: 'Testa', occhi: 'Occhi', naso: 'Naso', baffi: 'Baffi e barbe', bocca: 'Bocca', mento: 'Collo', guance: 'Guance' };
export const TOPICS = { natale: 'Natale', compleanno: 'Compleanno', matrimonio: 'Matrimonio', capodanno: 'Capodanno', halloween: 'Halloween', laurea: 'Laurea', battesimo: 'Battesimo', amore: 'Amore', festa: 'Festa' };
export const byTopic = (...t) => Object.keys(EFFECTS).filter((k) => EFFECTS[k].t.some((x) => t.includes(x)));
const ORDER = ['guance', 'mento', 'bocca', 'baffi', 'naso', 'occhi', 'testa'];
// Al posto del nome si può avere una scelta a caso, diversa per ogni persona
export function surprise(list, seed) {
  const pick = (s) => { const l = list.filter((k) => EFFECTS[k]?.s === s); return l.length ? l[Math.floor(Math.abs(Math.sin(seed * 99.7 + s.length * 7.3 + s.charCodeAt(0))) * 1e4) % l.length] : null; };
  return seed % 3 === 0 ? [pick('testa'), pick('occhi')] : seed % 3 === 1 ? [pick('testa'), pick('baffi') || pick('naso')] : [pick('occhi'), pick('naso') || pick('bocca')];
}

// ---------- viso ----------
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
// Dai 478 punti (0..1) alle misure che servono, in pixel dell'immagine
function measure(l, W, H) {
  const p = (i) => [l[i].x * W, l[i].y * H, l[i].z * W], L = p(234), R = p(454), dx = R[0] - L[0], dy = R[1] - L[1], flat = Math.hypot(dx, dy), w = Math.hypot(flat, R[2] - L[2]);
  const top = p(10), chin = p(152), tall = Math.hypot(top[0] - chin[0], top[1] - chin[1], top[2] - chin[2]);
  return { x: (L[0] + R[0]) / 2, y: (L[1] + R[1]) / 2, w, cos: Math.max(0.55, flat / w), a: Math.atan2(p(263)[1] - p(33)[1], p(263)[0] - p(33)[0]), h: Math.min(1.15, Math.max(0.85, tall / w / 1.22)),
    at: { testa: top, occhi: mid(p(33), p(263)), naso: p(4), baffi: mid(p(2), p(0)), bocca: mid(p(13), p(14)), mento: chin, guance: mid(p(33), p(263)) } };
}
const HOME = { testa: 0.38, occhi: 0, naso: -0.26, baffi: -0.38, bocca: -0.5, mento: -0.87, guance: 0 }; // altezza normale di ogni punto rispetto agli occhi
const PART = { orecchiecane: 'testa', lingua: 'bocca' };
const pics = {};
const pic = (k) => (pics[k] ||= Object.assign(new Image(), { src: new URL(`effetti/${k}.webp`, import.meta.url).href }));
const pieces = (id) => EFFECTS[id]?.p || (OBJECTS[id] ? [] : null) || (PICS[id] ? [id] : []);
export const loadPics = () => Promise.all([...Object.keys(PICS).map(pic), ...PAINTS.map(sheetPic)].map((i) => { return i.complete ? null : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }); }));
export function drawEffects(g, faces, W, H, choice, list, still) {
  const all = faces.map((l, i) => ({ m: measure(l.points, W, H), pts: l.points.map((p) => ({ x: p.x * W, y: p.y * H })), ids: choice.includes('*') ? surprise(list, l.id ?? i) : choice }));
  const wear = choice.find((k) => EFFECTS[k]?.v), dye = choice.find((k) => EFFECTS[k]?.c);
  if (wear || dye) dress(tools(), g, W, H, all.map(({ m, pts }) => ({ x: pts[152].x * 0.5 + m.x * 0.5, y: m.y, chin: pts[152].y, w: m.w, a: m.a })), wear && EFFECTS[wear].v, dye && EFFECTS[dye].c, still); // per primi, sulla foto ancora com'è
  if (choice.includes('scambio')) swapFaces(g, all.map((f) => ({ pts: f.pts, w: f.m.w })), Faces.tris, still);
  for (const { m, pts, ids } of all) {
    for (const id of ids) { const k = EFFECTS[id]?.w || id; if (WARPS[k]) reshape(g, pts, m.w, k, still); for (const f of EFFECTS[id]?.f || []) paintFace(tools(), g, pts, m.w, f, Faces.tris, still); if (EFFECTS[id]?.m === 'pianto') cry(g, pts, m.w); if (EFFECTS[id]?.m === 'quattro') fourEyes(tools(), g, pts, m); if (EFFECTS[id]?.m === 'sottosopra') upsideDown(tools(), g, pts, m); }
    const obj = ids.find((k) => OBJECTS[k]); if (obj) onObject(tools(), g, pts, m, obj, pic, PICS[obj]);
    const open = Math.hypot(pts[13].x - pts[14].x, pts[13].y - pts[14].y) / m.w;
    const parts = [...new Set(ids.filter((k) => !FALLS[k]).flatMap(pieces))].map((k) => [k, PART[k] || EFFECTS[k].s]).sort((a, b) => ORDER.indexOf(a[1]) - ORDER.indexOf(b[1]));
    for (const [k, s] of parts) {
      const im = pic(k), [x, y, w, h] = PICS[k]; if ((obj && s !== 'testa' && s !== 'mento') || !im.complete || !im.naturalWidth || (k === 'lingua' && open < 0.06)) continue; // la lingua esce quando si apre la bocca
      g.save(); g.translate(m.at[s][0], m.at[s][1]); g.rotate(m.a); g.scale(m.w * m.cos, m.w * m.h * (k === 'lingua' ? Math.min(1, 0.35 + open * 3.2) : 1));
      if (k === 'folti' && ids.some((q) => EFFECTS[q].g)) g.filter = 'grayscale(1) brightness(4.2) contrast(.8)'; g.drawImage(im, x - w / 2, HOME[s] - y - h / 2, w, h); g.restore();
    }
  }
  for (const { m, pts, ids } of all) for (const id of ids) { // davanti a tutto quello che si ha addosso
    const k = EFFECTS[id]?.m; if (k === 'arcobaleno') rainbow(g, pts, m, W, H); else if (k === 'fiamme') flames(tools(), g, pts, m); else if (k === 'laser') lasers(g, pts, m, W, H); else if (k === 'cuori') heartEyes(g, pts, m, pic('cuore'));
  }
  for (const id of choice) if (FALLS[id]) fall(g, W, H, id, all.map((f) => ({ x: f.pts[4].x, y: f.pts[4].y, w: f.m.w })), pic);
  for (const id of choice) if (isStyle(id)) stylize(tools(), g, W, H, id, still);
}
// Disegno per il pulsante: solo l'effetto, al centro
export function effectIcon(id, size = 160) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), list = pieces(id).filter((k) => k !== 'lingua' || id === 'cane' || id === 'cagnolino');
  if (EFFECTS[id].i) { g.font = `${size * 0.56}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(EFFECTS[id].i, size / 2, size * 0.55); return c; }
  const cloth = EFFECTS[id].v && clothPic(EFFECTS[id].v), tint = HAIR[EFFECTS[id].c]; // vestiti: una maglietta di quella stoffa; capelli: una ciocca
  if (cloth) { const go = () => { const z = size / 100; g.save(); g.beginPath(); [[36, 10], [50, 21], [64, 10], [82, 17], [97, 41], [80, 50], [76, 42], [77, 93], [23, 93], [24, 42], [20, 50], [3, 41], [18, 17]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * z, y * z)); g.closePath(); g.clip(); g.drawImage(cloth, 90, 20, 588, 588, 0, 8 * z, size, size); const q = g.createLinearGradient(0, 0, size, 0); [[0, 0.35], [0.3, 0], [0.7, 0], [1, 0.35]].forEach(([p, a]) => q.addColorStop(p, `rgba(0,0,0,${a})`)); g.fillStyle = q; g.fillRect(0, 0, size, size); g.restore(); }; if (cloth.complete) go(); else cloth.addEventListener('load', go, { once: true }); return c; }
  if (tint) { g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const t = i / 89, x = size * (0.24 + 0.52 * t); g.strokeStyle = tint === '*' ? `hsl(${t * 320},85%,${52 + Math.sin(i * 1.7) * 12}%)` : tint; g.globalAlpha = 1; g.lineWidth = size * 0.012; g.beginPath(); g.moveTo(x, size * 0.08); g.bezierCurveTo(x - size * 0.16, size * 0.36, x + size * 0.18, size * 0.6, x - size * 0.02, size * (0.86 + 0.06 * Math.sin(i * 2.3))); g.stroke(); if (tint !== '*') { g.globalAlpha = 0.28; g.strokeStyle = i % 3 ? '#000' : '#fff'; g.lineWidth = size * 0.006; g.stroke(); } } return c; }
  const paper = EFFECTS[id].s === 'trucco' && sheetPic(EFFECTS[id].f[0]); // trucchi: il foglio su un ovale color pelle
  if (paper) { const go = () => { const q = g.createRadialGradient(size * 0.45, size * 0.4, 0, size / 2, size / 2, size * 0.55); q.addColorStop(0, '#f0c5a4'); q.addColorStop(1, '#b98360'); g.fillStyle = q; g.beginPath(); g.ellipse(size / 2, size / 2, size * 0.36, size * 0.46, 0, 0, TAU); g.fill(); g.drawImage(paper, size * 0.04, size * 0.04, size * 0.92, size * 0.92); }; if (paper.complete) go(); else paper.addEventListener('load', go, { once: true }); return c; }
  if (OBJECTS[id]) list.push(id);
  const b = [9, 9, -9, -9]; for (const k of list) { const q = PICS[k].slice(4); b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3]); }
  const k = (size * 0.92) / Math.max(b[2] - b[0], b[3] - b[1]), draw = () => {
    if (list.some((n) => !pic(n).naturalWidth)) return;
    g.save(); g.translate(size / 2, size / 2); g.scale(k, k); g.translate(-(b[0] + b[2]) / 2, (b[1] + b[3]) / 2);
    g.beginPath(); g.rect(b[0], -b[3], b[2] - b[0], b[3] - b[1]); g.clip();
    for (const n of list) { const [x, y, w, h] = PICS[n]; g.drawImage(pic(n), x - w / 2, -y - h / 2, w, h); } g.restore();
  };
  if (list.every((n) => pic(n).complete)) draw(); else for (const n of list) pic(n).addEventListener('load', () => { if (list.every((q) => pic(q).complete)) draw(); }, { once: true });
  return c;
}

// Il motore sta nel pacchetto compresso: si apre una volta sola
let engine = null;
export const motore = () => (engine ||= (async () => { const r = await fetch(new URL('viso/motore.wasm.gz', import.meta.url)); return URL.createObjectURL(new Blob([await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()], { type: 'application/wasm' })); })().catch((e) => { engine = null; throw e; }));
// Filo a parte per i visi dal vivo (visi-worker.js)
export const speed = { info: null };
const store = (v) => { try { if (v === undefined) return localStorage.getItem('visiGpu'); if (v) localStorage.setItem('visiGpu', v); else localStorage.removeItem('visiGpu'); } catch { /* si prova e basta */ } };
function helper() {
  return new Promise((ok, no) => {
    const w = new Worker(new URL('visi-worker.js', import.meta.url)); let wait = null, timer = 0;
    const die = (m) => { clearTimeout(timer); w.terminate(); const e = new Error('visi: ' + m); no(e); wait?.[1](e); wait = null; };
    const stop = () => die('fermato'), arm = (ms) => { clearTimeout(timer); timer = setTimeout(() => die('non risponde'), ms); };
    let line = Promise.resolve(); const one = (im) => new Promise((a, b) => { wait = [a, b]; arm(8000); w.postMessage({ im }, [im]); }), find = (im) => (line = line.catch(() => {}).then(() => one(im))); // uno alla volta
    w.onerror = (e) => die(e.message || 'non parte');
    w.onmessage = ({ data: d }) => {
      if (d.trying) return store('provo'); if (d.dead) return die(d.dead); clearTimeout(timer);
      if (d.ready) { store(d.ready.error ? 'no' : ''); speed.info = d.ready; return ok({ find, stop }); }
      const [a, b] = wait || []; wait = null; if (d.failed) return b?.(new Error(d.failed));
      const N = d.n ? d.out.length / 3 / d.n : 0; a?.(Array.from({ length: d.n }, (_, i) => Array.from({ length: N }, (_, k) => { const q = (i * N + k) * 3; return { x: d.out[q], y: d.out[q + 1], z: d.out[q + 2] }; })));
    };
    arm(60000); w.postMessage({ start: { gpu: !store() } });
  });
}
const NEAR = 0.35;
export class Faces {
  constructor() { this.faces = []; this.next = 0; this.small = document.createElement('canvas'); }
  load() {
    return (this.ready ||= (async () => {
      const v = await import('./viso/vision.mjs'), here = (f) => new URL('viso/' + f, import.meta.url).href;
      const net = await v.FaceLandmarker.createFromOptions({ wasmLoaderPath: here('motore.js'), wasmBinaryPath: await motore() },
        { baseOptions: { modelAssetPath: here('viso.task'), delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 6, minFaceDetectionConfidence: 0.45, minFacePresenceConfidence: 0.45 });
      const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').fillRect(0, 0, 64, 64);
      net.detect(c); // prova vera: se il PC non ce la fa si scopre qui e non durante lo scatto
      const e = v.FaceLandmarker.FACE_LANDMARKS_TESSELATION; Faces.tris = []; for (let i = 0; i + 2 < e.length; i += 3) Faces.tris.push([e[i].start, e[i + 1].start, e[i + 2].start]);
      await loadPics(); this.net = net;
    })().catch((e) => { this.ready = null; throw e; }));
  }
  // Dopo troppi errori di fila si ferma e ricomincia da capo alla prossima richiesta
  stumble() { if ((this.bad = (this.bad || 0) + 1) < 5) return; try { this.net?.close(); } catch { /* già fermo */ } this.net = this.ready = null; this.faces = []; this.bad = 0; }
  // box: pezzo dell'immagine da guardare, in frazioni
  shrink(src, W, H, [x, y, w, h] = [0, 0, 1, 1], width = 640) {
    const c = this.small, k = Math.min(1, width / (w * W)); c.width = Math.round(w * W * k); c.height = Math.round(h * H * k);
    c.getContext('2d', { willReadFrequently: true }).drawImage(src, x * W, y * H, w * W, h * H, 0, 0, c.width, c.height); return c;
  }
  look(src, W, H, box = [0, 0, 1, 1], width = 640) {
    const [x, y, w, h] = box, found = this.net.detect(this.shrink(src, W, H, box, width)).faceLandmarks; this.bad = 0;
    return found.map((l) => l.map((p) => ({ x: x + p.x * w, y: y + p.y * h, z: p.z * w })));
  }
  // Foto finita: si guarda intera e poi a pezzi, così si trovano anche i visi lontani
  still(src, W, H) {
    if (!this.net) return [];
    const out = [];
    for (const b of [[0, 0, 1, 1], [0, 0, 0.55, 0.8], [0.225, 0, 0.55, 0.8], [0.45, 0, 0.55, 0.8]]) for (const l of this.look(src, W, H, b, 900)) {
      const m = measure(l, W, H); if (!out.some((o) => Math.hypot(o.m.x - m.x, o.m.y - m.y) < 0.6 * Math.max(m.w, o.m.w))) out.push({ points: l, m });
    }
    return out.map((o) => ({ points: o.points, id: this.who(o.m, W) }));
  }
  who(m, W) { const f = this.faces.find((q) => Math.hypot(q.cx - m.x / W, q.cy - m.y / W) < NEAR * 0.5); return f ? f.id : Math.round((m.x / W) * 7); }
  // Come live(), ma i conti li fa il filo a parte; finché non è pronto, o se non parte, si fanno qui
  async soon(src, W, H) {
    if (!this.helper) { this.helper = 'apro'; helper().then((h) => { this.helper = h; }).catch((e) => { console.warn(e); this.helper = 'no'; }); }
    if (!this.helper.find) return this.live(src, W, H);
    try {
      if (src.tagName !== 'CANVAS') { const c = (this.copy ||= document.createElement('canvas')); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.getContext('2d').drawImage(src, 0, 0, W, H); src = c; } // l'originale può sparire mentre si aspetta
      const all = [], add = async (box) => { const [x, y, w, h] = box; for (const l of await this.helper.find(await createImageBitmap(this.shrink(src, W, H, box)))) { const q = l.map((p) => ({ x: x + p.x * w, y: y + p.y * h, z: p.z * w })), m = measure(q, W, H); if (!has(m)) all.push({ q, m }); } };
      const has = (m) => all.some((o) => Math.hypot(o.m.x - m.x, o.m.y - m.y) < 0.6 * Math.max(m.w, o.m.w));
      await add([0, 0, 1, 1]);
      for (const m of this.faces.slice(0, 4).map((f) => measure(f.points, W, H))) if (!has(m)) { const w = Math.min(W, m.w * 4), h = Math.min(H, m.w * 4), x = Math.max(0, Math.min(W - w, m.x - w / 2)), y = Math.max(0, Math.min(H - h, m.y - h / 2)); await add([x / W, y / H, w / W, h / H]); } // chi è lontano sfugge nell'immagine intera: si ricontrolla dov'era
      const t = performance.now(); if (t - (this.wide || 0) > 700) { this.wide = t; this.tile = ((this.tile || 0) + 1) % 3; await add([this.tile * 0.225, 0, 0.55, 0.8]); } // ogni tanto un pezzo più da vicino, per chi arriva
      return this.follow(all.map((o) => o.q), W, H);
    } catch (e) { console.warn(e); this.helper.stop?.(); this.helper = 'no'; return this.faces; }
  }
  live(src, W, H) { return this.follow(this.look(src, W, H), W, H); }
  // Dal vivo: segue ogni viso e smorza il tremolio, ma non i movimenti veri
  follow(now, W, H) {
    const used = new Set(), t = performance.now();
    const list = now.map((l) => {
      const m = measure(l, W, H), cx = m.x / W, cy = m.y / W, size = m.w / W; let best = null, d = size * 0.9;
      for (const f of this.faces) { const e = Math.hypot(f.cx - cx, f.cy - cy); if (!used.has(f) && e < d) { d = e; best = f; } }
      if (!best) return { points: l, id: this.next++, cx, cy, t };
      used.add(best); const k = Math.min(1, 0.35 + (d / size) * 16);
      return { points: l.map((p, i) => { const o = best.points[i]; return { x: o.x + (p.x - o.x) * k, y: o.y + (p.y - o.y) * k, z: o.z + (p.z - o.z) * k }; }), id: best.id, cx, cy, t };
    });
    // un viso perso per un attimo resta dov'era, così l'effetto non lampeggia
    this.faces = [...list, ...this.faces.filter((f) => !used.has(f) && t - f.t < (this.helper?.find ? 600 : 350) && !list.some((n) => Math.hypot(n.cx - f.cx, n.cy - f.cy) < 0.08))];
    return this.faces;
  }
}
