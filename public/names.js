// Name comparison that needs no AI. Used by the browser and the server.
const TITLES = new Set(['mr', 'mrs', 'ms', 'miss', 'shri', 'sri', 'smt', 'shrimati', 'kum', 'kumari', 'dr', 'late']);

/** Lower case, no dots or extra spaces, no title in front. "Smt. SUNITA  Sharma" becomes "sunita sharma". */
export function plain(name) {
  const w = String(name ?? '').normalize('NFKC').toLowerCase().replace(/[.,]/g, ' ').trim().split(/\s+/).filter(Boolean);
  while (w.length > 1 && TITLES.has(w[0])) w.shift();
  return w.join(' ');
}
export const sameName = (a, b) => plain(a) === plain(b);

/** The ways two names on two papers can differ, mildest first. */
export const KINDS = ['same', 'spelling', 'short', 'surname', 'person'];
export const worst = kinds => kinds.reduce((a, b) => (KINDS.indexOf(b) > KINDS.indexOf(a) ? b : a), 'same');
