// خادم صغير لتحليل صور الوجبات عبر OpenRouter. لا تضع المفتاح داخل التطبيق.
// التشغيل: OPENROUTER_API_KEY=... node server.js
const http = require("http");
const KEY = process.env.OPENROUTER_API_KEY;
const ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const MODEL = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";
const PROMPT = 'حلّل صورة الوجبة. حدّد كل صنف طعام ظاهر وقدّر وزنه بالغرام وسعراته ومغذياته. أجب بـ JSON فقط: {"items":[{"name":"اسم الصنف بالعربية","grams":0,"kcal":0,"protein":0,"carbs":0,"fat":0}],"note":"ملاحظة قصيرة"}. إن لم تكن الصورة طعامًا فأعد items فارغة.';
const hits = new Map();
function limited(ip) { const now=Date.now(), a=(hits.get(ip)||[]).filter(t=>now-t<3600e3); a.push(now); hits.set(ip,a); return a.length>30; }
http.createServer(async (req,res) => {
  const cors={"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"Content-Type","Content-Type":"application/json"};
  if(req.method==="OPTIONS"){res.writeHead(204,cors);return res.end();}
  if(req.method!=="POST"||req.url!=="/analyze"){res.writeHead(404,cors);return res.end("{}");}
  if(!KEY){res.writeHead(500,cors);return res.end(JSON.stringify({error:"no_key"}));}
  if(limited(req.socket.remoteAddress)){res.writeHead(429,cors);return res.end('{"error":"rate"}');}
  let body=""; for await(const c of req){body+=c;if(body.length>7e6){res.writeHead(413,cors);return res.end("{}");}}
  try {
    const {image}=JSON.parse(body);
    if(typeof image!=="string"||image.length<100||image.length>5e6){res.writeHead(400,cors);return res.end('{"error":"image"}');}
    const r=await fetch("https://openrouter.ai/api/v1/chat/completions",{method:"POST",headers:{"Authorization":`Bearer ${KEY}`,"Content-Type":"application/json","X-Title":"ذرة الوزن - تحليل الوجبات"},body:JSON.stringify({model:MODEL,temperature:.2,max_tokens:1200,messages:[{role:"user",content:[{type:"text",text:PROMPT},{type:"image_url",image_url:{url:`data:image/jpeg;base64,${image}`}}]}]})});
    const j=await r.json();
    if(!r.ok){res.writeHead(502,cors);return res.end(JSON.stringify({error:"upstream",status:r.status,detail:j.error?.message||"OpenRouter error"}));}
    let t=j.choices?.[0]?.message?.content;
    if(Array.isArray(t))t=t.map(x=>x.text||"").join("\n");
    t=String(t||"").replace(/```json|```/gi,"").trim();
    const m=t.match(/\{[\s\S]*\}/);const result=JSON.parse(m?m[0]:t);
    res.writeHead(200,cors);res.end(JSON.stringify(result));
  } catch(e){res.writeHead(500,cors);res.end(JSON.stringify({error:"fail",detail:String(e.message||e)}));}
}).listen(process.env.PORT||8787,()=>console.log("up"));
