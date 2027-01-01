import app from './app.txt';
import css from './style.txt';
import { makePlan, Sorry } from './planner.js';
// We Must Catch Up: one Worker serves the pages and the data. Everything is kept in the D1 database bound as DB.
const V = '6', DAYS = 90, MAXPEOPLE = 30, HOUR = 36e5, DAILY = 150, RIDES = 600;
const WORDS = ['KITE','FERN','LARK','MOSS','REED','WREN','DOVE','PINE','CLAY','DUSK','FLAX','GLEN','HAZE','IRIS','JADE','LIME','MINT','OPAL','PLUM','ROWE','SAGE','TEAL','VALE','WAVE'];
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#143c39"/><g fill="#8ccfc6"><rect x="26" y="20" width="21" height="3.5" rx="1.7"/><rect x="32" y="41" width="15" height="3.5" rx="1.7"/></g><g fill="#fff"><rect x="14" y="30.5" width="33" height="3.5" rx="1.7"/><rect x="45" y="14" width="4.5" height="36.5" rx="2.2"/></g></svg>';
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAMAAAADABAMAAACg8nE0AAAAMFBMVEX////s8fCR1MqO0ciMz8ajycR9pqFCZGEdR0QUPDkUPDgTPDgSOjcSOTYPODUMNTLfx13dAAACE0lEQVR42u3bvUvDQBgG8DdNowhi4yK4KIi6uCl01qFIRSd1cqn41cVVBzcnCwURBPFb0D8gk5N0FSwquArWKtaptC4iNSYOSgW9SK/eK60+t2Q4uF/f5O5yeaDaOvE2HwEAAAAAAAAAAAAAAAAAAAD/Dejp5gWmjxKTHl1+FeMH57b8qZU9YZ8+9PPx9fTC0+Op1sB2i/QTInJjEbYKxkaJiJxALVcFDhERubdct0iPv11zWMkAAPxZoPT3QY/nb7xTAoxs8lZgxM48+2wVQHhV8+zLKgCMuM8sDyhxFrk5k3eadqWrfaHluYFMKzPgtl3zbhX2ROLKq09TspIPQynPvuddBYDdH/CsYF/JZpf0PnjhjQYAAAAAACr2+6CjT2KMRXnAqJuRAArywEDUYn0G+rbF+5D1S+ZZ1GwxA2bVL7SHXmYgYzIDdogZcNrHmfeii7Umma1iWRpwDpZ4Nzt62Sh9fHwfAAAAAACAso/v37XPOb+ieL/YJHN+aUCQ89tKAUHOn1UJiHL+rMpZJJ3zywLSOX/FLbQ8NyCd80s/ZNmcX3aaCnJ+Te1KFuT8SuL9jxK+5PyK4v1iS+L4DgAAgDKa+/6WbuQCnKm3q8l2i25MIiJjkA04jhARDbewAYV5k8gIWsJOTcXfJmvuz7XOWUvV8V1QQjiq1e8QXwVYyQAAAAAAAAAAAAAAAAAA4HeAVxJmZyeCuRV4AAAAAElFTkSuQmCC';
const HTML = '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>We Must Catch Up</title><meta name="description" content="Plan a meet-up that suits everyone. Share one link and let friends add when they’re free and what they fancy."><meta property="og:title" content="We must catch up! When are you free?"><meta property="og:description" content="Add when you’re free, where you’re coming from and what you fancy. No account needed."><meta name="theme-color" content="#f8f9f9" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#101615" media="(prefers-color-scheme: dark)"><meta name="apple-mobile-web-app-title" content="Catch Up"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon.png"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/style.css?v=' + V + '"><script src="/app.js?v=' + V + '"></script></head><body><header class="top"><div id="back"></div><nav aria-label="App"><a id="getapp" href="/settings" hidden>Add app</a><a href="/settings">Settings</a></nav></header><main></main><noscript><p>We Must Catch Up needs JavaScript to run.</p></noscript></body></html>';
const MANIFEST = JSON.stringify({ name: 'We Must Catch Up', short_name: 'Catch Up', start_url: '/', display: 'standalone', background_color: '#f8f9f9', theme_color: '#143c39', icons: [{ src: '/icon.png', sizes: '192x192', type: 'image/png' }, { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }] });
const FONT = 'https://cdn.jsdelivr.net/npm/@fontsource-variable/hanken-grotesk@6.0.2/files/hanken-grotesk-latin-wght-normal.woff2';
const SAFE = { 'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'", 'strict-transport-security': 'max-age=31536000', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()', 'x-robots-tag': 'noindex, nofollow' };
const reply = (body, type, cache, status) => new Response(body, { status: status || 200, headers: { ...SAFE, 'content-type': type, 'cache-control': cache || 'no-cache' } });
const json = (o, status) => reply(JSON.stringify(o), 'application/json', 'no-store', status);
class Oops extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const LONG = 'public, max-age=31536000, immutable';

async function page(url, ctx) {
  // Only the current version may be kept by browsers, so a phone never holds on to old code under a new address.
  const keep = url.searchParams.get('v') === V ? LONG : 'no-cache';
  switch (url.pathname) {
    case '/app.js': return reply(app, 'text/javascript; charset=utf-8', keep);
    case '/style.css': return reply(css, 'text/css; charset=utf-8', keep);
    case '/icon.svg': return reply(ICON, 'image/svg+xml', LONG);
    case '/icon.png': return reply(Uint8Array.from(atob(PNG), (c) => c.charCodeAt(0)), 'image/png', LONG);
    case '/manifest.webmanifest': return reply(MANIFEST, 'application/manifest+json');
    case '/robots.txt': return reply('User-agent: *\nDisallow: /\n', 'text/plain');
    case '/font.woff2': { // served from our own address, so visitors never contact another site
      const r = await fetch(FONT, { cf: { cacheEverything: true, cacheTtl: 31536000 } });
      return r.ok ? reply(r.body, 'font/woff2', LONG) : reply('', 'text/plain', 'no-store', 404);
    }
  }
  return reply(HTML, 'text/html; charset=utf-8');
}

const text = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, max) : '';
const line = (v, max) => text(typeof v === 'string' ? v.replace(/\s+/g, ' ') : v, max);
const words = (a) => { const seen = new Set(); return (Array.isArray(a) ? a : []).slice(0, 12).map((x) => line(x, 40)).filter((x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase())); };
const isSlot = (s) => typeof s === 'string' && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01]):[mae]$/.test(s);
const needName = (v) => { const n = line(v, 24); if (!n) throw new Oops(400, 'Enter a name.'); return n; };
const needTitle = (v) => { const t = line(v, 60); if (!t) throw new Oops(400, 'Give the meet-up a name.'); return t; };
const secret = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, '-').replace(/\//g, '_');
const hash = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const newCode = () => { const r = crypto.getRandomValues(new Uint8Array(6)); return WORDS[r[0] % WORDS.length] + '-' + [...r.slice(1)].map((b) => ABC[b % ABC.length]).join(''); };
// Other people only see the first half of a full UK postcode.
const halfPostcode = (s) => s.replace(/\b([a-z]{1,2}\d[a-z\d]?)\s*\d[a-z]{2}\b/gi, (m, a) => a.toUpperCase());

const TIMES = { m: 'morning', a: 'afternoon', e: 'evening' };
const mark = (people) => hash(JSON.stringify(people.map((p) => [p.id, p.details])));
// Makes fresh suggestions for one meet-up. Each meet-up is limited to one go an hour, and the whole app to DAILY a day.
async function refresh(env, code) {
  const now = Date.now(), today = new Date(now).toISOString().slice(0, 10), q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const claim = await q('INSERT INTO plans (code,tried) VALUES (?,?) ON CONFLICT(code) DO UPDATE SET tried=excluded.tried WHERE plans.tried<=?', code, now - HOUR + 5 * 6e4, now - HOUR).run(); // held for five minutes while it works
  if (!claim.meta.changes) throw new Oops(429, 'Suggestions can be refreshed once an hour.');
  const again = (wait) => q('UPDATE plans SET tried=? WHERE code=?', now - HOUR + wait, code).run();
  const used = await q('INSERT INTO counts (day,n) VALUES (?,1) ON CONFLICT(day) DO UPDATE SET n=n+1 RETURNING n', today).first();
  if (used.n > DAILY) { await again(0); throw new Oops(429, 'We’ve made as many suggestions as we can today. Try again tomorrow.'); }
  const rows = (await q('SELECT id,details FROM people WHERE code=? ORDER BY admin DESC, rowid', code).all()).results, people = rows.map((p) => ({ id: p.id, d: JSON.parse(p.details) }));
  const n = {}; people.forEach((p) => (p.d.free || []).forEach((s) => { if (s >= today) n[s] = (n[s] || 0) + 1; }));
  const order = Object.keys(n).sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1)), meet = await q('SELECT chosen FROM meetups WHERE code=?', code).first(), best = order.slice(0, 3).map((s) => new Date(s.slice(0, 10)).toLocaleDateString('en-GB', { weekday: 'long' }) + ' ' + TIMES[s.slice(-1)]);
  // Transitous is run by volunteers, who ask apps to stay under about 720 lookups a day.
  const spend = async (k) => (await q('INSERT INTO counts (day,n) VALUES (?,?) ON CONFLICT(day) DO UPDATE SET n=n+excluded.n RETURNING n', today + ':rides', k).first()).n <= RIDES;
  try {
    const body = await makePlan(env, people, best, (meet && meet.chosen) || order[0], spend), last = await q('SELECT body FROM plans WHERE code=?', code).first();
    if (body.gaps && last.body && !JSON.parse(last.body).gaps) throw new Sorry('The map service is busy, so we’ve kept the last suggestions. Try again in a few minutes.');
    await q('UPDATE plans SET made=?, tried=?, sig=?, body=? WHERE code=?', Date.now(), now, await mark(rows), JSON.stringify(body), code).run();
    if (body.gaps) await again(5 * 6e4); // the map service was busy, so allow another go soon
  } catch (e) { await again(e instanceof Sorry ? 0 : 3 * 6e4); if (e instanceof Sorry) throw new Oops(409, e.message); throw e; }
}

const bearer = (req) => { const t = (req.headers.get('authorization') || '').replace(/^Bearer /, ''); return t && t.length < 100 ? t : ''; };
async function body(req) {
  if (req.method === 'GET' || req.method === 'DELETE') return {};
  const raw = await req.text();
  if (raw.length > 12000) throw new Oops(413, 'That’s too much to save. Shorten it and try again.');
  let b; try { b = raw ? JSON.parse(raw) : {}; } catch { throw new Oops(400, 'That couldn’t be read. Try again.'); }
  return b && typeof b === 'object' ? b : {};
}

// Signing in on more than one device. Each device holds its own key. Devices joined by a one-time code share an owner,
// and an owner can open every meet-up that any of their devices has joined. Only hashes of keys and codes are kept.
const CODE_LIFE = 10 * 6e4;
async function devices(req, env, url) {
  const ip = req.headers.get('cf-connecting-ip') || 'local', now = Date.now(), M = req.method, q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const allow = async (b, key) => { if (b && !(await b.limit({ key })).success) throw new Oops(429, 'Too many tries. Wait a minute, then try again.'); };
  await allow(env.LIMIT, ip);
  const b = await body(req), key = bearer(req), mine = key ? await hash(key) : '', dev = key ? await q('SELECT owner FROM devices WHERE token=?', mine).first() : null;
  // Brings in the meet-ups this device joined by itself. Holding a meet-up's key proves it is theirs.
  const claim = async (owner) => { const list = Object.entries(b.meets && typeof b.meets === 'object' ? b.meets : {}).filter(([c, t]) => typeof t === 'string' && t.length < 100 && t !== key).slice(0, 40);
    if (list.length) await env.DB.batch(await Promise.all(list.map(async ([c, t]) => q('UPDATE people SET owner=? WHERE code=? AND token=?', owner, c, await hash(t))))); };

  if (url.pathname === '/api/link' && M === 'POST') {
    await allow(env.STRICT, 'link' + ip);
    const owner = dev ? dev.owner : crypto.randomUUID(); let fresh = null;
    await claim(owner);
    if (!(await q('SELECT 1 FROM people WHERE owner=? LIMIT 1', owner).first())) throw new Oops(409, 'Start or join a meet-up first, then you can add another device.');
    if (!dev) { fresh = secret(); await q('INSERT INTO devices (token,owner,at) VALUES (?,?,?)', await hash(fresh), owner, now).run(); }
    const code = String(100000000 + crypto.getRandomValues(new Uint32Array(1))[0] % 100000000).slice(1);
    await env.DB.batch([q('DELETE FROM links WHERE owner=? OR expires<?', owner, now), q('INSERT INTO links (code,owner,expires) VALUES (?,?,?)', await hash(code), owner, now + CODE_LIFE)]);
    return json({ code, key: fresh });
  }
  if (url.pathname === '/api/signin' && M === 'POST') {
    await allow(env.STRICT, 'signin' + ip); await allow(env.LIMIT, 'signin-all');
    const code = String(b.code || '').replace(/\D/g, '');
    const row = code.length === 8 ? await q('DELETE FROM links WHERE code=? AND expires>? RETURNING owner', await hash(code), now).first() : null;
    if (!row) throw new Oops(404, 'That code didn’t work. Codes last 10 minutes and work once, so get a new one on your other device.');
    const fresh = secret();
    await claim(row.owner);
    await env.DB.batch([...(dev ? [q('DELETE FROM devices WHERE token=?', mine), q('UPDATE people SET owner=? WHERE owner=?', row.owner, dev.owner), q('UPDATE devices SET owner=? WHERE owner=?', row.owner, dev.owner)] : []),
      q('INSERT INTO devices (token,owner,at) VALUES (?,?,?)', await hash(fresh), row.owner, now)]);
    return json({ key: fresh, meets: await meetsOf(q, row.owner) });
  }
  if (!dev) throw new Oops(401, 'This device isn’t signed in.');
  const count = async () => (await q('SELECT COUNT(*) n FROM devices WHERE owner=?', dev.owner).first()).n;
  if (url.pathname === '/api/link' && M === 'GET') return json({ waiting: !!(await q('SELECT 1 FROM links WHERE owner=? AND expires>?', dev.owner, now).first()), devices: await count() });
  if (url.pathname === '/api/me' && M === 'GET') return json({ meets: await meetsOf(q, dev.owner), devices: await count() });
  if (url.pathname === '/api/me' && M === 'DELETE') {
    if (url.searchParams.has('others')) await env.DB.batch([q('UPDATE people SET token=? WHERE owner=?', mine, dev.owner), q('DELETE FROM devices WHERE owner=? AND token<>?', dev.owner, mine), q('DELETE FROM links WHERE owner=?', dev.owner)]);
    else await q('DELETE FROM devices WHERE token=?', mine).run();
    return json({ ok: true });
  }
  throw new Oops(404, 'There’s nothing at this address.');
}
const meetsOf = async (q, owner) => (await q('SELECT DISTINCT m.code, m.title FROM people p JOIN meetups m ON m.code=p.code WHERE p.owner=?', owner).all()).results;

async function api(req, env, url, ctx) {
  const ip = req.headers.get('cf-connecting-ip') || 'local', now = Date.now();
  const allow = async (b, key) => { if (b && !(await b.limit({ key })).success) throw new Oops(429, 'Too many tries. Wait a minute, then try again.'); };
  await allow(env.LIMIT, ip);
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const b = await body(req);
  // A device that is signed in adds new meet-ups to its owner, so the person's other devices see them too.
  const ownerOf = async () => { const d = typeof b.key === 'string' && b.key.length < 100 ? await q('SELECT owner FROM devices WHERE token=?', await hash(b.key)).first() : null; return d ? d.owner : null; };
  const [, , , rawCode, part, id, act] = url.pathname.split('/');
  const M = req.method;

  if (!rawCode) {
    if (M !== 'POST') throw new Oops(405, 'Not allowed.');
    await allow(env.STRICT, 'new' + ip);
    const title = needTitle(b.title), name = needName(b.name), code = newCode(), token = secret();
    await env.DB.batch([
      q('INSERT INTO meetups (code,title,created,touched) VALUES (?,?,?,?)', code, title, now, now),
      q('INSERT INTO people (id,code,name,name_key,admin,token,joined,owner) VALUES (?,?,?,?,1,?,?,?)', crypto.randomUUID(), code, name, name.toLowerCase(), await hash(token), now, await ownerOf())]);
    return json({ code, token });
  }

  const code = rawCode.toUpperCase();
  const given = bearer(req), key = given && await hash(given);
  const mine = given ? await q('SELECT * FROM people WHERE code=? AND token=?', code, key).first() || await q('SELECT p.* FROM devices d JOIN people p ON p.owner=d.owner WHERE d.token=? AND p.code=? ORDER BY p.admin DESC LIMIT 1', key, code).first() : null;
  if (!mine) await allow(env.STRICT, 'look' + ip);
  const meet = /^[A-Z]{4}-[A-Z2-9]{5}$/.test(code) ? await q('SELECT * FROM meetups WHERE code=?', code).first() : null;
  if (!meet) throw new Oops(404, 'We can’t find that meet-up. Check the code, or it may have been deleted.');
  const people = async () => (await q('SELECT * FROM people WHERE code=? ORDER BY admin DESC, rowid', code).all()).results;
  const touch = () => q('UPDATE meetups SET touched=? WHERE code=?', now, code);
  const edited = () => q('UPDATE meetups SET changed=? WHERE code=?', now, code); // tells the overnight update there is something new
  const addPerson = async (name, token, owner) => {
    const all = await people();
    if (all.length >= MAXPEOPLE) throw new Oops(409, 'A meet-up can have up to ' + MAXPEOPLE + ' people.');
    if (all.some((p) => p.name_key === name.toLowerCase())) throw new Oops(409, 'That name is already on the list. Choose it there, or use a different one.');
    await env.DB.batch([q('INSERT INTO people (id,code,name,name_key,token,joined,owner) VALUES (?,?,?,?,?,?,?)', crypto.randomUUID(), code, name, name.toLowerCase(), token, token ? now : null, owner || null), touch()]);
  };

  if (M === 'POST' && part === 'join') {
    const token = secret(), hashed = await hash(token);
    if (b.name) { if (!meet.open_names) throw new Oops(403, 'Ask the admin to add your name first.'); await addPerson(needName(b.name), hashed, await ownerOf()); return json({ token }); }
    const r = await q('UPDATE people SET token=?, joined=?, owner=? WHERE id=? AND code=? AND token IS NULL', hashed, now, await ownerOf(), String(b.id), code).run();
    if (!r.meta.changes) throw new Oops(409, 'Someone has already joined with that name. If it’s you, sign in with a code from your other device.');
    await touch().run();
    return json({ token });
  }
  if (!mine) {
    if (M !== 'GET' || part) throw new Oops(401, 'Join this meet-up first.');
    const all = await people();
    return json({ joined: false, title: meet.title, admin: all.find((p) => p.admin).name, openNames: !!meet.open_names, names: all.map((p) => ({ id: p.id, name: p.name, taken: !!p.token })) });
  }

  const admin = !!mine.admin, onlyAdmin = () => { if (!admin) throw new Oops(403, 'Only the admin can do that.'); };
  if (M === 'GET' && !part) {
    const [all, vs, pl] = [await people(), (await q('SELECT person,slot FROM votes WHERE code=?', code).all()).results, await q('SELECT * FROM plans WHERE code=?', code).first()];
    const votes = {}; for (const v of vs) (votes[v.slot] ??= []).push(v.person);
    return json({ joined: true, title: meet.title, me: mine.id, isAdmin: admin, openNames: !!meet.open_names, showDiet: !!meet.show_diet, chosen: meet.chosen, place: meet.place ? JSON.parse(meet.place) : null, votes,
      plan: pl && pl.body ? { ...JSON.parse(pl.body), made: pl.made, old: pl.sig !== await mark(all) } : null, wait: pl ? Math.max(0, pl.tried + HOUR - now) : 0,
      hasDiet: all.some((p) => JSON.parse(p.details).diet?.length),
      people: all.map((p) => {
        const d = { from: '', limit: 0, free: [], acts: [], food: [], diet: [], notes: '', ...JSON.parse(p.details) }, self = p.id === mine.id;
        const diet = self || admin || meet.show_diet ? d.diet : undefined;
        return { ...d, diet, hasDiet: diet ? diet.length > 0 : undefined, from: self ? d.from : halfPostcode(d.from), id: p.id, name: p.name, admin: !!p.admin, joined: !!p.token };
      }) });
  }
  if (M === 'PUT' && part === 'me') {
    const n = Math.round(Number(b.limit) / 15) * 15;
    const d = { from: line(b.from, 60), limit: n > 0 && n <= 240 ? n : 0, by: b.by === 'car' || b.by === 'transit' ? b.by : '', free: [...new Set((Array.isArray(b.free) ? b.free : []).filter(isSlot))].slice(0, 90), acts: words(b.acts), food: words(b.food), diet: words(b.diet), notes: text(b.notes, 400) };
    const next = JSON.stringify(d);
    await env.DB.batch([q('UPDATE people SET details=? WHERE id=?', next, mine.id), touch(), ...(next === mine.details ? [] : [edited()])]);
    return json({ ok: true });
  }
  if (M === 'POST' && part === 'vote') {
    if (!isSlot(b.slot)) throw new Oops(400, 'Choose a time from the list.');
    const n = (await q('SELECT COUNT(*) n FROM votes WHERE person=?', mine.id).first()).n;
    if (b.on && n >= 90) throw new Oops(409, 'That’s the most times you can vote for.');
    await env.DB.batch([b.on ? q('INSERT OR IGNORE INTO votes (code,person,slot) VALUES (?,?,?)', code, mine.id, b.slot) : q('DELETE FROM votes WHERE person=? AND slot=?', mine.id, b.slot), touch()]);
    return json({ ok: true });
  }
  if (M === 'POST' && part === 'people' && !id) {
    if (!admin && !meet.open_names) throw new Oops(403, 'Only the admin can add names to this meet-up.');
    await addPerson(needName(b.name), null);
    return json({ ok: true });
  }
  if (M === 'POST' && part === 'people' && act === 'free') {
    onlyAdmin();
    await env.DB.batch([q('UPDATE people SET token=NULL, joined=NULL, owner=NULL WHERE id=? AND code=? AND admin=0', id, code), touch()]);
    return json({ ok: true });
  }
  if (M === 'DELETE' && part === 'people' && id) {
    if (id !== mine.id) onlyAdmin();
    await env.DB.batch([q('DELETE FROM people WHERE id=? AND code=? AND admin=0', id, code), touch(), edited()]);
    return json({ ok: true });
  }
  if (M === 'POST' && part === 'plan') {
    onlyAdmin();
    await allow(env.STRICT, 'plan' + ip);
    const job = refresh(env, code);
    ctx.waitUntil(job.catch(() => {})); // finishes even if they close the page
    await job;
    return json({ ok: true });
  }
  if (M === 'PUT' && part === 'settings' && 'pick' in b) {
    onlyAdmin();
    const pl = await q('SELECT made,body FROM plans WHERE code=?', code).first(), all = pl && pl.body && JSON.parse(pl.body), p = all && all.plans[b.pick];
    if (!p || pl.made !== b.made) throw new Oops(409, 'The suggestions have just changed. Have another look, then choose.');
    await q('UPDATE meetups SET place=?, chosen=?, touched=? WHERE code=?', JSON.stringify({ t: all.places[p.p].n, a: p.a, f: p.f }), isSlot(b.chosen) ? b.chosen : meet.chosen, now, code).run();
    return json({ ok: true });
  }
  if (M === 'PUT' && part === 'settings' && 'place' in b) { onlyAdmin(); await q('UPDATE meetups SET place=NULL, touched=? WHERE code=?', now, code).run(); return json({ ok: true }); }
  if (M === 'PUT' && part === 'settings') {
    onlyAdmin();
    const s = { title: 'title' in b ? needTitle(b.title) : meet.title, open: 'openNames' in b ? +!!b.openNames : meet.open_names, diet: 'showDiet' in b ? +!!b.showDiet : meet.show_diet, chosen: 'chosen' in b ? (isSlot(b.chosen) ? b.chosen : null) : meet.chosen };
    await q('UPDATE meetups SET title=?, open_names=?, show_diet=?, chosen=?, touched=? WHERE code=?', s.title, s.open, s.diet, s.chosen, now, code).run();
    return json({ ok: true });
  }
  if (M === 'DELETE' && !part) { onlyAdmin(); await q('DELETE FROM meetups WHERE code=?', code).run(); return json({ ok: true }); }
  throw new Oops(404, 'There’s nothing at this address.');
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const own = ['/api/link', '/api/signin', '/api/me'].includes(url.pathname);
    if (!own && url.pathname !== '/api/m' && !url.pathname.startsWith('/api/m/')) return req.method === 'GET' || req.method === 'HEAD' ? page(url, ctx) : json({ error: 'Not allowed.' }, 405);
    try { return await (own ? devices(req, env, url) : api(req, env, url, ctx)); } catch (e) {
      if (e instanceof Oops) return json({ error: e.message }, e.status);
      console.error(e.message); return json({ error: 'Something went wrong at our end. Try again in a minute.' }, 500);
    }
  },
  // Once a night: delete meet-ups nobody has touched for 90 days. Their people, votes and plans go with them.
  // From midnight to 5am: update suggestions, one meet-up at a time, only where someone has changed their details since
  // the last ones. With no changes it looks once at a short index, finds nothing and stops.
  async scheduled(ev, env) {
    const now = Date.now(), q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
    if (ev.cron === '17 3 * * *') { await env.DB.batch([q('DELETE FROM meetups WHERE touched < ?', now - DAYS * 864e5), q('DELETE FROM areas WHERE at < ?', now - 60 * 864e5), q('DELETE FROM counts WHERE day < ?', new Date(now - 7 * 864e5).toISOString().slice(0, 10)), q('DELETE FROM links WHERE expires < ?', now), q('DELETE FROM devices WHERE at < ? AND owner NOT IN (SELECT owner FROM people WHERE owner IS NOT NULL)', now - DAYS * 864e5)]); return; }
    const m = await q('SELECT m.code, p.sig FROM meetups m LEFT JOIN plans p ON p.code=m.code WHERE m.changed IS NOT NULL AND m.place IS NULL AND m.changed > COALESCE(p.made,0) AND COALESCE(p.tried,0) < ? ORDER BY m.changed LIMIT 1', now - 6 * HOUR).first();
    if (!m) return;
    const done = () => q('UPDATE meetups SET changed=NULL WHERE code=?', m.code).run(), rows = (await q('SELECT id,details FROM people WHERE code=? ORDER BY admin DESC, rowid', m.code).all()).results;
    if (!rows.some((p) => JSON.parse(p.details).from) || m.sig === await mark(rows)) return done(); // nowhere to work from, or changed back
    try { await refresh(env, m.code); await done(); } catch (e) { if (e.status === 409) await done(); console.error('nightly: ' + e.message); }
  }
};