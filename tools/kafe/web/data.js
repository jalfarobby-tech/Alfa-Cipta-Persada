export const WA = '628197284796';
export const IMG = '../assets/template/kafe/img/';
/* GAMBAR diisi oleh satu_file.py saat demo digabung jadi satu file */
export const src = (id) => globalThis.GAMBAR?.[id] || `${IMG}${id}.webp`;
export const walkSrc = (set, n) => {
  const f = String(n).padStart(2, '0');
  return globalThis.GAMBAR?.[`walk-${set}-${f}`] || `${IMG}walk/${set}/${f}.webp`;
};
export const rp = (n) => 'Rp' + n.toLocaleString('id-ID');

export const DRINKS = [
  { id: 'latte', name: 'Latte', short: 'Latte', price: 25000, text: 'Panas. Dua shot, susu kukus.', bg: '#1c43b0', deep: '#102a78' },
  { id: 'aren', name: 'Kopi susu gula aren', short: 'Gula aren', price: 22000, text: 'Dingin. Espresso, susu segar, aren asli.', bg: '#5a2a68', deep: '#391746' },
  { id: 'pandan', name: 'Pandan latte', short: 'Pandan', price: 24000, text: 'Dingin. Sirup pandan buatan sendiri.', bg: '#0f6350', deep: '#073f33' },
  { id: 'jeruk', name: 'Kopi jeruk', short: 'Jeruk', price: 23000, text: 'Dingin. Espresso dan jeruk peras.', bg: '#a52457', deep: '#701038' },
  { id: 'tubruk', name: 'Kopi tubruk', short: 'Tubruk', price: 12000, text: 'Panas. Robusta Jambi.', bg: '#1d2752', deep: '#0e1534' },
];
export const SNACKS = [
  { id: 'pisang', name: 'Pisang goreng wijen', price: 18000, text: 'Renyah, tabur wijen.' },
  { id: 'roti', name: 'Roti bakar srikaya', price: 17000, text: 'Roti tebal, srikaya pandan.' },
  { id: 'tahu', name: 'Tahu walik', price: 16000, text: 'Isi ayam, sambal kecap.' },
  { id: 'singkong', name: 'Singkong keju', price: 15000, text: 'Empuk di dalam, keju parut.' },
];
export const SEATS = [
  { id: 'bar', name: 'Bar', count: '4 kursi', text: 'Pas untuk mampir sebentar sambil lihat kopi diseduh.' },
  { id: 'meja', name: 'Meja', count: '2 meja berdua', text: 'Enak untuk ngobrol berdua.' },
  { id: 'jendela', name: 'Jendela', count: 'Bangku panjang', text: 'Sudut paling terang, ada colokan.' },
];
export const ITEMS = [...DRINKS, ...SNACKS];
