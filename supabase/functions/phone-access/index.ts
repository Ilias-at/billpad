// Billpad: the owner opens an account for a person who paid, with a phone number or an email.
// The owner calls this from admin.html. It adds the person with the paid period, gives the account a new 8-digit code,
// and returns the code once, so the owner can send it on WhatsApp. No SMS, no email. At the first entry the person must choose a secret code.
// A person can also prove a phone number alone: act "sms" sends a code by SMS or WhatsApp (Twilio Verify), act "sms_check" checks it.
// Both answer "sms_off" until the secrets TWILIO_SID, TWILIO_TOKEN and TWILIO_VERIFY are set on the server. SMS_COUNTRIES lists the country codes that are paid for ("212" at the start).
// The secret key stays in the server environment. It is never in the repository or in the page.
import { createClient } from 'npm:@supabase/supabase-js@2.49.4';

const named = (json: string, old: string) => {
  try { const k = JSON.parse(Deno.env.get(json) ?? '')['default']; if (k) return k as string; } catch { /* older projects */ }
  return Deno.env.get(old) ?? '';
};
const URL_ = Deno.env.get('SUPABASE_URL') ?? '';
const SECRET = named('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
const PUBLIC = named('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
const quiet = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

// Same ending as PHONE_AT in index.html and admin.html. ".invalid" can never be a real mailbox.
const PHONE_AT = '@phone.billpad.invalid';
// The new address first, then the old one: it is kept until everybody has moved.
const HOMES = (Deno.env.get('BILLPAD_ORIGIN') ?? 'https://getbillpad.com,https://www.getbillpad.com,https://ilias-at.github.io').split(',').map((x) => x.trim());
const cors = {
  'Access-Control-Allow-Origin': HOMES[0],
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
};
const say = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

function newCode(): string {
  // 8 digits, every value equally likely
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= 4_200_000_000);
  return String(a[0] % 100_000_000).padStart(8, '0');
}

const TW = { sid: Deno.env.get('TWILIO_SID') ?? '', token: Deno.env.get('TWILIO_TOKEN') ?? '', verify: Deno.env.get('TWILIO_VERIFY') ?? '' };
const TWILIO = Deno.env.get('TWILIO_BASE') ?? 'https://verify.twilio.com';
const COUNTRIES = (Deno.env.get('SMS_COUNTRIES') ?? '212').split(',').map((x) => x.trim()).filter(Boolean);
const twilio = (path: string, form: Record<string, string>) =>
  fetch(`${TWILIO}/v2/Services/${TW.verify}/${path}`, { method: 'POST', headers: { Authorization: 'Basic ' + btoa(`${TW.sid}:${TW.token}`), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) });

// A new 8-digit code for this account. The account is made if it does not exist. The old password stops working.
// deno-lint-ignore no-explicit-any
async function newEntry(admin: any, email: string): Promise<string | null> {
  const code = newCode();
  const fields = { password: code, email_confirm: true, user_metadata: { new_code: true } };
  const made = await admin.auth.admin.createUser({ email, ...fields });
  // the database keeps the date of this code: it stops working after 7 days if the person did not choose a secret code
  const noted = async () => { const { error } = await admin.rpc('code_made', { mail: email }); if (error) console.error('code_made', error.code); return code; };
  if (!made.error) return await noted();
  if (made.error.code !== 'email_exists') return null;
  // The account exists: same account and documents, new code.
  const found = await admin.auth.admin.generateLink({ type: 'magiclink', email });
  if (found.error || !found.data.user) return null;
  const { error } = await admin.auth.admin.updateUserById(found.data.user.id, fields);
  return error ? null : await noted();
}

async function bySms(req: Request, act: string, phone: string, body: { ch?: unknown; lang?: unknown; code?: unknown }): Promise<Response> {
  if (!TW.sid || !TW.token || !TW.verify) return say(503, { code: 'sms_off' });
  if (!COUNTRIES.some((c) => phone.startsWith(c))) return say(400, { code: 'sms_country' });
  const admin = createClient(URL_, SECRET, quiet);
  if (act === 'sms') {
    // every message costs money: the database counts them for each number, each address and each day before anything is sent
    const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'none';
    const { data: free, error } = await admin.rpc('sms_take', { p: phone, ip });
    if (error) return say(502, { code: 'db' });
    if (!free) return say(429, { code: 'sms_many' });
    const sent = await twilio('Verifications', { To: '+' + phone, Channel: body.ch === 'whatsapp' ? 'whatsapp' : 'sms', Locale: ['ar', 'fr', 'en'].includes(body.lang as string) ? body.lang as string : 'en' });
    if (sent.ok) return say(200, { sent: true });
    console.error('twilio send', sent.status, (await sent.json().catch(() => ({}))).code);
    return sent.status === 429 ? say(429, { code: 'sms_many' }) : sent.status === 400 ? say(400, { code: 'sms_number' }) : say(502, { code: 'sms' });
  }
  if (typeof body.code !== 'string' || !/^\d{4,10}$/.test(body.code)) return say(400, { code: 'sms_code' });
  const seen = await twilio('VerificationCheck', { To: '+' + phone, Code: body.code });
  const answer = await seen.json().catch(() => ({}));
  if (seen.status === 429) return say(429, { code: 'sms_many' });
  if (seen.status >= 500 || seen.status === 401 || seen.status === 403) { console.error('twilio check', seen.status); return say(502, { code: 'sms' }); }
  if (!seen.ok || answer.status !== 'approved') return say(400, { code: 'sms_code' });
  const email = phone + PHONE_AT, code = await newEntry(admin, email);
  return code ? say(200, { email, code }) : say(502, { code: 'auth' });
}

async function answer(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return say(405, { code: 'method' });

  let body: { phone?: unknown; mail?: unknown; act?: unknown; plan?: unknown; ch?: unknown; lang?: unknown; code?: unknown };
  try { body = await req.json(); } catch { return say(400, { code: 'body' }); }
  const phone = typeof body?.phone === 'string' ? body.phone : '', mail = typeof body?.mail === 'string' ? body.mail.trim().toLowerCase() : '';
  if (phone ? !/^[1-9]\d{7,14}$/.test(phone) : mail.length > 254 || mail.endsWith('.invalid') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return say(400, { code: 'who' });
  const { act, plan } = body;
  if ((act === 'sms' || act === 'sms_check') && phone) return await bySms(req, act, phone, body);

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return say(401, { code: 'signin' });
  if (act !== 'code' && !(act === 'add' && ['month', 'quarter', 'half', 'year', 'free'].includes(String(plan)))) return say(400, { code: 'act' });
  const email = phone ? phone + PHONE_AT : mail;

  // As the caller: the database itself refuses anybody who is not the owner.
  const me = createClient(URL_, PUBLIC, { ...quiet, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: list, error: e1 } = await me.rpc('admin_list');
  if (e1) return e1.code === '42501' ? say(403, { code: '42501' }) : say(401, { code: 'signin' });
  const known = (list as { email: string; state: string }[]).find((x) => x.email === email);
  const accepted = !!known && known.state !== 'wait' && known.state !== 'code';

  if (act === 'add') {
    // a person who used the free document and now pays: the account is already there
    if (accepted && !(known?.state === 'free' && plan !== 'free')) return say(409, { code: '23505' });
    const { error } = await me.rpc('admin_set', { mail: email, act: 'add_' + plan });
    if (error) return say(409, { code: error.code ?? 'db' });
    // this person already has an account with a proved email and a password: it only had to be opened
    if (known?.state === 'wait' || known?.state === 'free') return say(200, { email, code: '' });
  } else if (!accepted) return say(404, { code: 'unknown' });

  // From here the caller is proved to be the owner.
  const admin = createClient(URL_, SECRET, quiet);
  const code = await newEntry(admin, email);
  if (!code) return say(502, { code: 'auth' });
  return say(200, { email, code });
}

// A browser accepts one address in this header: the one that asked, when it is ours.
async function handle(req: Request): Promise<Response> {
  const res = await answer(req), from = req.headers.get('origin') ?? '';
  if (HOMES.includes(from)) res.headers.set('Access-Control-Allow-Origin', from);
  return res;
}

Deno.serve(handle);
