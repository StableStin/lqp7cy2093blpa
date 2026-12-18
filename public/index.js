/* Evade frontend on Scramjet. Edit APPS for the apps page; add lowercase titles to HIDE to hide gn-math games. */
/* gn-math games load from the catalog at runtime. Titles listed here are hidden from the grid. */
const HIDE = [];
/* cloud tab on the apps page: [name, url, color]. Add or remove cloud gaming sites here. */
const CLOUD = [["GeForce NOW","https://play.geforcenow.com/","#76b900"],["Xbox Cloud Gaming","https://www.xbox.com/play","#107c10"],["Boosteroid","https://cloud.boosteroid.com/","#0d6efd"],["Amazon Luna","https://luna.amazon.com/","#7d3cff"],["now.gg","https://now.gg/","#1e90ff"],["Antstream Arcade","https://www.antstream.com/","#e8318a"],["Blacknut","https://www.blacknut.com/","#ff5a36"],["Loudplay","https://loudplay.io/","#00b3a4"]];
const APPS = [["YouTube","https://www.youtube.com/","#e11"],["Spotify","https://open.spotify.com/","#1db954"],["SoundCloud","https://soundcloud.com/","#f50"],["Twitch","https://www.twitch.tv/","#7b3fe4"],["Netflix","https://www.netflix.com/","#b00"],["TikTok","https://www.tiktok.com/","#111"],["Discord","https://discord.com/app","#5865f2"],["Reddit","https://www.reddit.com/","#ff4500"],["X","https://x.com/","#222"],["Instagram","https://www.instagram.com/","#c13584"],["Pinterest","https://www.pinterest.com/","#c8232c"],["GitHub","https://github.com/","#333"],["Tubi","https://tubitv.com/","#6a1bd7"],["Pluto TV","https://pluto.tv/","#c9a800"],["Wikipedia","https://www.wikipedia.org/","#555"],["Google","https://www.google.com/","#4285f4"],["Internet Archive","https://archive.org/","#2a6"],["Gauth","https://www.gauthmath.com/","#e22"]];
const ENGINES = {ddg:"https://duckduckgo.com/?q=",google:"https://www.google.com/search?q=",brave:"https://search.brave.com/search?q=",bing:"https://www.bing.com/search?q="};
const ENGCOLOR = {ddg:"#de5833",google:"#4285f4",brave:"#fb542b",bing:"#0c8484"};
const ENGSITE = {ddg:["duckduckgo","duckduckgo.com"],google:["google","google.com"],brave:["brave","search.brave.com"],bing:["bing","bing.com"]};
const CLOAKS = {classroom:["Home","https://ssl.gstatic.com/classroom/favicon.png"],docs:["Google Docs","https://ssl.gstatic.com/docs/documents/images/kix-favicon7.ico"],drive:["My Drive - Google Drive","https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_48dp.png"]};
const ICONS = {home:"M3 10l9-7 9 7v10H3z",games:"M6 8h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5 2l-1-1H8l-1 1a3 3 0 0 1-5-2v-2a4 4 0 0 1 4-4zM8 11v3M6.5 12.5h3",apps:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",music:"M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",ai:"M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z",settings:"M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M16 4v4M10 10v4M18 16v4"};
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const st = (k, v) => { try { if (v === undefined) return localStorage.getItem("evade." + k); localStorage.setItem("evade." + k, v); } catch (e) {} return null; };
const toUrl = (q) => { q = q.trim(); if (/^https?:\/\//i.test(q)) return q; if (!/\s/.test(q) && q.indexOf(".") > 0 && !/\.$/.test(q)) return "https://" + q; return (ENGINES[st("engine")] || ENGINES.ddg) + encodeURIComponent(q); };
const setView = (v) => {
  const ch = document.body.dataset.view !== v;
  const wasApp = ch && document.body.classList.contains("play") && !document.body.classList.contains("gm") && playKind !== "music";
  document.body.dataset.view = v; document.body.classList.remove("play", "gm"); stopZone();
  if (wasApp) { pfr = null; try { $("#pf").src = "about:blank"; } catch (e) {} } /* memory: an app you have left stops running instead of idling in the background */
  if (ch) { vtok++; vl.hidden = true; }
  if (v === "browser" && !ctl) showCard(); if (v === "games") loadZones(); if (v === "ai") checkAiStatus(true); if (ch && v !== "browser") viewLoad(v);
};
const splash = $("#splash"), fill = $("#barFill"), smsg = $("#splMsg"); let finished = false;
const rider = $("#rider");
const prog = (p, t) => { const x = "calc(15px + " + (p / 100) + " * (100% - 30px))"; fill.style.width = x; rider.style.left = x; if (t) smsg.textContent = t; };
const fin = () => { if (finished) return; finished = true; prog(100, "done!"); setTimeout(() => { splash.classList.add("out"); setTimeout(() => splash.remove(), 500); }, 450); };
prog(25, "loading..."); setTimeout(fin, 7000);

/* backgrounds: home and everything else, each can be a saved image link */
const BG = { h: { key: "bgh", v: "--bg-home", def: null }, t: { key: "bgt", v: "--bg-tabs", def: "/bg-space.jpg" } }, bgImg = {};
const cssUrl = (u) => "url(" + JSON.stringify(u) + ")";
function applyBg(k, u) {
  const o = BG[k], url = u || o.def;
  if (!url) { document.documentElement.style.removeProperty(o.v); bgImg[k] = { complete: true }; return; } /* the home tab's default is plain black, no image to wait on */
  const im = new Image(); document.documentElement.style.setProperty(o.v, cssUrl(url)); im.onerror = () => document.documentElement.style.removeProperty(o.v); im.src = url; bgImg[k] = im;
}
applyBg("h", st("bgh")); applyBg("t", st("bgt"));

/* loading screen when you click a tab and something still has to load */
const vl = $("#vload"), vfill = $("#vfill"), vrider = $("#vrider"), vmsg = $("#vmsg"); let vtok = 0;
const vprog = (p, t) => { const x = "calc(15px + " + (p / 100) + " * (100% - 30px))"; vfill.style.width = x; vrider.style.left = x; if (t) vmsg.textContent = t; };
function viewLoad(v) {
  const k = ++vtok, sec = $("#v-" + v), pend = [];
  if (sec) sec.querySelectorAll("img").forEach((im) => { if (im.complete) return; const r = im.getBoundingClientRect(); if (r.width && r.top < innerHeight && r.bottom > 0) pend.push(im); });
  const b = bgImg[v === "home" ? "h" : "t"]; if (b && !b.complete) pend.push(b);
  if (v === "games" && gnState !== "ok") pend.push(zonesWait);
  if (!pend.length) { vl.hidden = true; return; }
  let n = 0, ended = false; vl.hidden = false; vl.style.opacity = 1; vprog(10, "loading...");
  const end = () => { if (ended || k !== vtok) return; ended = true; vprog(100, "done!"); setTimeout(() => { if (k !== vtok) return; vl.style.opacity = 0; setTimeout(() => { if (k === vtok) vl.hidden = true; }, 260); }, 350); };
  const step = () => { if (k !== vtok || ended) return; n++; vprog(10 + 90 * n / pend.length); if (n >= pend.length) end(); };
  pend.forEach((it) => { if (it.then) it.then(step, step); else { it.addEventListener("load", step, { once: true }); it.addEventListener("error", step, { once: true }); } });
  setTimeout(end, 4000);
}

/* icons, jumping letters, sidebar toggle */
$$("[data-i]").forEach((b) => { b.firstChild.innerHTML = '<path d="' + ICONS[b.dataset.i] + '"/>'; b.firstChild.setAttribute("viewBox", "0 0 24 24"); });
$$(".jump").forEach((el) => { const t = el.textContent; el.setAttribute("aria-label", t); el.textContent = ""; [...t].forEach((c) => { const s = document.createElement("span"); s.setAttribute("aria-hidden", "true"); s.textContent = c; el.appendChild(s); }); });
/* little silver dots floating on the home page and the new tab page */
const dotCvs = $$("canvas.dots").map((c) => ({ c, x: c.getContext("2d"), d: [], w: 0, h: 0 })), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mkDot = (w, h) => ({ x: Math.random() * w, y: Math.random() * h, r: 0.5 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.14, vy: -0.03 - Math.random() * 0.16, a: 0.28 + Math.random() * 0.55, ph: Math.random() * 6.28 });
function dotsFrame(t) {
  dotCvs.forEach((o) => {
    if (!o.c.offsetParent) return; const w = o.c.clientWidth, h = o.c.clientHeight; if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (o.w !== w || o.h !== h) { o.w = w; o.h = h; o.c.width = w * dpr; o.c.height = h * dpr; o.d = Array.from({ length: Math.min(120, Math.round(w * h / 15000)) }, () => mkDot(w, h)); }
    const x = o.x; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    o.d.forEach((p) => {
      if (!calm) { p.x += p.vx; p.y += p.vy; if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; } if (p.x < -4) p.x = w + 4; else if (p.x > w + 4) p.x = -4; }
      const a = calm ? p.a : p.a * (0.7 + 0.3 * Math.sin(t / 1100 + p.ph));
      if (p.r > 1.1) { x.beginPath(); x.arc(p.x, p.y, p.r * 3.2, 0, 6.283); x.fillStyle = "rgba(205,210,220," + (a * 0.1) + ")"; x.fill(); }
      x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fillStyle = "rgba(218,222,230," + a + ")"; x.fill();
    });
  });
  requestAnimationFrame(dotsFrame);
}
requestAnimationFrame(dotsFrame);
if (st("hid") === "1") document.body.classList.add("hid");
const syncTog = () => { const h = document.body.classList.contains("hid"); $("#tog").textContent = h ? "\u203A" : "\u2039"; st("hid", h ? "1" : "0"); };
$("#tog").onclick = () => { document.body.classList.toggle("hid"); syncTog(); }; syncTog();
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-view],button[data-open]"); if (!b || b.closest("#v-browser")) return;
  if (b.dataset.open) play(b.dataset.open, "music"); else setView(b.dataset.view);
});

/* cards: apps and gn-math games share one look */
const favSrc = (u, n) => "https://www.google.com/s2/favicons?domain=" + new URL(u).hostname + "&sz=" + (n || 128);
function makeCard(name, onclick) {
  const b = document.createElement("button"); b.className = "gt"; b.dataset.n = name.toLowerCase();
  const d = document.createElement("div"); d.className = "th"; const p = document.createElement("p"); p.textContent = name.toLowerCase();
  b.append(d, p); b.onclick = onclick; return [b, d];
}
function bindFind(input, grid, countEl, names) {
  const run = () => {
    const q = input ? input.value.trim().toLowerCase() : "", cat = grid.dataset.cat || ""; let n = 0;
    grid.querySelectorAll(".gt").forEach((t) => { const ok = (!q || t.dataset.n.includes(q)) && (!cat || (t.dataset.c || "").split(" ").includes(cat)); t.hidden = !ok; if (ok) n++; });
    countEl.textContent = n + " available" + (cat && names && names[cat] ? " \u00b7 " + names[cat] : "");
  };
  if (input) input.oninput = run; run(); return run;
}
(function apps() {
  const mk = (list, g) => { const frag = document.createDocumentFragment();
    list.forEach(([n, u, c]) => { const [b, d] = makeCard(n, () => play(u, "apps", false)); d.style.background = "color-mix(in srgb," + c + " 38%,#050505)"; const i = new Image(); i.alt = ""; i.loading = "lazy"; i.className = "fav"; i.src = favSrc(u); i.onerror = () => { const t = document.createElement("b"); t.textContent = n[0]; t.className = "ltr"; i.replaceWith(t); }; d.appendChild(i); frag.appendChild(b); });
    g.appendChild(frag); };
  const gA = $("#appGrid"), gC = $("#cloudGrid"), inp = $("#afind"), cnt = $("#acount"); mk(APPS, gA); mk(CLOUD, gC);
  const runs = { apps: bindFind(inp, gA, cnt), cloud: bindFind(inp, gC, cnt) }; let cur = "apps";
  const TABS = [["apps", "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"], ["cloud", "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"]];
  TABS.forEach(([id, p]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.t = id; b.className = "gtab" + (id === cur ? " on" : ""); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + p + '"/></svg><span></span>'; b.lastChild.textContent = id;
    b.onclick = () => { cur = id; $$("#atabs .gtab").forEach((x) => x.classList.toggle("on", x.dataset.t === id)); gA.hidden = id !== "apps"; gC.hidden = id !== "cloud"; runs[id](); }; $("#atabs").appendChild(b); });
  inp.oninput = () => runs[cur]();
})();

/* games: tabs row like the reference, one tab per source */
const COVERS = "https://cdn.jsdelivr.net/gh/freebuisness/covers@main/";
let zonesDone; const zonesWait = new Promise((r) => { zonesDone = r; });
let zones = [], gnState = "idle";
const SOURCES = [{ id: "gn-math", icon: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" }];
SOURCES.forEach((src, i) => { const b = document.createElement("button"); b.className = "gtab" + (i === 0 ? " on" : ""); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + src.icon + '"/></svg><span></span>'; b.lastChild.textContent = src.id; $("#gtabs").appendChild(b); });
/* categories: gn-math has no category data, so games are sorted by words in their names */
const CATS = [
  ["action", "action & shooter", /shoot|gun|sniper|strike|zombie|combat|bullet|\bwar\b|battle|bazooka|bowmaster|archer|soldier|assault|tank|fps|hunt|ninja|knife|sword|gladi|raid|mission|special ops|commando/],
  ["platformer", "platformer", /platform|jump|runner|\brun\b|parkour|geometry|\bovo\b|ovo \d|vex|tunnel|crossy|temple|subway|cube|hop|climb|fireboy|watergirl|super |mario|dash|tower climb/],
  ["racing", "racing & driving", /race|racing|drift|\bcar\b|cars|drive|driving|truck|moto|bike|rally|kart|speed|rush|traffic|parking|burnout|slope|road|rider|hill climb|taxi|bus/],
  ["sports", "sports", /soccer|football|basket|baseball|golf|tennis|hockey|\bpool\b|bowling|boxing|sport|penalty|cricket|volley|\bski|skate|surf|dunk|nba|fifa|ping pong|table tennis|snooker|billiard|wrestl|rugby|retro bowl|archery|dodgeball|swim/],
  ["puzzle", "puzzle & brain", /puzzle|2048|sort|match|block|tetris|sudoku|brain|word|solitaire|chess|checkers|mahjong|tiles|merge|connect|bubble|candy|jewel|riddle|logic|maze|wordle|minesweeper|cross|crossword|trivia|quiz|hole|pipe|knot|rope|physics/],
  ["strategy", "strategy & tower defense", /tower|defen[sc]e|strategy|empire|kingdom|clash|civiliz|commander|castle|rts|general|tycoon|manager|simulator|\bsim\b|farm|shop|restaurant|cooking|builder|city|craft/],
  ["idle", "idle & clicker", /clicker|idle|cookie|incremental|clicking|\btap\b|evolution|clicks/],
  ["horror", "horror", /fnaf|five nights|horror|scary|haunted|granny|backrooms|nightmare|creepy|ghost|slender|poppy|evil|dead|zombie|escape|terror|fear|spooky|bendy|hello neighbor|baldi|mascot/],
  ["music", "music & rhythm", /fnf|friday night|rhythm|music|piano|beat|sprunki|dance|guitar|drum|incredibox|tiles|hero|song|karaoke/],
  ["fighting", "fighting", /fight|fighter|duel|kombat|boxing|wrestl|brawl|karate|smash|street fighter|stick war|stickman|ragdoll|arena|clash/],
  ["retro", "retro & classic", /retro|pokemon|mario|sonic|zelda|\bnes\b|snes|gba|n64|doom|pac|tetris|classic|atari|arcade|contra|metroid|kirby|mega man|castlevania|tamagotchi|snake|pong|flappy|dino/],
  ["io", "io & multiplayer", /\.io|\bio\b|multiplayer|agar|slither|surviv|krunker|shell shockers|online|paper\.io|diep|bonk|tanks|1v1|2 player|two player|2-player|2p/],
  ["adventure", "adventure & rpg", /rpg|adventure|quest|dungeon|rogue|hero|legend|fantasy|minecraft|survival|island|story|knight|dragon|wizard|magic|pirate|treasure|mystery|detective|explore/],
];
const CATNAME = Object.fromEntries(CATS.map((c) => [c[0], c[1]])); CATNAME.other = "other";
const catsOf = (name) => { const n = String(name).toLowerCase(), r = CATS.filter((c) => c[2].test(n)).map((c) => c[0]); return r.length ? r : ["other"]; };
let runGames = null;
const gtabs = $("#gtabs"), catBtn = document.createElement("button"), catMenu = document.createElement("div");
catBtn.type = "button"; catBtn.className = "gcat"; catBtn.setAttribute("aria-label", "categories"); catBtn.setAttribute("aria-haspopup", "true"); catBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
catMenu.className = "catmenu"; catMenu.hidden = true; gtabs.insertBefore(catBtn, gtabs.firstChild); gtabs.appendChild(catMenu);
function closeCats() { catMenu.hidden = true; catBtn.classList.remove("open"); }
function buildCats() {
  const g = $("#gameGrid"), counts = {}; g.querySelectorAll(".gt").forEach((t) => (t.dataset.c || "").split(" ").forEach((c) => { if (c) counts[c] = (counts[c] || 0) + 1; }));
  const items = [["", "all games", g.querySelectorAll(".gt").length]].concat(CATS.concat([["other", "other"]]).filter((c) => counts[c[0]]).map((c) => [c[0], c[1], counts[c[0]]]));
  catMenu.textContent = "";
  items.forEach(([id, label, n]) => { const b = document.createElement("button"); b.type = "button"; b.className = (g.dataset.cat || "") === id ? "on" : ""; b.innerHTML = "<span></span><small></small>"; b.firstChild.textContent = label; b.lastChild.textContent = n || "";
    b.onclick = () => { g.dataset.cat = id; catBtn.classList.toggle("set", !!id); if (runGames) runGames(); buildCats(); closeCats(); }; catMenu.appendChild(b); });
}
catBtn.onclick = (e) => { e.stopPropagation(); const open = catMenu.hidden; catMenu.hidden = !open; catBtn.classList.toggle("open", open); };
document.addEventListener("click", (e) => { if (!catMenu.contains(e.target)) closeCats(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCats(); });
const coverFile = (z) => String(z.cover || "").replace("{COVER_URL}", "").replace(/^\/+/, "");
const gameFile = (z) => { const u = String(z.url || ""); return u.indexOf("{HTML_URL}") === 0 ? u.replace("{HTML_URL}", "").replace(/^\/+/, "") : ""; };
function paintGames() {
  const g = $("#gameGrid"), frag = document.createDocumentFragment(); g.textContent = "";
  zones.forEach((z) => {
    const [b, d] = makeCard(z.name, () => playZone(z)); b.dataset.c = catsOf(z.name).join(" ");
    const f = coverFile(z); if (f) { const i = new Image(); i.alt = ""; i.loading = "lazy"; i.decoding = "async"; i.src = COVERS + f; let tried = 0; i.onerror = () => { if (!tried++) i.src = "/gn/cover/" + f.split("/").pop(); else i.remove(); }; d.appendChild(i); }
    frag.appendChild(b);
  });
  g.appendChild(frag); runGames = bindFind($("#gfind"), g, $("#gcount"), CATNAME); buildCats(); zonesDone();
}
async function loadZones() {
  if (gnState === "loading" || gnState === "ok") return; gnState = "loading"; $("#gcount").textContent = "loading games...";
  const urls = ["/gn/zones.json", "https://cdn.jsdelivr.net/gh/freebuisness/assets@main/zones.json", "https://cdn.jsdelivr.net/gh/gn-math/assets@main/zones.json"];
  for (const u of urls) {
    try { const r = await fetch(u); if (!r.ok) continue; const j = await r.json(); if (!Array.isArray(j)) continue;
      zones = j.filter((z) => z && z.id >= 0 && z.name && z.url && HIDE.indexOf(String(z.name).toLowerCase()) < 0);
      gnState = "ok"; paintGames(); return; } catch (e) {}
  }
  gnState = "idle"; zonesDone(); $("#gcount").innerHTML = 'could not load games. <a href="#" id="gretry">try again</a>';
  $("#gretry").onclick = (e) => { e.preventDefault(); loadZones(); };
}
prog(60, "building...");

/* browser tabs with their own history */
/* content filter: a best-effort list of known adult domains plus whole-word adult terms in the hostname or path.
   It is not a perfect content classifier — a site that isn't on this list can still get through, and the broad
   words below (like "sex") can occasionally catch a legitimate site that happens to use one as a whole word/segment. */
const ADULT_HOSTS = new Set(["pornhub.com", "xvideos.com", "xnxx.com", "xhamster.com", "youporn.com", "redtube.com", "spankbang.com", "brazzers.com", "chaturbate.com", "livejasmin.com", "stripchat.com", "onlyfans.com", "fansly.com", "bangbros.com", "motherless.com", "tnaflix.com", "rule34.xxx", "e621.net", "thothub.tv", "javhd.com", "porn.com", "porntrex.com", "tube8.com", "beeg.com", "xmovies8.com", "eporner.com", "pornone.com", "fapello.com", "coomer.party", "coomer.su", "hentaihaven.xxx", "nhentai.net", "hanime.tv", "adultfriendfinder.com", "myfreecams.com", "cam4.com", "camsoda.com", "bongacams.com", "fetlife.com", "pornbox.com", "txxx.com", "sxyprn.com", "hqporner.com", "xhand.com", "sex.com", "ashemaletube.com"]);
const ADULT_WORDS = new Set(["porn", "porno", "pornos", "pornsite", "xxx", "nude", "nudes", "nudity", "naked", "hentai", "nsfw", "sex", "sexy", "sextape", "escort", "escorts", "fetish", "bdsm", "milf", "boobs", "tits", "cumshot", "erotic", "erotica", "shemale", "tranny", "futanari", "futa", "hardcore", "gangbang", "blowjob", "creampie", "squirt", "orgy", "threesome", "cuckold", "voyeur", "upskirt", "camgirl", "camgirls", "thothub", "coomer", "javhd", "stripper", "stripclub"]);
const hostToks = (h) => h.toLowerCase().replace(/^www\./, "").split(/[.\-]+/);
const pathToks = (p) => p.toLowerCase().split(/[\/\-_.?=&%+]+/).filter(Boolean);
function isAdultUrl(raw) {
  let u; try { u = new URL(raw); } catch (e) { return false; }
  if (!/^https?:$/.test(u.protocol)) return false;
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  for (const d of ADULT_HOSTS) if (host === d || host.endsWith("." + d)) return true;
  const toks = hostToks(u.hostname).concat(pathToks(u.pathname + " " + u.search));
  return toks.some((t) => ADULT_WORDS.has(t));
}
function showBlocked(url) {
  let host = url; try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (e) {}
  hideCard(); $("#blockedHost").textContent = host; $("#blockedCard").hidden = false;
}
function hideBlocked() { $("#blockedCard").hidden = true; }
$("#blockedBack").onclick = () => { hideBlocked(); setView("home"); };

const addr = $("#addr"), lc = $("#loadCard"); let ctl = null, tabs = [], cur = null, pending = null, lt = [], tok = 0;
function stage(n, p) { for (let i = 1; i <= 3; i++) $("#ls" + i).className = i < n ? "done" : i === n ? "act" : ""; $("#lbar").style.width = p + "%"; }
function showCard() { tok++; lt.forEach(clearTimeout); lc.hidden = false; stage(1, 25); lt = [setTimeout(() => stage(2, 60), 700), setTimeout(() => stage(3, 85), 1500), setTimeout(hideCard, 20000)]; }
function hideCard() { lt.forEach(clearTimeout); lt = []; if (lc.hidden) return; const k = tok; stage(4, 100); setTimeout(() => { if (k === tok) lc.hidden = true; }, 220); }
const fav = (u) => "https://www.google.com/s2/favicons?domain=" + new URL(u).hostname + "&sz=64";
function draw() {
  $("#tabList").innerHTML = "";
  tabs.forEach((t) => { const d = document.createElement("div"); d.className = "tab" + (t === cur ? " on" : ""); d.innerHTML = "<img><span></span><i>&times;</i>"; const im = d.children[0]; if (t.url) { try { im.src = fav(t.url); } catch (e) { im.style.display = "none"; } } else im.style.display = "none"; im.onerror = () => im.style.display = "none"; d.children[1].textContent = t.title; d.onclick = () => pick(t); d.children[2].onclick = (e) => { e.stopPropagation(); close(t); }; $("#tabList").appendChild(d); });
  $("#empty").style.display = cur && cur.url ? "none" : "flex";
}
function pick(t) {
  const prev = cur; cur = t; lc.hidden = true; hideBlocked(); tok++;
  if (prev && prev !== t) suspend(prev);
  if (t.suspended) wake(t);
  tabs.forEach((x) => x.f.classList.toggle("on", x === t && !!x.url)); addr.value = t.url; draw();
}
/* memory: a tab you have switched away from gets fully unloaded, not just hidden, so nothing keeps running behind the scenes */
function suspend(t) { if (t.suspended || !t.url) return; t.suspended = true; t.fr = null; try { t.f.src = "about:blank"; } catch (e) {} }
function wake(t) { if (!t.suspended) return; t.suspended = false; showCard(); makeFrame(t); t.fr.go(t.url); }
function close(t) { t.f.remove(); tabs = tabs.filter((x) => x !== t); if (!tabs.length) newTab(); else if (cur === t) { cur = null; pick(tabs[tabs.length - 1]); } else draw(); }
function track(t) { if (t.hist[t.hi] === t.url) return; t.hist = t.hist.slice(0, t.hi + 1); t.hist.push(t.url); t.hi = t.hist.length - 1; }
function makeFrame(t) {
  t.fr = ctl.createFrame(t.f, { plugins: [new $scramjetUtils.HttpCachePlugin(), new $scramjetUtils.UrlWatcherPlugin((u) => {
    const url = String(u);
    if (isAdultUrl(url)) { /* catches a link clicked inside an already-open site, not just what was typed */ t.f.src = "about:blank"; t.fr = null; t.url = ""; t.title = "New Tab"; t.f.classList.remove("on"); if (t === cur) { addr.value = ""; showBlocked(url); } draw(); return; }
    t.url = url; try { t.title = new URL(t.url).hostname.replace(/^www\./, ""); } catch (e) {} if (t.nav) { t.nav = 0; if (t.hi >= 0) t.hist[t.hi] = t.url; } else track(t); if (t === cur) addr.value = t.url; draw();
  }), new $scramjetUtils.CatchEscapedLinksPlugin((u) => new URL("/?goto=" + encodeURIComponent(u.href), location.origin))] });
}
function newTab() {
  const f = document.createElement("iframe"); f.title = "Page"; f.allowFullscreen = true; f.allow = "fullscreen; autoplay; clipboard-write"; $("#stage").appendChild(f);
  const t = { f, url: "", title: "New Tab", fr: null, hist: [], hi: -1, nav: 0 };
  f.addEventListener("load", () => { if (t === cur && t.url) hideCard(); });
  if (ctl) makeFrame(t); tabs.push(t); pick(t); return t;
}
function load(t, url, push) {
  if (isAdultUrl(url)) { if (t === cur) showBlocked(url); return; }
  if (t === cur) hideBlocked();
  if (!t.fr) makeFrame(t);
  t.nav = 1; if (push) { t.hist = t.hist.slice(0, t.hi + 1); t.hist.push(url); t.hi = t.hist.length - 1; }
  t.url = url; t.f.classList.add("on"); if (t === cur) { addr.value = url; showCard(); } t.fr.go(url); draw();
}
function go(url) { setView("browser"); document.body.classList.remove("full"); hideBlocked(); if (isAdultUrl(url)) { showBlocked(url); return; } if (!ctl) { pending = url; showCard(); return; } if (!cur) newTab(); load(cur, url, true); }
$("#newTab").onclick = () => newTab();
$("#exitFull").onclick = () => document.body.classList.remove("full");
$("#bar").onsubmit = (e) => { e.preventDefault(); if (addr.value.trim()) go(toUrl(addr.value)); };
$("#homeSearch").onsubmit = (e) => { e.preventDefault(); const q = $("#q").value.trim(); if (q) go(toUrl(q)); };
$("#back").onclick = () => { if (!cur) return; if (cur.hi > 0) { cur.hi--; load(cur, cur.hist[cur.hi], false); } else if (cur.hi === 0) { cur.hi = -1; cur.url = ""; cur.title = "New Tab"; cur.f.classList.remove("on"); addr.value = ""; draw(); } };
$("#fwd").onclick = () => { if (cur && cur.hi < cur.hist.length - 1) { cur.hi++; load(cur, cur.hist[cur.hi], false); } };
$("#reload").onclick = () => { if (cur && cur.url) load(cur, cur.url, false); };
$("#fs").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (cur && cur.url) cur.f.requestFullscreen().catch(() => {}); };
$("#homeBtn").onclick = () => setView("home");

/* music, games and apps play in their own layer, not the browser */
let pfr = null, gameMode = false, isoTok = 0, playKind = null;
function isolate(tries) {
  if (!gameMode) return; const k = ++isoTok;
  (function look(n) {
    if (!gameMode || k !== isoTok) return;
    try {
      const f = $("#pf"), d = f.contentDocument; if (!d || !d.body) throw 0;
      const area = f.clientWidth * f.clientHeight;
      const hit = [...d.querySelectorAll("iframe")].map((e) => [e, e.getBoundingClientRect()]).filter(([e, r]) => r.width * r.height > area * 0.25).sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height)[0];
      if (hit) {
        if (!d.getElementById("evade-iso")) { const sy = d.createElement("style"); sy.id = "evade-iso"; sy.textContent = "html,body{overflow:hidden!important;background:#000!important}body *{visibility:hidden!important}[data-evade-anc]{transform:none!important;filter:none!important;contain:none!important;perspective:none!important;overflow:visible!important}[data-evade-game]{visibility:visible!important;position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;border:0!important;z-index:2147483647!important}"; d.head.appendChild(sy); }
        hit[0].setAttribute("data-evade-game", ""); for (let a = hit[0].parentElement; a; a = a.parentElement) a.setAttribute("data-evade-anc", ""); return;
      }
    } catch (e) {}
    if (n < 40) setTimeout(() => look(n + 1), 500);
  })(tries || 0);
}
function play(url, view, game) {
  playKind = view; setView(view);
  if (!ctl) return alert("The proxy is still starting. Try again in a moment.");
  if (!pfr) { pfr = ctl.createFrame($("#pf"), { plugins: [new $scramjetUtils.HttpCachePlugin(), new $scramjetUtils.CatchEscapedLinksPlugin((u) => new URL("/?goto=" + encodeURIComponent(u.href), location.origin))] }); $("#pf").addEventListener("load", () => isolate(0)); }
  stopZone(); document.body.classList.remove("gm"); gameMode = !!game; document.body.classList.add("play"); pfr.go(url);
  isolate(0);
}
/* gn-math games: fetch the game's html and write it into its own frame, same as gn-math does */
let zTok = 0;
function stopZone() { zTok++; const f = $("#gf"); if (f && f.getAttribute("src") !== "about:blank") f.src = "about:blank"; const m = $("#gmsg"); if (m) m.hidden = true; }
async function playZone(z) {
  const file = gameFile(z);
  if (!file) { if (/^https?:\/\//i.test(z.url)) go(z.url); return; }
  const k = ++zTok, f = $("#gf"), m = $("#gmsg");
  document.body.classList.add("play", "gm"); gameMode = false; f.src = "about:blank";
  m.hidden = false; m.textContent = "loading " + z.name.toLowerCase() + "...";
  let html = "";
  for (const u of ["/gn/html/" + file, "https://cdn.jsdelivr.net/gh/freebuisness/html@main/" + file, "https://cdn.jsdelivr.net/gh/gn-math/html@main/" + file]) {
    try { const r = await fetch(u); if (r.ok) { html = await r.text(); if (html) break; } } catch (e) {}
  }
  if (k !== zTok) return;
  if (!html) { m.textContent = "couldn't load " + z.name.toLowerCase() + ". close and try again."; return; }
  m.hidden = true;
  const d = f.contentDocument; d.open(); d.write(html); d.close(); try { f.contentWindow.focus(); } catch (e) {}
}
$("#pclose").innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
$("#pclose").onclick = () => { gameMode = false; stopZone(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); document.body.classList.remove("play", "gm"); if (document.body.dataset.view === "music") setView("home"); };
const QUICK = [
  ["youtube", "https://www.youtube.com/", '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>'],
  ["github", "https://github.com/", '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>'],
  ["discord", "https://discord.com/app", '<path d="M8.5 17.5 7.6 19c-1.7-.4-3.300-1.200-4.900-2.400-.3-3 .5-6 2.300-9 1.600-.8 3.200-1.200 4.800-1.400l.5 1.100a15 15 0 0 1 3.400 0l.5-1.100c1.600.2 3.200.6 4.800 1.400 1.800 3 2.600 6 2.300 9-1.600 1.200-3.200 2-4.900 2.400l-.9-1.500"/><path d="M7.500 16c3 1.400 6 1.400 9 0"/><circle cx="9" cy="12.500" r="1.100"/><circle cx="15" cy="12.500" r="1.100"/>'],
  ["twitter", "https://x.com/", '<path d="M4 4l16 16M20 4 4 20" stroke-width="2.400"/>'],
  ["reddit", "https://www.reddit.com/", '<ellipse cx="12" cy="14" rx="8" ry="5.500"/><circle cx="4.500" cy="11.500" r="1.800"/><circle cx="19.500" cy="11.500" r="1.800"/><circle cx="9" cy="13.500" r=".9"/><circle cx="15" cy="13.500" r=".9"/><path d="M9.500 16.500c1.500 1 3.500 1 5 0M12 8.500 13.200 3.500l4 1M17.200 4.500m-1 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0"/>'],
  ["instagram", "https://www.instagram.com/", '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.370A4 4 0 1 1 12.630 8 4 4 0 0 1 16 11.370z"/><path d="M17.500 6.500h.01"/>'],
];
QUICK.forEach(([n, u, p]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = '<svg viewBox="0 0 24 24">' + p + "</svg><span></span>"; b.lastChild.textContent = n; b.onclick = () => go(u); $("#quick").appendChild(b); });
$("#emptySearch").onsubmit = (e) => { e.preventDefault(); const q = $("#eq").value.trim(); if (q) go(toUrl(q)); };

/* Evade AI */
const AIS = [["Claude", "https://claude.ai/"], ["ChatGPT", "https://chatgpt.com/"], ["Gemini", "https://gemini.google.com/"], ["Microsoft Copilot", "https://copilot.microsoft.com/"], ["Perplexity", "https://www.perplexity.ai/"], ["DeepSeek", "https://chat.deepseek.com/"], ["Grok", "https://grok.com/"]];
function openAi(u) { setView("browser"); if (ctl && cur && cur.url) newTab(); go(u); }
function aiIcon(n, u, cls) { const i = new Image(); i.alt = n; i.loading = "lazy"; i.className = cls || ""; i.src = favSrc(u, 64); i.onerror = () => { const t = document.createElement("span"); t.className = "ph " + (cls || ""); t.textContent = n[0]; i.replaceWith(t); }; return i; }
(function aiPicker() {
  const btn = $("#aiPick"), menu = $("#aiMenu"); const close = () => { menu.hidden = true; btn.classList.remove("open"); };
  const sec = (t) => { const p = document.createElement("p"); p.className = "mh"; p.textContent = t; menu.appendChild(p); };
  sec("built in"); const me = document.createElement("button"); me.type = "button"; me.className = "on"; me.innerHTML = '<span class="aimark sm"><svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg></span><span><b>evade ai</b><small>runs right here &middot; vision, code &amp; math</small></span>'; me.onclick = close; menu.appendChild(me);
  sec("opens in a browser tab");
  AIS.forEach(([n, u]) => { const b = document.createElement("button"); b.type = "button";
    const w = document.createElement("span"); w.innerHTML = "<b></b><small></small>"; w.firstChild.textContent = n.toLowerCase(); w.lastChild.textContent = new URL(u).hostname.replace("www.", "");
    b.append(aiIcon(n, u), w); b.onclick = () => { close(); openAi(u); }; menu.appendChild(b); });
  btn.onclick = (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; btn.classList.toggle("open", !menu.hidden); };
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) close(); }); document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  /* quick row: small icons next to the picker, evade ai first then every other provider */
  const q = $("#aiQuick"); const meBtn = document.createElement("button"); meBtn.type = "button"; meBtn.className = "on"; meBtn.title = "evade ai"; meBtn.innerHTML = '<span class="aimark sm"><svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg></span>'; q.appendChild(meBtn);
  AIS.forEach(([n, u]) => { const b = document.createElement("button"); b.type = "button"; b.title = n; b.appendChild(aiIcon(n, u, "qi")); b.onclick = () => openAi(u); q.appendChild(b); });
})();
/* aside collapse, same idea as the main sidebar toggle */
(function asideTog() {
  const b = $("#aiAsideTog"); if (st("aiHid") === "1") document.body.classList.add("aiHid");
  const sync = () => { b.textContent = document.body.classList.contains("aiHid") ? "\u203A" : "\u2039"; };
  b.onclick = () => { document.body.classList.toggle("aiHid"); st("aiHid", document.body.classList.contains("aiHid") ? "1" : "0"); sync(); }; sync();
})();
/* tiny safe markdown: code blocks, lists, **bold**, `code` (everything is built as text nodes) */
function mdInline(t) { const f = document.createDocumentFragment(); t.split(/(`[^`]+`|\*\*[^*]+\*\*)/).forEach((p) => { if (!p) return; if (p[0] === "`" && p.length > 2) { const c = document.createElement("code"); c.textContent = p.slice(1, -1); f.appendChild(c); } else if (p.slice(0, 2) === "**" && p.length > 4) { const b = document.createElement("b"); b.textContent = p.slice(2, -2); f.appendChild(b); } else f.appendChild(document.createTextNode(p)); }); return f; }
function mdRender(text) {
  const f = document.createDocumentFragment();
  text.split("```").forEach((seg, i) => {
    if (i % 2) { const pre = document.createElement("pre"), c = document.createElement("code"); c.textContent = seg.replace(/^[^\n]*\n/, "").replace(/\n$/, ""); pre.appendChild(c); f.appendChild(pre); return; }
    let list = null, lt = "";
    seg.split("\n").forEach((line) => {
      const m = line.match(/^\s*([-*]|\d+\.)\s+(.*)$/);
      if (m) { const t = /\d/.test(m[1]) ? "ol" : "ul"; if (!list || lt !== t) { list = document.createElement(t); lt = t; f.appendChild(list); } const li = document.createElement("li"); li.appendChild(mdInline(m[2])); list.appendChild(li); return; }
      list = null; lt = ""; if (!line.trim()) return; const p = document.createElement("p"); p.appendChild(mdInline(line)); f.appendChild(p);
    });
  });
  return f;
}
let chats = [], ci = -1, aiBusy = false; try { chats = JSON.parse(st("chats") || "[]"); } catch (e) {}
const msgs = () => (ci >= 0 && chats[ci] ? chats[ci].msgs : []);
function addMsg(l, role, content, typing, image) {
  const d = document.createElement("div"); d.className = "msg " + role + (typing ? " typing" : "");
  if (role === "assistant") { const av = document.createElement("span"); av.className = "av"; av.textContent = "e"; d.appendChild(av); }
  const bub = document.createElement("div"); bub.className = "bub";
  if (image) { const im = document.createElement("img"); im.src = image; im.className = "msgimg"; im.alt = ""; bub.appendChild(im); }
  if (typing) bub.innerHTML += "<i></i><i></i><i></i>"; else if (content) { if (role === "assistant") bub.appendChild(mdRender(content)); else { const p = document.createElement("p"); p.textContent = content; p.style.margin = image ? "8px 0 0" : "0"; bub.appendChild(p); } }
  d.appendChild(bub); l.appendChild(d); return d;
}
function render() {
  const l = $("#log"); [...l.querySelectorAll(".msg")].forEach((m) => m.remove());
  msgs().forEach((m) => addMsg(l, m.role, m.content, false, m.image));
  $("#aiEmpty").hidden = msgs().length > 0; $("#chatTitle").textContent = ci >= 0 && chats[ci] ? chats[ci].title : "New chat"; l.scrollTop = l.scrollHeight;
  const r = $("#recent"); r.innerHTML = chats.length ? "" : '<p class="hint">Your conversations will show up here.</p>';
  chats.forEach((c, i) => {
    const row = document.createElement("div"); row.className = "rcrow";
    const b = document.createElement("button"); b.className = "rc" + (i === ci ? " on" : ""); b.textContent = c.title; b.onclick = () => { ci = i; $("#aiNote").hidden = true; render(); };
    const x = document.createElement("button"); x.className = "rx"; x.innerHTML = "&times;"; x.title = "Delete chat"; x.onclick = () => { chats.splice(i, 1); if (ci === i) ci = -1; else if (ci > i) ci--; $("#aiNote").hidden = true; render(); };
    row.append(b, x); r.appendChild(row);
  });
  /* images are not saved to localStorage (they'd blow the quota fast); the text history still persists */
  st("chats", JSON.stringify(chats.slice(0, 20).map((c) => ({ title: c.title, msgs: c.msgs.map((m) => ({ role: m.role, content: m.content })) }))));
}
const aiIn = $("#aiIn"), grow = () => { aiIn.style.height = "auto"; aiIn.style.height = Math.min(aiIn.scrollHeight, 160) + "px"; };
aiIn.addEventListener("input", grow);
$("#newChat").onclick = () => { ci = -1; $("#aiNote").hidden = true; clearAttach(); render(); aiIn.focus(); };
$$(".ex").forEach((b) => b.onclick = () => { aiIn.value = b.dataset.p || b.textContent + ": "; grow(); aiIn.focus(); });
/* top icon row: rename, pop out the chat list, delete */
$("#aiRename").onclick = () => {
  if (ci < 0 || !chats[ci]) return; const cur2 = chats[ci].title;
  const name = prompt("Rename this chat", cur2); if (name === null) return; const t = name.trim().slice(0, 60); if (!t) return;
  chats[ci].title = t; render();
};
$("#aiPop").onclick = () => { document.body.classList.remove("aiHid"); st("aiHid", "0"); $("#aiAsideTog").textContent = "\u2039"; $("#aiAside").classList.add("flash"); setTimeout(() => $("#aiAside").classList.remove("flash"), 500); };
$("#aiDelete").onclick = () => {
  if (ci < 0 || !chats[ci]) return; if (!confirm("Delete \u201c" + chats[ci].title + "\u201d? This can't be undone.")) return;
  chats.splice(ci, 1); ci = -1; $("#aiNote").hidden = true; render();
};
/* attachments: an image, or a snapshot of the page open in the browser tab */
let pendingImg = null, pendingCtx = null;
function clearAttach() { pendingImg = null; pendingCtx = null; $("#aiAttach").innerHTML = ""; }
function drawAttach() {
  const box = $("#aiAttach"); box.innerHTML = "";
  if (pendingImg) { const c = document.createElement("div"); c.className = "chip"; c.innerHTML = '<img src="' + pendingImg.url + '" alt="">' + "<span>image attached</span>"; const x = document.createElement("button"); x.type = "button"; x.innerHTML = "&times;"; x.onclick = () => { pendingImg = null; drawAttach(); }; c.appendChild(x); box.appendChild(c); }
  if (pendingCtx) { const c = document.createElement("div"); c.className = "chip"; c.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 5h18v12H3zM8 21h8M12 17v4"/></svg><span>' + pendingCtx.title.slice(0, 40) + "</span>"; const x = document.createElement("button"); x.type = "button"; x.innerHTML = "&times;"; x.onclick = () => { pendingCtx = null; drawAttach(); }; c.appendChild(x); box.appendChild(c); }
}
function tabText(limit) {
  if (document.body.dataset.view !== "browser" || !cur || !cur.url) return null;
  try { const d = cur.f.contentDocument; if (!d || !d.body) return null; let t = (d.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, limit || 6000); if (!t) return null; return { title: d.title || cur.title, url: cur.url, text: t }; } catch (e) { return null; }
}
$("#aiSeeTab").onclick = () => {
  const t = tabText(); if (!t) { $("#aiNote").innerHTML = "<b>Nothing to show yet</b><br>Open a page in the Browser tab first, then try again."; $("#aiNote").hidden = false; setTimeout(() => $("#aiNote").hidden = true, 3500); return; }
  pendingCtx = t; drawAttach(); setView("ai"); aiIn.focus();
};
$("#aiImgBtn").onclick = () => $("#aiImgFile").click();
$("#aiImgFile").onchange = (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  const img = new Image(); const reader = new FileReader();
  reader.onload = () => { img.onload = () => { const max = 900, s = Math.min(1, max / Math.max(img.width, img.height)); const w = Math.max(1, Math.round(img.width * s)), h = Math.max(1, Math.round(img.height * s)); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(img, 0, 0, w, h); pendingImg = { url: c.toDataURL("image/jpeg", 0.72), mime: "image/jpeg" }; drawAttach(); }; img.src = reader.result; };
  reader.readAsDataURL(f);
};
/* AI offline badge: checked once per visit to the AI tab, cheap (no real AI request) */
let aiOnline = null;
async function checkAiStatus(force) {
  if (aiOnline !== null && !force) return aiOnline;
  const badge = $("#aiStatus");
  try { const r = await fetch("/api/ai/status"); const d = await r.json(); aiOnline = !!d.ok; } catch (e) { aiOnline = false; }
  badge.hidden = aiOnline; badge.classList.toggle("on", aiOnline);
  return aiOnline;
}
$("#aiForm").onsubmit = async (e) => {
  e.preventDefault(); const q = aiIn.value.trim(); if ((!q && !pendingImg) || aiBusy) return;
  if ((await checkAiStatus()) === false) { $("#aiNote").innerHTML = "<b>Evade AI is offline</b><br>The site owner needs to add an ANTHROPIC_API_KEY secret in Fly before this works."; $("#aiNote").hidden = false; return; }
  aiIn.value = ""; grow(); $("#aiNote").hidden = true;
  const img = pendingImg, ctx = pendingCtx; clearAttach();
  if (ci < 0) { chats.unshift({ title: (q || "image").slice(0, 32), msgs: [] }); ci = 0; }
  const c = chats[ci]; const shown = q || (img ? "what can you tell me about this?" : "");
  c.msgs.push({ role: "user", content: shown, image: img ? img.url : null }); render(); aiBusy = true; $("#aiForm").classList.add("busy");
  const l = $("#log"), t = addMsg(l, "assistant", "", true); l.scrollTop = l.scrollHeight;
  try {
    const apiMsgs = c.msgs.map((m, i) => {
      if (m.role !== "user") return { role: m.role, content: m.content };
      const blocks = [];
      if (i === c.msgs.length - 1 && ctx) blocks.push({ type: "text", text: "[The student has this page open in their browser \u2014 \u201c" + ctx.title + "\u201d (" + ctx.url + "). Page text:]\n" + ctx.text });
      if (i === c.msgs.length - 1 && img) blocks.push({ type: "image", source: { type: "base64", media_type: img.mime, data: img.url.split(",")[1] } });
      blocks.push({ type: "text", text: m.content || " " });
      return { role: "user", content: blocks };
    });
    const r = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: apiMsgs }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.reply) { $("#aiNote").innerHTML = r.status === 503 ? "<b>Evade AI isn't set up yet</b><br>The site owner needs to add an ANTHROPIC_API_KEY secret in Fly." : "<b>Evade AI is unavailable</b><br>Please try again shortly."; throw 0; }
    c.msgs.push({ role: "assistant", content: d.reply });
  } catch (x) { $("#aiNote").hidden = false; }
  aiBusy = false; $("#aiForm").classList.remove("busy"); t.remove(); render();
};
aiIn.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#aiForm").requestSubmit(); } };
render();

/* calculator: a small standalone tool, works whether or not Evade AI is set up */
(function calc() {
  const modal = $("#calcModal"), exprEl = $("#calcExpr"), valEl = $("#calcVal");
  let a = null, op = null, cur2 = "0", fresh2 = true;
  const fmt = (n) => { if (!isFinite(n)) return "error"; const s = Math.round(n * 1e10) / 1e10; return String(s); };
  const draw = () => { valEl.textContent = cur2; exprEl.textContent = a === null ? "" : fmt(a) + " " + ({ "+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7" }[op] || ""); };
  const apply = () => { const b = parseFloat(cur2); if (a === null || op === null) return b; if (op === "+") return a + b; if (op === "-") return a - b; if (op === "*") return a * b; if (op === "/") return b === 0 ? NaN : a / b; return b; };
  $("#aiCalcBtn").onclick = () => { modal.hidden = false; };
  $("#calcClose").onclick = () => { modal.hidden = true; };
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
  $$(".cgrid button").forEach((b) => b.onclick = () => {
    const k = b.dataset.c;
    if (k === "clear") { a = null; op = null; cur2 = "0"; fresh2 = true; }
    else if (k === "back") { cur2 = cur2.length > 1 ? cur2.slice(0, -1) : "0"; }
    else if (k === "%") { cur2 = fmt(parseFloat(cur2) / 100); }
    else if (k === "=") { cur2 = fmt(apply()); a = null; op = null; fresh2 = true; }
    else if (["+", "-", "*", "/"].includes(k)) { if (a !== null && op && !fresh2) cur2 = fmt(apply()); a = parseFloat(cur2); op = k; fresh2 = true; }
    else if (k === ".") { if (fresh2) { cur2 = "0."; fresh2 = false; } else if (!cur2.includes(".")) cur2 += "."; }
    else { if (fresh2 || cur2 === "0") { cur2 = k; fresh2 = false; } else cur2 += k; }
    draw();
  });
  draw();
})();

/* settings */
$$("#snav button").forEach((b) => b.onclick = () => { $$("#snav button").forEach((x) => x.classList.toggle("on", x === b)); $$(".ss").forEach((p) => p.hidden = p.id !== "s-" + b.dataset.s); });
const showCloak = (k) => { const c = CLOAKS[k]; $("#cloakIcon").src = c ? c[1] : "/favicon.png"; $("#cloakName").textContent = c ? c[0] : "Evade"; };
function applyCloak(k) { const c = CLOAKS[k]; document.title = c ? c[0] : "Evade"; $("link[rel=icon]").href = c ? c[1] : "/favicon.png"; showCloak(k); }
$("#cloak").value = st("cloak") || ""; applyCloak($("#cloak").value);
$("#cloak").onchange = (e) => showCloak(e.target.value);
$("#cloakSave").onclick = () => { st("cloak", $("#cloak").value); applyCloak($("#cloak").value); };
$("#cloakReset").onclick = () => { $("#cloak").value = ""; st("cloak", ""); applyCloak(""); };
const panicUrl = () => st("purl") || "https://classroom.google.com/";
const cloakPage = () => "<!doctype html><title>" + document.title + '</title><body style="margin:0"><iframe src="' + location.origin + '" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>';
$("#blank").onclick = () => {
  let w;
  if ($("#blobT").checked) w = open(URL.createObjectURL(new Blob([cloakPage()], { type: "text/html" })));
  else { w = open("about:blank"); if (w) { w.document.write(cloakPage()); w.document.close(); } }
  if (!w) return alert("Allow pop-ups for this site, then try again.");
  location.replace(panicUrl());
};
$("#fileCloak").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([cloakPage()], { type: "text/html" })); a.download = "Evade.html"; a.click(); };
function engLogo(k) {
  const i = new Image(); i.alt = ENGSITE[k][0]; i.src = "https://www.google.com/s2/favicons?domain=" + ENGSITE[k][1] + "&sz=64";
  i.onerror = () => { const x = document.createElement("span"); x.className = "ph"; x.textContent = ENGSITE[k][0][0]; x.style.background = ENGCOLOR[k]; x.style.color = "#fff"; i.replaceWith(x); }; return i;
}
function setEngine(k) { if (!ENGINES[k]) k = "ddg"; st("engine", k); $("#engBtn").textContent = ""; $("#engBtn").appendChild(engLogo(k)); $("#engBtn").title = ENGSITE[k][0]; $("#engine").value = k; $$("#engMenu button").forEach((b) => b.classList.toggle("on", b.dataset.k === k)); }
Object.keys(ENGINES).forEach((k) => { const b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.appendChild(engLogo(k)); const t = document.createElement("span"); t.textContent = ENGSITE[k][0]; b.appendChild(t); b.onclick = () => { setEngine(k); $("#engMenu").hidden = true; }; $("#engMenu").appendChild(b); });
$("#engBtn").onclick = (e) => { e.stopPropagation(); $("#engMenu").hidden = !$("#engMenu").hidden; };
document.addEventListener("click", () => { $("#engMenu").hidden = true; });
setEngine(st("engine") || "ddg"); $("#engine").onchange = (e) => setEngine(e.target.value);
$("#creditsBtn").onclick = () => { $("#credits").hidden = false; };
$("#cclose").onclick = () => { $("#credits").hidden = true; };
$("#credits").onclick = (e) => { if (e.target.id === "credits") e.target.hidden = true; };
$("#updatesBtn").onclick = () => { $("#updates").hidden = false; };
$("#uclose").onclick = () => { $("#updates").hidden = true; };
$("#updates").onclick = (e) => { if (e.target.id === "updates") e.target.hidden = true; };

/* music: a row of logos slides out on hover or on click, instead of opening Spotify right away */
(function musicFlyout() {
  const fly = $("#musicFly"), btn = $("#musicBtn"); if (!fly || !btn) return;
  const close = () => { fly.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
  btn.onclick = (e) => { e.stopPropagation(); const open = !fly.classList.contains("open"); fly.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
  document.addEventListener("click", (e) => { if (!fly.contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  $$("#musicMenu button").forEach((b) => b.addEventListener("click", close));
})();
$("#purl").value = st("purl") || ""; $("#purl").onchange = (e) => st("purl", e.target.value.trim());
$("#pgo").onclick = () => { location.href = panicUrl(); };
$("#pkShow").textContent = st("pk") || "not set"; let capturing = false;
$("#pkCap").onclick = () => { capturing = true; $("#pkShow").textContent = "press keys..."; };
$("#pkClr").onclick = () => { st("pk", ""); $("#pkShow").textContent = "not set"; };
addEventListener("keydown", (e) => {
  if (["Control", "Shift", "Alt", "Meta"].includes(e.key)) return;
  const combo = [e.ctrlKey && "ctrl", e.altKey && "alt", e.shiftKey && "shift", e.metaKey && "meta", e.key.toLowerCase()].filter(Boolean).join("+");
  if (capturing) { e.preventDefault(); capturing = false; st("pk", combo); $("#pkShow").textContent = combo; return; }
  if (st("pk") && combo === st("pk")) { e.preventDefault(); location.href = panicUrl(); }
});
$("#guard").checked = st("guard") === "1";
$("#guard").onchange = (e) => st("guard", e.target.checked ? "1" : "0");
addEventListener("beforeunload", (e) => { if (st("guard") === "1") { e.preventDefault(); e.returnValue = ""; } });

/* theme: save or reset a background image link */
[["h", "#bgh", "#bghSave", "#bghReset", "#bghMsg"], ["t", "#bgt", "#bgtSave", "#bgtReset", "#bgtMsg"]].forEach(([k, inp, sv, rs, msg]) => {
  $(inp).value = st(BG[k].key) || ""; const say = (t) => { $(msg).textContent = t; };
  $(sv).onclick = () => {
    const u = $(inp).value.trim(); if (!/^(https?:\/\/|\/)/i.test(u)) return say("paste a full image link that starts with https://");
    say("checking the image..."); const im = new Image();
    im.onload = () => { st(BG[k].key, u); applyBg(k, u); say("saved"); };
    im.onerror = () => say("that link would not load as an image. try another one."); im.src = u;
  };
  $(rs).onclick = () => { $(inp).value = ""; st(BG[k].key, ""); document.documentElement.style.removeProperty(BG[k].v); applyBg(k, ""); say("back to the default"); };
});

/* captcha gate: 8 letters, warped and noisy */
const CAPCH = "ABCDEFGHJKMNPQRSTUVWXYZ", CAPN = 8; let capCode = "", capFails = 0, capLock = 0;
function newCap() {
  const r = new Uint32Array(CAPN); crypto.getRandomValues(r); capCode = [...r].map((v) => CAPCH[v % CAPCH.length]).join("");
  const c = $("#cap"), x = c.getContext("2d"), W = c.width, H = c.height, rnd = (a, b) => a + Math.random() * (b - a);
  const off = document.createElement("canvas"); off.width = W; off.height = H; const o = off.getContext("2d"), cell = (W - 70) / CAPN;
  [...capCode].forEach((ch, i) => {
    o.save(); o.translate(35 + cell * (i + 0.5) + rnd(-7, 7), H / 2 + rnd(-16, 16)); o.rotate(rnd(-0.42, 0.42)); o.transform(1, 0, rnd(-0.28, 0.28), 1, 0, 0);
    const fs = Math.round(rnd(68, 90)); o.font = (Math.random() < 0.5 ? 700 : 800) + " " + fs + 'px Lexend, "Segoe UI", sans-serif'; o.textAlign = "center"; o.textBaseline = "middle";
    const g = o.createLinearGradient(0, -fs / 2, 0, fs / 2); g.addColorStop(0, "#fdfdfe"); g.addColorStop(1, "#aeb2c0");
    o.shadowColor = "rgba(255,255,255,.4)"; o.shadowBlur = 18; o.lineWidth = 5; o.strokeStyle = "rgba(0,0,0,.8)"; o.strokeText(ch, 0, 0); o.shadowBlur = 0; o.fillStyle = g; o.fillText(ch, 0, 0); o.restore();
  });
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
  const rg = x.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); rg.addColorStop(0, "rgba(255,255,255,.08)"); rg.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = rg; x.fillRect(0, 0, W, H);
  /* faint vertical scanlines, baked once per refresh so there is no running animation loop */
  x.globalAlpha = 1; for (let sy = 0; sy < H; sy += 3) { x.fillStyle = "rgba(255,255,255,.025)"; x.fillRect(0, sy, W, 1); }
  /* faint decoy letters behind the real ones */
  for (let i = 0; i < 9; i++) { x.save(); x.translate(rnd(20, W - 20), rnd(20, H - 20)); x.rotate(rnd(-0.8, 0.8)); x.font = "800 " + Math.round(rnd(80, 130)) + 'px Lexend, "Segoe UI", sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "rgba(255,255,255," + rnd(0.04, 0.09) + ")"; x.fillText(CAPCH[Math.floor(Math.random() * CAPCH.length)], 0, 0); x.restore(); }
  for (let i = 0; i < 320; i++) { x.fillStyle = "rgba(255,255,255," + rnd(0.04, 0.3) + ")"; const s2 = rnd(1, 2.6); x.fillRect(rnd(0, W), rnd(0, H), s2, s2); }
  const amp = rnd(5, 9), ph = rnd(0, 6.28), len = rnd(50, 85), amp2 = rnd(2, 4), len2 = rnd(18, 30);
  for (let px = 0; px < W; px += 2) x.drawImage(off, px, 0, 2, H, px, Math.sin(px / len + ph) * amp + Math.sin(px / len2) * amp2, 2, H);
  for (let i = 0; i < 6; i++) { x.strokeStyle = "rgba(255,255,255," + rnd(0.2, 0.45) + ")"; x.lineWidth = rnd(1, 2.4); x.beginPath(); x.moveTo(rnd(0, 40), rnd(10, H - 10)); x.bezierCurveTo(rnd(W * 0.2, W * 0.5), rnd(0, H), rnd(W * 0.5, W * 0.8), rnd(0, H), rnd(W - 40, W), rnd(10, H - 10)); x.stroke(); }
  for (let i = 0; i < 3; i++) { x.strokeStyle = "rgba(0,0,0,.55)"; x.lineWidth = rnd(1.5, 2.5); x.beginPath(); x.moveTo(rnd(0, W), 0); x.lineTo(rnd(0, W), H); x.stroke(); }
  for (let i = 0; i < 160; i++) { x.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.35)"; const s2 = rnd(1, 2.4); x.fillRect(rnd(0, W), rnd(0, H), s2, s2); }
}
function showWelcome() {
  const w = $("#welcome"), fill = $("#wfill"), msg = $("#wmsg"); if (!w) { document.documentElement.classList.remove("gated"); return; }
  w.hidden = false; void w.offsetWidth; w.classList.add("in");
  const steps = [[18, "getting things ready..."], [52, "loading evade..."], [86, "almost there..."], [100, "welcome!"]];
  steps.forEach(([p, t], i) => setTimeout(() => { fill.style.width = p + "%"; msg.textContent = t; }, 260 + i * 430));
  setTimeout(() => { document.documentElement.classList.remove("gated"); w.classList.remove("in"); w.classList.add("out"); setTimeout(() => w.remove(), 420); }, 260 + steps.length * 430 + 160);
}
const gin = $("#gin"), slots = [...$$("#slots i")];
const paintSlots = () => { const v = gin.value; slots.forEach((s2, k) => { s2.textContent = v[k] || ""; s2.classList.toggle("f", !!v[k]); s2.classList.toggle("on", document.activeElement === gin && k === Math.min(v.length, CAPN - 1)); }); };
gin.addEventListener("input", () => { gin.value = gin.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, CAPN); paintSlots(); });
gin.addEventListener("focus", paintSlots); gin.addEventListener("blur", paintSlots);
const fresh = () => { gin.value = ""; paintSlots(); newCap(); };
(document.fonts && document.fonts.load ? document.fonts.load("800 60px Lexend") : Promise.resolve()).catch(() => {}).then(() => { newCap(); paintSlots(); });
$("#gnew").onclick = () => { $("#gerr").textContent = ""; fresh(); gin.focus(); };
$("#gform").onsubmit = (e) => {
  e.preventDefault(); const card = $(".gcard"); if (Date.now() < capLock) return;
  if (gin.value === capCode) { try { localStorage.setItem("evade.pass", String(Date.now())); } catch (x) {} card.classList.add("ok"); setTimeout(showWelcome, 280); return; }
  $("#gerr").textContent = gin.value.length < CAPN ? "type all " + CAPN + " letters" : "that did not match, try again"; card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake"); if (gin.value.length === CAPN) { capFails++; fresh(); }
  if (capFails >= 5) { capFails = 0; capLock = Date.now() + 10000; const btn = $(".gbtn"); let t = 0; const tick = () => { const left = Math.ceil((capLock - Date.now()) / 1000); if (left <= 0) { clearInterval(t); btn.disabled = false; btn.textContent = "verify"; $("#gerr").textContent = ""; } else { btn.disabled = true; btn.textContent = "wait " + left + "s"; $("#gerr").textContent = "too many tries, wait a few seconds"; } }; t = setInterval(tick, 250); tick(); }
};
if (document.documentElement.classList.contains("gated")) setTimeout(() => gin.focus(), 350);

/* start the proxy */
prog(75, "starting...");
try {
  ctl = await initBootstrap(); newTab(); hideCard();
  const g = new URLSearchParams(location.search).get("goto"); if (g) go(g); else if (pending) go(pending);
} catch (err) { console.error(err); hideCard(); $("#emptyMsg").textContent = "Could not start the proxy: " + (err && err.message ? err.message : err); }
fin();
const h = location.hash.replace("#", ""); if (["games", "apps", "browser", "ai", "settings"].includes(h)) setView(h);
