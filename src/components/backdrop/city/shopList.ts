// The ground-floor shops of the city: everyday Ulaanbaatar street businesses with made-up,
// generic names (no real brands). Six storefront strips of four shops each.

/** box: lit panel · letters: separate 3D letters on a dark fascia · led: dot-matrix panel ·
 * badge: white panel with a coloured icon square. */
export type SignStyle = 'box' | 'letters' | 'led' | 'badge';

export type Shop = {
  name: string;
  sub?: string; // small second line
  bg: string; // brand colour
  ink: string; // text colour on the brand colour
  style: SignStyle;
  icon?: string; // badge style: one character in the coloured square
  awning?: boolean; // striped canopy over the window
};

export const SHOPS_PER_STRIP = 4;

export const SHOPS: Shop[] = [
  { name: '24 ЦАГ', sub: 'ХҮНСНИЙ ДЭЛГҮҮР', bg: '#11873f', ink: '#ffffff', style: 'box' },
  { name: 'ГУАНЗ', sub: 'ХООЛ · ЦАЙ', bg: '#c4161c', ink: '#ffffff', style: 'box', awning: true },
  { name: 'ЭМИЙН САН', bg: '#0b9a4f', ink: '#0b9a4f', style: 'badge', icon: '+' },
  { name: 'CASHMERE', sub: 'НООЛУУР', bg: '#c9a46a', ink: '#c9a46a', style: 'letters' },

  {
    name: 'ХУУШУУР',
    sub: 'БУУЗ · БАНШ',
    bg: '#e8590c',
    ink: '#ffffff',
    style: 'box',
    awning: true,
  },
  { name: 'ВАЛЮТ СОЛИХ', sub: 'USD · CNY · KRW', bg: '#0a0f1c', ink: '#ffb000', style: 'led' },
  { name: 'ҮСЧИН', sub: 'BEAUTY SALON', bg: '#d6336c', ink: '#ffffff', style: 'box' },
  { name: 'НОМЫН ДЭЛГҮҮР', bg: '#1f3f7a', ink: '#1f3f7a', style: 'badge', icon: 'Н' },

  { name: 'COFFEE', sub: 'КОФЕ ШОП', bg: '#6b3e1f', ink: '#f3e3c3', style: 'box', awning: true },
  { name: 'УТАС ЗАСВАР', sub: 'ДАГАЛДАХ ХЭРЭГСЭЛ', bg: '#1864ab', ink: '#ffffff', style: 'box' },
  { name: 'ЗОЧИД БУУДАЛ', sub: 'HOTEL', bg: '#f1c75b', ink: '#f1c75b', style: 'letters' },
  { name: 'ТАЛХ БООВ', sub: 'BAKERY', bg: '#9c5b25', ink: '#ffffff', style: 'box', awning: true },

  { name: 'КАРАОКЕ', sub: 'KTV', bg: '#14061f', ink: '#ff3df2', style: 'led' },
  { name: 'ЦЭЦЭГ', sub: 'FLOWERS', bg: '#a61e4d', ink: '#a61e4d', style: 'badge', icon: '✿' },
  { name: 'ОПТИК', sub: 'НҮДНИЙ ШИЛ', bg: '#0c8599', ink: '#ffffff', style: 'box' },
  { name: 'ПИЦЦА', bg: '#e03131', ink: '#ffffff', style: 'box', awning: true },

  { name: 'ГОО САЙХАН', sub: 'COSMETICS', bg: '#f783ac', ink: '#f783ac', style: 'letters' },
  { name: 'ШҮДНИЙ ЭМНЭЛЭГ', bg: '#1c7ed6', ink: '#1c7ed6', style: 'badge', icon: '+' },
  { name: 'МАХНЫ ДЭЛГҮҮР', sub: 'ҮХЭР · ХОНЬ', bg: '#862e2e', ink: '#ffffff', style: 'box' },
  { name: 'ГУТАЛ', sub: 'SHOES', bg: '#212529', ink: '#ffd43b', style: 'box' },

  { name: 'ХУВИЛАЛ', sub: 'ХЭВЛЭЛ · ПРИНТ', bg: '#0a0f1c', ink: '#ff4136', style: 'led' },
  { name: 'АЯЛАЛ', sub: 'TRAVEL', bg: '#2b8a3e', ink: '#2b8a3e', style: 'badge', icon: '✈' },
  { name: 'ЦАГААН ИДЭЭ', sub: 'СҮҮ · ТАРАГ', bg: '#4dabf7', ink: '#ffffff', style: 'box' },
  { name: 'ХУВЦАС', sub: 'FASHION', bg: '#e9ecef', ink: '#e9ecef', style: 'letters' },
];

export const SHOP_STRIPS = SHOPS.length / SHOPS_PER_STRIP;
