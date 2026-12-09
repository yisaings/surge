const CK_KEY = "dian115_portal_token";
const SIGNIN_URL = "https://m.dian115.com/api/portal/signin";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/24A446 Safari/604.1";

function saveToken() {
  const headers = $request.headers || {};
  const ck = headers["Cookie"] || headers["cookie"] || "";
  const m = ck.match(/portal_token=[^;]+/);
  if (!m) {
    $done({});
    return;
  }
  const old = $persistentStore.read(CK_KEY) || "";
  if (m[0] !== old) {
    $persistentStore.write(m[0], CK_KEY);
    $notification.post("dian115", "更新Token成功!", "");
  }
  $done({});
}

function doSignin() {
  const ck = $persistentStore.read(CK_KEY) || "";
  if (!ck) {
    $notification.post("dian115", "签到失败", "没有保存的 Token，请先在浏览器里登录并打开签到页");
    $done({});
    return;
  }
  $httpClient.post({
    url: SIGNIN_URL,
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json, text/plain, */*",
      "Origin": "https://m.dian115.com",
      "Referer": "https://m.dian115.com/me/signin",
      "User-Agent": UA,
      "X-Requested-With": "XMLHttpRequest",
      "Cookie": ck
    },
    body: JSON.stringify({ mode: "normal" })
  }, function(error, response, data) {
    if (error) {
      $notification.post("dian115", "签到失败", String(error));
      $done({});
      return;
    }
    let msg = data || "";
    try {
      const j = JSON.parse(data);
      if (j && typeof j.award === "number") {
        msg = "签到成功！+" + j.award + " 积分，余额 " + j.new_balance;
      } else if (j && j.msg) {
        msg = j.msg;
      }
    } catch (e) {}
    $notification.post("dian115", "签到结果", msg);
    $done({});
  });
}

if (typeof $request !== "undefined") {
  saveToken();
} else {
  doSignin();
}
