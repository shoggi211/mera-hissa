// Every call to Sarvam goes through this file. The key is read on the server and never sent to the browser.
const BASE = process.env.SARVAM_BASE_URL || 'https://api.sarvam.ai';
const RETRY = new Set([429, 502, 503]);

export class SarvamError extends Error {
  constructor(status, code) {
    super(`Sarvam ${status} ${code}`);
    this.status = status;
    this.code = code;
  }
}

async function call(path, body, { json = true, tries = 3, timeout = 30000 } = {}) {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new SarvamError(0, 'no_key');
  for (let n = 1; ; n++) {
    let res;
    try {
      res = await fetch(BASE + path, {
        method: 'POST',
        headers: { 'api-subscription-key': key, ...(json && { 'Content-Type': 'application/json' }) },
        body: json ? JSON.stringify(body) : body,
        signal: AbortSignal.timeout(timeout),
      });
    } catch (e) {
      throw new SarvamError(0, e.name === 'TimeoutError' ? 'timeout' : 'unreachable');
    }
    if (res.ok) return res.json();
    // Keep only the code: error messages can repeat what the person typed.
    const code = (await res.json().catch(() => ({})))?.error?.code || 'unknown';
    if (!RETRY.has(res.status) || n >= tries) throw new SarvamError(res.status, code);
    await new Promise(r => setTimeout(r, 500 * 2 ** n));
  }
}

/** Saaras: speech to text. `translit` writes any language in English letters, the way names are printed on papers. `transcribe` keeps the language's own letters and writes numbers as digits. */
export async function listen(audio, type, keyterms = [], mode = 'translit') {
  const form = new FormData();
  form.append('file', new Blob([audio], { type }), 'speech.' + (/mp4|m4a/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : /wav/.test(type) ? 'wav' : 'webm'));
  form.append('model', 'saaras:v4');
  form.append('mode', mode);
  form.append('language_code', 'unknown');
  if (keyterms.length) form.append('keyterms', JSON.stringify(keyterms.slice(0, 50)));
  const r = await call('/speech-to-text', form, { json: false });
  return { text: (r.transcript || '').trim(), language: r.language_code || null };
}

/** Prism: typed decisions with a probability for every option. */
export async function decide(state, questions) {
  const r = await call('/v2/systemone', { model: 'sarvam-prism', state, questions });
  return { answers: r.answers, tokens: r.usage?.input_tokens ?? 0 };
}

/** Sarvam 105B: pulls named fields out of a sentence as fixed JSON. */
export async function extract(system, examples, text, name, schema, tries = 2) {
  const r = await call('/v2/chat/completions', {
    model: 'sarvam-105b',
    temperature: 0,
    max_tokens: 512,
    messages: [
      { role: 'system', content: system },
      ...examples.flatMap(([u, a]) => [{ role: 'user', content: u }, { role: 'assistant', content: a }]),
      { role: 'user', content: text },
    ],
    response_format: { type: 'json_schema', json_schema: { name, schema, strict: true } },
  });
  try {
    return JSON.parse(r.choices[0].message.content);
  } catch {
    if (tries > 1) return extract(system, examples, text, name, schema, tries - 1); // now and then a reply is cut short
    throw new SarvamError(200, 'bad_json');
  }
}

/** Bulbul: text to speech. Returns MP3 bytes. */
export async function speak(text, language, speaker, pace = 1) {
  const r = await call('/text-to-speech', {
    text, language_code: language, speaker, pace,
    model: 'bulbul:v4-flash', output_audio_codec: 'mp3', temperature: 0.3,
  });
  return Buffer.from(r.audios.join(''), 'base64');
}

/** Sarvam Translate. With no gender given it sometimes turned "people" into "women"; this one keeps to general forms. */
export async function translate(text, from, to) {
  const r = await call('/translate', { input: text, source_language_code: from, target_language_code: to, model: 'sarvam-translate:v1', speaker_gender: 'Male' });
  return r.translated_text;
}

/** Document AI: reads a scanned or digital PDF, up to 20 pages a job.
    Each page is paid for once: pass the job id of an earlier read to fetch the same result again. */
export async function readPdf({ bytes, job, language = 'en-IN' }, onWait = () => {}) {
  const form = new FormData();
  if (bytes) form.append('file', new Blob([bytes], { type: 'application/pdf' }), 'list.pdf');
  form.append('language', language);
  form.append('output_format', 'json');
  form.append('digital_text', 'true'); // use the PDF's own text where it is good enough
  const job_id = job || (await call('/doc-ai/v1/job/parse', form, { json: false, timeout: 90000 })).job_id;
  const get = async what => {
    const r = await fetch(`${BASE}/doc-ai/v1/job/${job_id}/${what}`, { headers: { 'api-subscription-key': process.env.SARVAM_API_KEY }, signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new SarvamError(r.status, 'doc_ai_' + what);
    return r.json();
  };
  for (const stop = Date.now() + 20 * 60_000; ;) {
    if (Date.now() > stop) throw new SarvamError(0, 'doc_ai_too_slow'); // the job id was given to onWait, so it can be picked up again
    const s = await get('status');
    onWait(s, job_id);
    if (['completed', 'partially_completed'].includes(s.status)) break;
    if (['failed', 'rejected'].includes(s.status)) throw new SarvamError(200, s.error?.code || s.error_code || s.status);
    await new Promise(r => setTimeout(r, 3000));
  }
  return (await get('results')).documents.flatMap(d => d.pages);
}
