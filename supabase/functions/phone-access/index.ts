// Billpad: the owner opens an account for a person who paid, with a phone number or an email.
// The owner calls this from admin.html. It adds the person with the paid period, gives the account a new 8-digit code,
// and returns the code once, so the owner can send it on WhatsApp. No SMS, no email. At the first entry the person must choose a secret code.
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
const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('BILLPAD_ORIGIN') ?? 'https://ilias-at.github.io',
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

async function handle(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return say(405, { code: 'method' });

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return say(401, { code: 'signin' });

  let body: { phone?: unknown; mail?: unknown; act?: unknown; plan?: unknown };
  try { body = await req.json(); } catch { return say(400, { code: 'body' }); }
  const phone = typeof body?.phone === 'string' ? body.phone : '', mail = typeof body?.mail === 'string' ? body.mail.trim().toLowerCase() : '';
  if (phone ? !/^[1-9]\d{7,14}$/.test(phone) : mail.length > 254 || mail.endsWith('.invalid') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return say(400, { code: 'who' });
  const { act, plan } = body;
  if (act !== 'code' && !(act === 'add' && (plan === 'year' || plan === 'half'))) return say(400, { code: 'act' });
  const email = phone ? phone + PHONE_AT : mail;

  // As the caller: the database itself refuses anybody who is not the owner.
  const me = createClient(URL_, PUBLIC, { ...quiet, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: list, error: e1 } = await me.rpc('admin_list');
  if (e1) return e1.code === '42501' ? say(403, { code: '42501' }) : say(401, { code: 'signin' });
  const known = (list as { email: string; state: string }[]).find((x) => x.email === email);
  const accepted = !!known && known.state !== 'wait' && known.state !== 'code';

  if (act === 'add') {
    if (accepted) return say(409, { code: '23505' });
    const { error } = await me.rpc('admin_set', { mail: email, act: 'add_' + plan });
    if (error) return say(409, { code: error.code ?? 'db' });
    // this person already has an account with a proved email and a password: it only had to be opened
    if (known?.state === 'wait') return say(200, { email, code: '' });
  } else if (!accepted) return say(404, { code: 'unknown' });

  // From here the caller is proved to be the owner.
  const admin = createClient(URL_, SECRET, quiet);
  const code = newCode();
  const fields = { password: code, email_confirm: true, user_metadata: { new_code: true } };
  const made = await admin.auth.admin.createUser({ email, ...fields });
  if (made.error) {
    if (made.error.code !== 'email_exists') return say(502, { code: 'auth' });
    // The account exists: same account and documents, new code. The old password stops working.
    const found = await admin.auth.admin.generateLink({ type: 'magiclink', email });
    if (found.error || !found.data.user) return say(502, { code: 'auth' });
    const { error } = await admin.auth.admin.updateUserById(found.data.user.id, fields);
    if (error) return say(502, { code: 'auth' });
  }
  return say(200, { email, code });
}

Deno.serve(handle);
