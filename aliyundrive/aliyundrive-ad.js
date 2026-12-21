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
    const rows = [["home","首页介绍卡/签到卡"],["banner","备份横幅/通知"],["capsule","SVIP 胶囊"]].map(([k,label]) =>
      '<div class="row"><div class="t">' + label + '<div class="s">隐藏' + label + '</div></div><label class="sw"><input type="checkbox" id="' + k + '"' + (cur[k] ? " checked" : "") + ' onchange="save()"><i></i></label></div>').join("");
    const html = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>'
      + '*{box-sizing:border-box}body{margin:0;background:#0f0f12;color:#f2f2f5;font-family:-apple-system;padding:18px 14px 40px}'
      + 'h2{text-align:center;font-size:18px;margin:4px 0}.tip{text-align:center;color:#8e8e96;font-size:12px;margin-bottom:16px}'
      + '.btns{display:flex;gap:10px;margin-bottom:20px}.btns button{flex:1;background:#26262c;color:#f2f2f5;border:0;border-radius:12px;padding:13px 0;font-size:15px}'
      + '.card{background:#1c1c21;border-radius:16px;padding:2px 16px}.row{display:flex;align-items:center;justify-content:space-between;padding:13px 0;border-bottom:1px solid #2a2a31}'
      + '.row:last-child{border-bottom:0}.t{font-size:16px}.s{color:#8e8e96;font-size:12px;margin-top:3px}'
      + '.sw{position:relative;width:52px;height:32px;flex:none}.sw input{opacity:0;width:0;height:0}.sw i{position:absolute;inset:0;background:#3a3a42;border-radius:32px;transition:.2s}'
      + '.sw i:before{content:"";position:absolute;width:28px;height:28px;left:2px;top:2px;background:#fff;border-radius:50%;transition:.2s}'
      + '.sw input:checked+i{background:#637dff}.sw input:checked+i:before{transform:translateX(20px)}@media (prefers-color-scheme:light){body{background:#f2f2f7;color:#111}.card{background:#fff}.btns button{background:#fff;color:#111}.row{border-bottom-color:#e5e5ea}.s,.tip,h4{color:#8e8e93}.sw i{background:#e9e9eb}}</style>'
      + '<h2>精简开关</h2><div class="tip">修改后重启阿里云盘以确保全部生效</div>'
      + '<div class="btns"><button onclick="setAll(1)">一键勾选</button><button onclick="setAll(0)">全部取消</button><button onclick="setAll(1)">重置</button></div>'
      + '<div class="card">' + rows + '</div>'
      + '<script>function save(){var o={};["home","banner","capsule"].forEach(function(k){o[k]=document.getElementById(k).checked});fetch(location.href,{method:"POST",body:JSON.stringify(o)})}'
      + 'function setAll(v){["home","banner","capsule"].forEach(function(k){document.getElementById(k).checked=!!v});save()}<\/script>';
    $done({ response: { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body: html } });
  }
} else {
  let body = $response.body;
  try {
    const obj = JSON.parse(body);
    if (url.includes("/apps/v1/user/home/widgets")) {
      if (on("home")) { delete obj.introduceAlipan; delete obj.signIn; delete obj.banners; }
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
        obj.result.moreTools.unshift({ id: "yisaClean", icon: "https://gw.alicdn.com/imgextra/i1/O1CN01JKxLOS1W7souvpZFm_!!6000000002742-2-tps-60-60.png", name: "精简开关", scheme: "smartdrive://webview?url=https%3A%2F%2Fwww.aliyundrive.com%2Fyisa-clean-settings", profitDesc: null, version: null });
      }
    }
    body = JSON.stringify(obj);
  } catch (e) {}
  $done({ body });
}
