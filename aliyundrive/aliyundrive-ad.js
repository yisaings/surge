const arg = {};
($argument || "").split("&").forEach(p => { const [k, v] = p.split("="); if (k) arg[k] = v; });
const storeKey = "yisaAliyunSw";
let saved = {};
try { saved = JSON.parse($persistentStore.read(storeKey) || "{}"); } catch (e) {}
const on = k => (k in saved ? saved[k] : arg[k] !== "false");
const url = $request.url;
if (url.includes("yisa-clean-settings")) {
  if ($request.method === "POST") {
    try { $persistentStore.write($request.body || "{}", storeKey); } catch (e) {}
    $done({ response: { status: 200, headers: { "Content-Type": "application/json" }, body: "{\"ok\":true}" } });
  } else {
    const cur = { home: on("home"), banner: on("banner"), capsule: on("capsule") };
    const html = "<!doctype html><html><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>精简开关</title><style>body{font-family:-apple-system;margin:0;padding:20px;background:#f5f5f7}.row{background:#fff;border-radius:12px;padding:16px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;font-size:16px}input{width:52px;height:32px}</style></head><body><h2>阿里云盘精简开关</h2>" +
      [["home","首页介绍卡/签到卡"],["banner","备份横幅/通知"],["capsule","SVIP 胶囊"]].map(([k,label]) =>
        `<div class=row><span>${label}</span><input type=checkbox id=${k} ${cur[k]?"checked":""} onchange=save()></div>`).join("") +
      "<p style='color:#888'>开=隐藏，改完重启 App 生效</p><script>function save(){var o={};['home','banner','capsule'].forEach(function(k){o[k]=document.getElementById(k).checked});fetch(location.href,{method:'POST',body:JSON.stringify(o)})}</script></body></html>";
    $done({ response: { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body: html } });
  }
} else {
  let body = $response.body;
  try {
    const obj = JSON.parse(body);
    if (url.includes("/apps/v1/user/home/widgets")) {
      if (on("home")) { delete obj.introduceAlipan; delete obj.signIn; }
    } else if (url.includes("/v1/users/onboard_list")) {
      if (on("banner") && Array.isArray(obj.result)) obj.result = [];
    } else if (url.includes("/v1/config/customCapsule")) {
      if (on("capsule") && obj.result && obj.result.client) {
        delete obj.result.client.homePage;
        delete obj.result.client.savaSharePage;
        delete obj.result.client.videoRoom;
        delete obj.result.client.home_activity;
        if (obj.result.applet) { delete obj.result.applet.dingtalkSchoolBackupSpaceTopBannner; delete obj.result.applet.dingtalkSchoolResourceSpaceTopBannner; delete obj.result.applet.dingtalkSchoolTopBannner; }
      }
    } else if (url.includes("/v1/users/notice")) {
      if (on("banner")) { if (Array.isArray(obj.result)) obj.result = []; if (Array.isArray(obj.data)) obj.data = []; }
    } else if (url.includes("/v1/users/tools")) {
      if (obj.result && Array.isArray(obj.result.moreTools) && !obj.result.moreTools.some(t => t.id === "yisaClean")) {
        obj.result.moreTools.unshift({ id: "yisaClean", icon: "https://gw.alicdn.com/imgextra/i1/O1CN01JKxLOS1W7souvpZFm_!!6000000002742-2-tps-60-60.png", name: "精简开关", scheme: "smartdrive://webview?url=https%3A%2F%2Fpages.aliyundrive.com%2Fyisa-clean-settings%3FdisableNav%3DYES", profitDesc: null, version: null });
      }
    }
    body = JSON.stringify(obj);
  } catch (e) {}
  $done({ body });
}
