// What closes each kind of name gap. None of this text holds a name, so it can be translated and spoken once and reused.
export const ADVICE = {
  spelling: {
    title: 'The spelling differs',
    say: 'The same name is spelt in two ways on your papers. Ask the company if a signed affidavit is enough proof that both spellings belong to one person.',
  },
  short: {
    title: 'The name is written in a different form',
    say: 'One paper has a shorter or rearranged form of the name. Ask the company what proof it accepts that both forms belong to one person.',
  },
  surname: {
    title: 'The surname is different',
    say: 'The surname on the certificate is not the surname on the other papers. The company needs proof that both names belong to one person. A marriage certificate or a gazette notice can show this.',
  },
  person: {
    title: 'These look like two different people',
    say: 'These names look like they belong to two different people. Check the certificate again. If the shares belong to someone else, that person or their heirs must make the claim.',
  },
};

// What to do about each of the other gaps in a claim.
export const TODO = {
  sign: { title: 'Your signature has changed', say: 'Ask your bank to confirm your new signature on Form ISR-2.' },
  heir: { title: 'The owner has died', say: 'You’ll need the death certificate and proof that you are an heir. Ask the company which proof it accepts.' },
  cert: { title: 'Original certificate not found yet', say: 'A lost certificate needs extra papers, and a police report if the shares are worth over 5 lakh rupees.' },
  id: { title: 'No PAN and Aadhaar copies yet', say: 'Sign the copies of your PAN and Aadhaar cards. They go to the company, never to us.' },
  cml: { title: 'No client master list yet', say: 'Ask your broker for the client master list. This paper proves the demat account is yours.' },
  chq: { title: 'No cancelled cheque yet', say: 'Take a cheque of your own bank account, the one where you want to receive the dividends. Draw two lines across the cheque and write CANCELLED on it in English.' },
};

// What to do once the letter has gone. The SCORES limits are from SEBI's own FAQ, the fund's from rule 7 of the IEPF Rules, 2016. No rule we found fixes the 30 days in "wait".
export const AFTER = {
  send: { title: 'Send it to the company', say: 'Email the letter to the company’s nodal officer, or send it by registered post. The address is on the company’s website, under investors. Send a copy to its registrar, the firm that looks after its list of shareholders. Keep proof of the date you sent it.' },
  wait: { title: 'Give them 30 days', say: 'We found no fixed deadline for this reply, so 30 days is only our suggestion. If they ask for papers, send exactly those, and keep a copy of everything.' },
  scores: { title: 'No reply? Complain to SEBI', say: 'If the company is on the stock market, complain on SCORES, the website of the market regulator, SEBI. The company then has 21 days to answer. SCORES asks for your PAN. Complain within one year of the problem. It does not take complaints about money that is already in the government’s fund.' },
  fund: { title: 'Already in the government’s fund?', say: 'Ask the company for an entitlement letter. Then fill in Form IEPF-5 on the website of the Ministry of Corporate Affairs, and post the signed papers to the company’s nodal officer. The company has 30 days to send its report. The fund then has 60 days to decide.' },
};

// Languages that Sarvam can both translate into and speak.
export const LANGS = {
  'en-IN': 'English', 'hi-IN': 'हिन्दी', 'kn-IN': 'ಕನ್ನಡ', 'ta-IN': 'தமிழ்', 'te-IN': 'తెలుగు', 'ml-IN': 'മലയാളം',
  'mr-IN': 'मराठी', 'gu-IN': 'ગુજરાતી', 'bn-IN': 'বাংলা', 'pa-IN': 'ਪੰਜਾਬੀ', 'od-IN': 'ଓଡ଼ିଆ',
};

const count = t => String(t || '').split(/\s+/).filter(Boolean).length;
/** The language someone spoke, if we can use it. A name or a town alone does not say which language they want, so it takes at least two more words. */
export const spokeIn = (language, heard, answer = '') => (Object.hasOwn(LANGS, language ?? '') && count(heard) - count(answer) >= 2 ? language : '');
