import http from "node:http";
import { Readable } from "node:stream";
import express from "express";
import { bootstrap } from "@mercuryworkshop/proxy-bootstrap";

const { routeRequest, routeUpgrade } = await bootstrap();
const app = express();

app.use((req, res, next) => {
	if (routeRequest(req, res)) return;
	next();
});

// Evade AI: needs ANTHROPIC_API_KEY set as a secret on Fly. Without it the page shows "unavailable".
// image blocks (from the attach-an-image and see-the-tab buttons) are a bit heavier than plain text, so this endpoint takes a larger body than before.
const MAX_IMG_B64 = 1_800_000; // keeps a single request well under Anthropic's per-image limit
function sanitizeBlock(b) {
	if (!b || typeof b !== "object") return null;
	if (b.type === "text" && typeof b.text === "string") return { type: "text", text: b.text.slice(0, 8000) };
	if (b.type === "image" && b.source && b.source.type === "base64" && typeof b.source.data === "string" && /^image\/(png|jpe?g|webp|gif)$/.test(b.source.media_type || "")) {
		if (b.source.data.length > MAX_IMG_B64) return null;
		return { type: "image", source: { type: "base64", media_type: b.source.media_type, data: b.source.data } };
	}
	return null;
}
// cheap check the AI tab uses to show an "AI offline" badge without spending a real request
app.get("/api/ai/status", (req, res) => res.json({ ok: !!process.env.ANTHROPIC_API_KEY }));

app.post("/api/ai", express.json({ limit: "6mb" }), async (req, res) => {
	const key = process.env.ANTHROPIC_API_KEY;
	if (!key) return res.status(503).json({ error: "no key" });
	const messages = (Array.isArray(req.body?.messages) ? req.body.messages : [])
		.slice(-20)
		.map((m) => {
			if (!m || (m.role !== "user" && m.role !== "assistant")) return null;
			if (typeof m.content === "string") return { role: m.role, content: m.content.slice(0, 4000) };
			if (Array.isArray(m.content)) { const blocks = m.content.map(sanitizeBlock).filter(Boolean); return blocks.length ? { role: m.role, content: blocks } : null; }
			return null;
		})
		.filter(Boolean);
	while (messages.length && messages[0].role !== "user") messages.shift();
	if (!messages.length) return res.status(400).json({ error: "bad request" });
	try {
		const r = await fetch("https://api.anthropic.com/v1/messages", {
			method: "POST",
			headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
			body: JSON.stringify({
				model: process.env.AI_MODEL || "claude-sonnet-5-5",
				max_tokens: 1024,
				system: "You are Evade AI, a friendly, concise assistant for students. Help with homework explanations, writing and learning. You can be shown an image or the text of the page a student has open; use it to answer their question.",
				messages,
			}),
		});
		const d = await r.json();
		if (!r.ok) { console.error("AI upstream error", r.status, JSON.stringify(d).slice(0, 300)); return res.status(502).json({ error: "upstream" }); }
		res.json({ reply: (d.content || []).map((c) => c.text || "").join("") });
	} catch (e) {
		res.status(502).json({ error: "failed" });
	}
});


// gn-math games: the server relays the catalog, game files and covers so they still load when a school blocks the CDN.
const GN = {
	zones: [
		"https://cdn.jsdelivr.net/gh/freebuisness/assets@main/zones.json",
		"https://cdn.jsdelivr.net/gh/gn-math/assets@main/zones.json",
		"https://raw.githubusercontent.com/gn-math/assets/main/zones.json",
	],
	html: ["https://cdn.jsdelivr.net/gh/freebuisness/html@main/", "https://cdn.jsdelivr.net/gh/gn-math/html@main/"],
	covers: ["https://cdn.jsdelivr.net/gh/freebuisness/covers@main/", "https://cdn.jsdelivr.net/gh/gn-math/covers@main/"],
};
async function firstOk(urls, ms = 20000) {
	for (const u of urls) {
		try {
			const r = await fetch(u, { signal: AbortSignal.timeout(ms), redirect: "follow" });
			if (r.ok) return r;
		} catch (e) {}
	}
	return null;
}
let zonesCache = { t: 0, body: "" };
app.get("/gn/zones.json", async (req, res) => {
	if (zonesCache.body && Date.now() - zonesCache.t < 30 * 60 * 1000) return res.type("json").set("Cache-Control", "public, max-age=600").send(zonesCache.body);
	for (const u of GN.zones) {
		try {
			const r = await fetch(u, { signal: AbortSignal.timeout(20000) });
			if (!r.ok) continue;
			const text = await r.text();
			if (!Array.isArray(JSON.parse(text))) continue;
			zonesCache = { t: Date.now(), body: text };
			return res.type("json").set("Cache-Control", "public, max-age=600").send(text);
		} catch (e) {}
	}
	if (zonesCache.body) return res.type("json").send(zonesCache.body);
	res.status(502).json({ error: "catalog unavailable" });
});
app.get("/gn/html/*", async (req, res) => {
	const f = req.params[0] || "";
	if (!/^[\w.\-\/]{1,160}\.html$/.test(f) || f.includes("..")) return res.status(400).end();
	const r = await firstOk(GN.html.map((b) => b + f), 30000);
	if (!r) return res.status(502).end();
	res.set({ "content-type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=86400" });
	Readable.fromWeb(r.body).pipe(res);
});
app.get("/gn/cover/:f", async (req, res) => {
	const f = req.params.f;
	if (!/^[\w.\-]{1,80}\.(png|jpe?g|gif|webp)$/i.test(f)) return res.status(400).end();
	const r = await firstOk(GN.covers.map((b) => b + f), 15000);
	if (!r) return res.status(404).end();
	res.set({ "content-type": r.headers.get("content-type") || "image/png", "Cache-Control": "public, max-age=604800" });
	Readable.fromWeb(r.body).pipe(res);
});

app.use(express.static("public"));
const server = http.createServer(app);
server.on("upgrade", routeUpgrade);
const PORT = process.env.PORT || 8080;
server.listen(PORT, "0.0.0.0", () => console.log("Evade running on " + PORT));
