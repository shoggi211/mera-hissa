// Other money a family may be owed. Every rule here was read on the official page named beside it on the CHECKED date.
// Plain code decides. The AI only turns speech into the answers, and never says who qualifies.
export const CHECKED = '28 December 2026', PLACES_CHECKED = '28 and 29 December 2026';

const DAY = 864e5;
const at = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); if (!m) return NaN; const t = Date.UTC(+m[1], m[2] - 1, +m[3]); return new Date(t).toISOString().slice(0, 10) === iso ? t : NaN; };
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* ---------- a failed payment that came back late ---------- */
// RBI (Digital Payments – Customer Protection) Directions, 2026, 24 December 2026, Table 1. The same limits applied before that, from 15 October 2019.
export const RBI_RULE = 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13807&Mode=0';
export const PER_DAY = 100, RULE_FROM = '2019-10-15';
// The label, the days the bank has, and how the letter names it.
export const PAYMENTS = {
  upi: ['UPI to a person', 1, 'a UPI payment to a person'], shop: ['UPI to a shop', 5, 'a UPI payment to a shop'], atm: ['ATM gave no cash', 5, 'an ATM withdrawal that gave no cash'],
  card: ['Card, in a shop or online', 5, 'a card payment'], imps: ['IMPS bank transfer', 1, 'an IMPS transfer'], wallet: ['Wallet to wallet, same app', 1, 'a wallet payment'],
};
/** The day after the last allowed day is the first day that earns money. `back` is empty while the money is still missing. */
export function late(kind, paid, back, now = today()) {
  const p = at(paid), end = at(back || now), n = at(now);
  if (!Object.hasOwn(PAYMENTS, kind) || isNaN(p) || isNaN(end)) return null;
  if (p > n || end > n) return { wrong: 'future' };
  if (end < p) return { wrong: 'order' };
  if (p < at(RULE_FROM)) return { wrong: 'old' };
  const allowed = PAYMENTS[kind][1], days = Math.max(0, Math.round((end - p) / DAY) - allowed);
  return { days, amount: days * PER_DAY, allowed, by: new Date(p + allowed * DAY).toISOString().slice(0, 10), open: !back };
}

/* ---------- money to ask about after a death ---------- */
export const FAMILY = {
  edli: { title: 'Insurance that comes with PF', sum: '₹2.5 lakh to ₹7 lakh', link: ['EPFO’s page', 'https://www.epfo.gov.in/insurance-scheme-edli/'],
    say: 'If the person died while still working in a job with PF, the nominee or heirs can claim this insurance. The employer paid for it, so many families never hear of it. Ask the employer or the PF office.' },
  pf: { title: 'The PF balance and family pension', sum: 'Depends on the account', link: ['EPFO’s site', 'https://www.epfo.gov.in/'],
    say: 'The nominee can claim the money in the PF account. There may also be a monthly pension for the family. Ask the PF office about both together.' },
  jjby: { title: 'Life insurance from the bank account', sum: '₹2 lakh', link: ['Finance Ministry’s page', 'https://financialservices.gov.in/pmjjby'],
    say: 'This is a government life insurance called P M J J B Y. It pays the nominee for death from any cause, up to age 55. Look in the bank passbook for a yearly cut of 436 rupees, then ask that bank for the claim form.' },
  sby: { title: 'Accident insurance from the bank account', sum: '₹2 lakh', link: ['Finance Ministry’s page', 'https://financialservices.gov.in/pradhan-mantri-suraksha-bima-yojana-pmsby'],
    say: 'This is a government accident insurance called P M S B Y. It covers men and women up to age 70. Look in the bank passbook for a yearly cut of 20 rupees, then ask that bank for the claim form.' },
  rupay: { title: 'Accident cover on the Jan Dhan card', sum: '₹1 lakh or ₹2 lakh', link: ['The card’s rules, on a bank’s site (PDF)', 'https://jkb.bank.in/sites/default/files/Frequently%20Asked%20Questions%20(FAQs)%20-%20RuPay%20PMJDY%20Insurance%20Program%20for%20FY%202026-27.pdf'], hurry: 'Tell the bank within 90 days of the accident',
    say: 'A Jan Dhan RuPay card carries accident cover if it was used at least once in the 90 days before the accident. Tell the bank within 90 days of the accident, then give the papers within 60 days.' },
};
/** job and bank answers: yes, no or unsure. Unsure still counts, because asking is free. */
export function afterDeath({ accident, job, cut436, cut20, jandhan }) {
  const may = v => v === 'yes' || v === 'unsure', out = [];
  if (may(job)) out.push('edli', 'pf');
  if (may(cut436)) out.push('jjby');
  if (accident === 'yes' && may(cut20)) out.push('sby');
  if (accident === 'yes' && may(jandhan)) out.push('rupay');
  // What must be asked for soonest comes first.
  return out.sort((a, b) => !!FAMILY[b].hurry - !!FAMILY[a].hurry);
}

/* ---------- government schemes ---------- */
// pay: the person puts in money of their own, so it is never shown as free.
export const SCHEMES = {
  kisan: { title: 'PM-KISAN', sum: '₹6,000 a year', link: 'https://pmkisan.gov.in/',
    say: 'Farming families with farmland in their own name can get 6,000 rupees a year, in three parts. Land bought after 1 February 2019 usually does not count, unless it was inherited. Families of most government staff, of pensioners who get 10,000 rupees or more a month, and of practising doctors, lawyers, engineers and accountants are left out.' },
  vandana: { title: 'Ayushman card for people over 70', sum: 'Hospital care up to ₹5 lakh a year', link: 'https://beneficiary.nha.gov.in/',
    say: 'Men and women aged 70 or more can get free hospital treatment worth up to 5 lakh rupees a year, whatever their income. Age is taken from the Aadhaar card. Someone who already has C G H S or another government health scheme must choose one. The helpline is 14555.' },
  mmvy: { title: 'Money for new mothers (PMMVY)', sum: '₹5,000, or ₹6,000 for a second child who is a girl', link: 'https://pmmvy.wcd.gov.in/',
    say: 'A mother can get 5,000 rupees for her first child, and 6,000 rupees for a second child who is a girl. She must fit one of the groups listed, such as a family income under 8 lakh rupees a year or a B P L ration card. Register within 270 days of the birth. An Anganwadi or ASHA worker can fill the form.' },
  csss: { title: 'Scholarship for college (PM-USP)', sum: '₹12,000 a year at first', link: 'https://scholarships.gov.in/',
    say: 'This is for students in a regular degree course whose Class 12 marks were in the top 20 percent of their board, and whose family income is up to 4.5 lakh rupees a year. The last date changes each year, so check it on the scholarship portal today.' },
  ssy: { title: 'Savings account for a daughter (Sukanya Samriddhi)', sum: 'Tax-free interest', pay: 'You save your own money', link: 'https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=89',
    say: 'Parents can open this account for a daughter before she turns 10, at a post office or bank. You put in 250 rupees to 1.5 lakh rupees a year. The interest is free of tax. The account runs for 21 years.' },
  apy: { title: 'Atal Pension Yojana', sum: '₹1,000 to ₹5,000 a month from age 60', pay: 'You pay in every month until 60', link: 'https://pfrda.org.in/en/web/pfrda/schemes/atal-pension-yojana-apy',
    say: 'Men and women aged 18 to 40 with a savings account can join this pension. How much you pay depends on your age and the pension you choose. Anyone who pays income tax, or ever has, cannot join.' },
  jjby: { title: 'Life insurance (PMJJBY)', sum: '₹2 lakh for the family', pay: 'You pay ₹436 a year', link: 'https://financialservices.gov.in/pmjjby',
    say: 'Men and women aged 18 to 50 with a bank or post office account can join, and stay covered until 55. The family gets 2 lakh rupees if you die of any cause. In the first 30 days only accidents are covered.' },
  sby: { title: 'Accident insurance (PMSBY)', sum: 'Up to ₹2 lakh', pay: 'You pay ₹20 a year', link: 'https://financialservices.gov.in/pradhan-mantri-suraksha-bima-yojana-pmsby',
    say: 'Men and women aged 18 to 70 with a bank account can join. It pays 2 lakh rupees for death or total disability in an accident, and 1 lakh rupees for partial disability.' },
};
/** you: { age, tax: 'yes'|'no', land, baby, daughter, college }. Returns the ones worth checking, free money first. */
export function schemesFor({ age, tax, land, baby, daughter, college }) {
  const a = Number(age), out = [];
  if (!Number.isInteger(a) || a < 1 || a > 120 || !['yes', 'no'].includes(tax)) return null;
  if (land && a >= 18 && tax === 'no') out.push('kisan');
  if (a >= 70) out.push('vandana');
  if (baby && a >= 18 && a < 55) out.push('mmvy');
  if (college && a >= 16) out.push('csss');
  if (daughter) out.push('ssy');
  if (a >= 18 && a <= 40 && tax === 'no') out.push('apy');
  if (a >= 18 && a <= 50) out.push('jjby');
  if (a >= 18 && a <= 70) out.push('sby');
  return out;
}

/* ---------- places this app cannot search ---------- */
export const PLACES = [
  { title: 'Start here: one page for all of it', say: 'The finance ministry has one page that leads to the official searches for bank deposits, insurance, mutual funds, shares and dividends. It needs no sign-up, but the searches it leads to have their own rules.', link: ['Unclaimed assets portal', 'https://www.unclaimedassetsportal.in/'] },
  { title: 'Shares and dividends the fund already holds', say: 'After seven years unclaimed, dividends move to the government’s fund, the IEPF, and the shares can follow. Its search covers many more companies than ours, but you must sign in with a free account first. Then look for “Search unclaimed amounts” under IEPF services.', link: ['Ministry of Corporate Affairs', 'https://www.mca.gov.in/'] },
  { title: 'Old bank accounts', say: 'Money left in a bank for 10 years moves to a fund at the RBI, and the family can still claim it. UDGAM searches many banks at once. It needs a mobile number and one detail, such as a date of birth.', link: ['UDGAM, by the RBI', 'https://udgam.rbi.org.in/'] },
  { title: 'Old insurance policies', say: 'The insurance regulator’s page leads to each insurer’s own search. You can also send it a question there, with the policyholder’s name, date of birth and a mobile number.', link: ['Bima Bharosa, by IRDAI', 'https://bimabharosa.irdai.gov.in/Home/UnclaimedAmountsQuery'] },
  { title: 'Old PF from past jobs', say: 'EPFO has no public list of names. Sign in with the PF number, or visit the nearest PF office if there isn’t one.', link: ['EPFO', 'https://www.epfo.gov.in/'] },
  { title: 'Old mutual funds, by name', say: 'Nippon India, which used to be Reliance Mutual Fund, lets you search its unpaid money with just a name. It is the only fund company where we found that.', link: ['Nippon India’s search', 'https://investeasy.nipponindiaim.com/Online/UndeliverdWT/UnclaimedTracker'] },
  { title: 'Old mutual funds, with a PAN', say: 'MITRA finds funds left untouched for 10 years, and starts by asking for the investor’s PAN. CAMS shows unpaid money at the many funds it looks after, and asks for the PAN and date of birth. For any other fund, use the industry’s list of official pages.', link: ['MITRA, by MF Central', 'https://app.mfcentral.com/links/mitra'],
    also: [['CAMS', 'https://www.camsonline.com/Investors/Service-requests/GoGreen/Unclaimed-redemption&IDCW'], ['All fund companies', 'https://www.amfiindia.com/online-center/unclaimed-redemption']] },
  { title: 'Sahara co-operative societies', say: 'Refunds for people who put money in Sahara’s four co-operative societies. The portal asks for Aadhaar.', until: '2027-12-31', link: ['Sahara refund portal', 'https://mocrefund.crcs.gov.in/'] },
  { title: 'Unclaimed income tax refunds', say: 'A refund can fail when the bank details are old or not validated. Sign in with your PAN, then open Services and Refund Reissue.', link: ['Income Tax e-Filing', 'https://www.incometax.gov.in/'] },
  { title: 'PACL (Pearls)', say: 'PACL sold land investments that SEBI ordered it to stop. A committee is selling its property to pay people back. You can check a claim you made earlier. We found no notice that new claims are open.', link: ['PACL refund site', 'https://www.sebipaclrefund.co.in/'] },
  { title: 'Every other government scheme', say: 'myScheme is the government’s own scheme finder, for central and state schemes.', link: ['myScheme', 'https://www.myscheme.gov.in/'] },
];
// News in mid-December 2026 said the Supreme Court moved the Sahara date to 31 December 2027. We have not seen the order, so the app says so.
export const dateNote = (p, now = today()) => !p.until ? '' : now <= p.until
  ? `News reports say refunds run until ${longDate(p.until)}. Check the date on the portal.`
  : `The last date we know of, ${longDate(p.until)}, has passed. Look on the portal for a new one.`;
export const longDate = iso => new Date(at(iso)).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* ---------- solar panels and electric vehicles ---------- */
// PM E-DRIVE's dates and segments were read on its own portal. The PM-KUSUM and biogas closing dates come from news and guides, not from a notice we have seen.
export const SOLAR_CHECKED = '29 December 2026';
export const SOLAR = {
  roof: { title: 'Solar panels at home (PM Surya Ghar)', sum: 'Up to ₹78,000', link: 'https://pmsuryaghar.gov.in/',
    say: 'The government pays back 30,000 rupees for a 1 kilowatt system, 60,000 rupees for 2 kilowatts, and 78,000 rupees for 3 kilowatts or more. Hill states, the north east and the islands get 10 percent more. The scheme is set to run until 31 March 2027, so check the date on the portal before you pay anyone.' },
  society: { title: 'Solar for a housing society (PM Surya Ghar)', sum: '₹18,000 per kilowatt', link: 'https://pmsuryaghar.gov.in/',
    say: 'A housing society can get 18,000 rupees per kilowatt for solar panels that run its lifts, water pumps and common lights. The limit is 500 kilowatts, counting 3 kilowatts for each home.' },
  ev: { title: 'Electric scooter or e-rickshaw (PM E-DRIVE)', sum: 'Up to ₹5,000 off a scooter, ₹12,500 off an e-rickshaw', link: 'https://pmedrive.heavyindustries.gov.in/',
    say: 'The dealer takes this off the price when you buy, so ask for it on the bill. It is only for approved models with modern batteries, and it runs until 31 March 2028 or until the money is used up. There is no such discount for a private electric car.' },
  pump: { title: 'Solar pump for a farm (PM-KUSUM)', sum: 'Closed to new applicants for now', link: 'https://pmkusum.mnre.gov.in/',
    say: 'Reports say this scheme stopped taking new applications in March 2026. If yours was already approved, ask your state agency to finish it before 31 March 2027. A new round is planned but was not open when we checked, so do not pay anyone who offers to apply for you.' },
  biogas: { title: 'Biogas plant at home', sum: 'No new money announced', link: 'https://biogas.mnre.gov.in/about-the-programmes',
    say: 'The central subsidy for small biogas plants is reported to have ended on 30 September 2026. Ask your state agency whether anything new has started before you build one.' },
};
