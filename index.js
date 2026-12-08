const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: {...cors, "Content-Type":"application/json; charset=utf-8",
  "Cache-Control":"public, max-age=20"}
});
async function getJson(url) {
  const r = await fetch(url, {headers: {"User-Agent":"0x-Market-Intelligence/1.0"}});
  if (!r.ok) throw new Error(`Upstream HTTP ${r.status}`);
  return r.json();
}
function parseRss(xml, source) {
  const items = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].slice(0,8);
  return items.map(m => {
    const field = name => {
      const x = m[1].match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, "i"));
      return x ? x[1].replace(/<!\[CDATA\[|\]\]>/g,"").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim() : "";
    };
    return {title:field("title"), link:field("link"), date:field("pubDate"), source};
  }).filter(x=>x.title && x.link);
}
export default {
 async fetch(request) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null,{headers:cors});
  try {
   if (url.pathname === "/api/fear-greed") {
    const d = await getJson("https://api.alternative.me/fng/?limit=1&format=json");
    return json(d.data?.[0] || {});
   }
   if (url.pathname === "/api/trades") {
    const pair = (url.searchParams.get("pair") || "XBTUSD").toUpperCase();
    const allowed = new Set(["XBTUSD","ETHUSD","SOLUSD","XRPUSD","BNBUSD","ADAUSD","XDGUSD","LINKUSD","AVAXUSD","DOTUSD"]);
    if (!allowed.has(pair)) return json({error:"Unsupported pair"},400);
    const d = await getJson(`https://api.kraken.com/0/public/Trades?pair=${pair}`);
    const key = Object.keys(d.result || {}).find(k=>k!=="last");
    return json({pair, trades:(d.result?.[key]||[]).slice(-40), error:d.error||[]});
   }
   if (url.pathname === "/api/news") {
    const feeds = [
     ["CoinDesk","https://www.coindesk.com/arc/outboundfeeds/rss/"],
     ["Cointelegraph","https://cointelegraph.com/rss"]
    ];
    const all = await Promise.all(feeds.map(async ([name,feed])=>{
     try { const r=await fetch(feed); return parseRss(await r.text(),name); } catch { return []; }
    }));
    return json(all.flat().sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,12));
   }
   if (url.pathname === "/api/live") {
    const channels = [
     ["Federal Reserve","https://www.youtube.com/channel/UCAzhpt9DmG6PnHXjmJTvRGQ/live"],
     ["European Central Bank","https://www.youtube.com/channel/UCXB8fM4VyQubRu3UVGhd3wA/live"]
    ];
    for (const [source, link] of channels) {
     try {
      const r=await fetch(link,{headers:{"User-Agent":"Mozilla/5.0"}});
      const page=await r.text();
      if (page.includes('"isLiveNow":true')) {
       const match=page.match(/"videoId":"([A-Za-z0-9_-]{11})"/);
       if(match) return json({live:true,source,videoId:match[1],link});
      }
     } catch {}
    }
    return json({live:false});
   }
   if (url.pathname === "/api/health") return json({ok:true,service:"0x Market Intelligence API"});
   return new Response("Not found",{status:404});
  } catch(e) { return json({error:"Data source temporarily unavailable",detail:e.message},502); }
 }
};