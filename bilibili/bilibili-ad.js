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
    if (on("mine") && url.includes('/x/v2/account/mine')) {
      if (j.data && Array.isArray(j.data.sections_v2)) {
        j.data.sections_v2 = j.data.sections_v2.filter(s => s.title && s.title.indexOf('创作') === -1 && s.title.indexOf('推荐') === -1);
      }
      if (j.data) { delete j.data.vip_section; delete j.data.creative_center; }
      return JSON.stringify(j);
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
