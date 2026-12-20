const arg = {};
(typeof $argument !== "undefined" ? $argument : "").split("&").forEach(p => { const [k, v] = p.split("="); if (k) arg[k] = v; });
const on = k => arg[k] !== "false";
function processBili(url, body) {
  try {
    const j = JSON.parse(body);
    if (on("splash") && url.includes('/x/v2/splash/')) {
      if (j.data) { j.data.list = []; j.data.show = []; j.data.event_list = []; }
      return JSON.stringify(j);
    }
    if (on("home") && url.includes('/x/v2/feed/index')) {
      if (j.data && Array.isArray(j.data.items)) {
        j.data.items = j.data.items.filter(it => !(it.card_type && (it.card_type.indexOf('banner') !== -1 || it.card_type.indexOf('ad') !== -1)) && !it.ad_info);
      }
      return JSON.stringify(j);
    }
    if (on("tab") && url.includes('/x/resource/show/tab')) {
      const walk = o => {
        if (Array.isArray(o)) return o.filter(x => !(x && (x.name === '会员购' || x.title === '会员购' || x.name === '游戏' || x.title === '游戏'))).map(walk);
        if (o && typeof o === 'object') { Object.keys(o).forEach(k => { o[k] = walk(o[k]); }); }
        return o;
      };
      return JSON.stringify(walk(j));
    }
    if (on("popup") && url.includes('/x/push/popup/setting')) {
      if (j.data) j.data = {};
      return JSON.stringify(j);
    }
  } catch (e) {}
  return body;
}
if (typeof $request !== 'undefined' && typeof $done === 'function') {
  try { $done({ body: processBili($request.url, $response.body) }); } catch (e) { $done({}); }
}
