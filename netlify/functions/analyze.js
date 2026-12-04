// Netlify Function: analyze meal photos with OpenRouter vision models.
// Required environment variable: OPENROUTER_API_KEY
// Optional: OPENROUTER_MODEL, FIREBASE_API_KEY, ALLOWED_ORIGIN
const MODEL = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";
const PROMPT = 'حلّل صورة الوجبة. حدّد كل صنف طعام ظاهر وقدّر وزنه بالغرام وسعراته ومغذياته. أجب بـ JSON فقط بدون Markdown أو نص إضافي بهذا الشكل: {"items":[{"name":"اسم الصنف بالعربية","grams":0,"kcal":0,"protein":0,"carbs":0,"fat":0}],"note":"ملاحظة قصيرة عن دقة التقدير"}. إن لم تكن الصورة طعامًا فأعد items فارغة. لا تخمّن تفاصيل غير ظاهرة، واجعل التقديرات تقريبية.';
const hits = new Map();
const limited = (k) => { const n = Date.now(), a = (hits.get(k) || []).filter(t => n - t < 3600e3); a.push(n); hits.set(k, a); return a.length > 40; };

exports.handler = async (event) => {
  const cors = {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
  };
  const out = (code, obj) => ({ statusCode: code, headers: cors, body: JSON.stringify(obj) });
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
  if (event.httpMethod !== "POST") return out(405, { error: "method" });

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return out(500, { error: "no_key", detail: "Set OPENROUTER_API_KEY in Netlify environment variables." });

  let who = event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "anon";
  const fk = process.env.FIREBASE_API_KEY;
  if (fk) {
    const auth = event.headers.authorization || event.headers.Authorization || "";
    const m = /^Bearer (.+)$/.exec(auth);
    if (!m) return out(401, { error: "login" });
    try {
      const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + fk, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ idToken: m[1] })
      });
      const j = await r.json();
      if (!r.ok || !j.users || !j.users[0]) return out(401, { error: "login" });
      who = j.users[0].localId;
    } catch (_) { return out(401, { error: "login" }); }
  }
  if (limited(who)) return out(429, { error: "rate" });

  try {
    const parsed = JSON.parse(event.body || "{}");
    const image = parsed.image;
    if (typeof image !== "string" || image.length < 100 || image.length > 5e6) return out(400, { error: "image" });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.SITE_URL || "https://netlify.app",
        "X-Title": "Dharrat Alwazn Meal Analysis"
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        max_tokens: 1200,
        messages: [{ role: "user", content: [
          { type: "text", text: PROMPT },
          { type: "image_url", image_url: { url: `data:image/jpeg;base64,${image}` } }
        ] }]
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = data && data.error && (data.error.message || data.error.code) || `OpenRouter HTTP ${response.status}`;
      return out(502, { error: "upstream", status: response.status, detail: String(detail).slice(0, 240) });
    }

    let content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (Array.isArray(content)) content = content.map(x => x.text || "").join("\n");
    if (typeof content !== "string" || !content.trim()) return out(502, { error: "empty_response" });
    const cleaned = content.replace(/```json|```/gi, "").trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    const result = JSON.parse(match ? match[0] : cleaned);
    if (!result || !Array.isArray(result.items)) return out(502, { error: "invalid_response" });
    return out(200, result);
  } catch (e) {
    return out(500, { error: "fail", detail: String(e && e.message || e).slice(0, 200) });
  }
};
