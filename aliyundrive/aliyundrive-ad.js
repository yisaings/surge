const arg = {};
($argument || "").split("&").forEach(p => { const [k, v] = p.split("="); if (k) arg[k] = v; });
const on = k => arg[k] !== "false";
const url = $request.url;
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
    }
  } else if (url.includes("/v1/users/notice")) {
    if (on("banner")) { if (Array.isArray(obj.result)) obj.result = []; if (Array.isArray(obj.data)) obj.data = []; }
  }
  body = JSON.stringify(obj);
} catch (e) {}
$done({ body });
