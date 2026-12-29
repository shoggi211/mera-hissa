// Big companies whose lists we have not read, with their own official pages. Each page was opened on 29 December 2026.
import { plain } from './names.js';

const NUMBER = 'It asks for a folio number or demat account number, not a name.';
export const BIG = [
  { name: 'Reliance Industries', also: ['reliance', 'ril'], keeper: 'KFin Technologies', how: NUMBER, link: 'https://www.ril.com/investors/shares/dividend-shares' },
  { name: 'Infosys', also: ['infosys technologies'], keeper: 'KFin Technologies', how: NUMBER, link: 'https://www.infosys.com/investors/shareholder-services/unclaimed-dividend.html' },
  { name: 'Tata Steel', also: ['tisco'], keeper: 'MUFG Intime', how: 'It has a page for each year.', link: 'https://www.tatasteel.com/investors/investor-information/unclaimed-dividend/' },
  { name: 'Larsen & Toubro', also: ['l&t', 'l & t', 'lnt', 'larsen', 'larsen and toubro', 'larsen toubro'], keeper: 'KFin Technologies', how: 'Look for “Unclaimed Dividend and Shares” on the page.', link: 'https://investors.larsentoubro.com/shareholder-services.aspx' },
  { name: 'Hindustan Unilever', also: ['hul', 'hindustan lever', 'unilever'], keeper: 'KFin Technologies', how: 'Start with “Information on dividends”.', link: 'https://www.hul.co.in/investors/shareholder-information-and-contacts/' },
  { name: 'Wipro', also: [], keeper: 'KFin Technologies', how: 'Its search asks for a folio or demat number, and for a PAN.', link: 'https://www.wipro.com/investors/details-of-shares-transferred-to-iepf-account/' },
  { name: 'HDFC Bank', also: ['hdfc'], keeper: 'Datamatics', how: 'It links to a status check run by its registrar.', link: 'https://www.hdfc.bank.in/about-us/corporate-governance/details-of-unclaimed-dividend' },
];
const bare = s => plain(s).replace(/\s+(limited|ltd|company|co)$/, '');
/** The big company someone typed. Only a full name or a known short form counts, so a person's name never matches. */
export const bigCompany = text => { const t = bare(text); return (t && BIG.find(b => bare(b.name) === t || b.also.includes(t))) || null; };
