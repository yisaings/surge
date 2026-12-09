const CK_KEY = "dian115_portal_token";
const BASE = "https://m.dian115.com";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/24A446 Safari/604.1";

function bufToB64url(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function randomNonce() {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return bufToB64url(arr);
}

function httpGet(url, headers) {
  return new Promise((resolve, reject) => {
    $httpClient.get({ url: url, headers: headers }, (err, resp, data) => {
      if (err) reject(new Error(String(err)));
      else resolve({ resp: resp, data: data });
    });
  });
}

function httpPost(url, headers, body) {
  return new Promise((resolve, reject) => {
    $httpClient.post({ url: url, headers: headers, body: body }, (err, resp, data) => {
      if (err) reject(new Error(String(err)));
      else resolve({ resp: resp, data: data });
    });
  });
}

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

async function doSignin() {
  const ck = $persistentStore.read(CK_KEY) || "";
  if (!ck) {
    $notification.post("dian115", "签到失败", "没有保存的 Token，请先在浏览器里登录并打开签到页");
    $done({});
    return;
  }
  if (typeof crypto === "undefined" || !crypto.subtle) {
    $notification.post("dian115", "签到失败", "需要 WebView 引擎，请给 cron 加 engine=webview");
    $done({});
    return;
  }
  try {
    const baseHeaders = {
      "Accept": "application/json, text/plain, */*",
      "X-Requested-With": "XMLHttpRequest",
      "User-Agent": UA,
      "Cookie": ck
    };
    const ch = await httpGet(BASE + "/api/portal/auth/browser-challenge", baseHeaders);
    const chJson = JSON.parse(ch.data || "{}");
    if (chJson.enabled === false) {
      throw new Error("browser proof 已关闭，请重试");
    }
    const proof = String(chJson.proof || "");
    if (!proof) throw new Error("拿不到 browser proof");
    const keyPair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const pubJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
    const sess = await httpPost(BASE + "/api/portal/auth/browser-session",
      Object.assign({}, baseHeaders, { "Content-Type": "application/json", "X-Portal-Browser-Proof": proof }),
      JSON.stringify({ public_jwk: { kty: pubJwk.kty, crv: pubJwk.crv, x: pubJwk.x, y: pubJwk.y }, signature_version: 2 }));
    const sessJson = JSON.parse(sess.data || "{}");
    if (sessJson.enabled === false) {
      throw new Error("browser session 已关闭");
    }
    const sessionId = String(sessJson.session_id || "");
    if (!sessionId) throw new Error("拿不到 session_id：" + (sess.data || "").slice(0, 120));
    const serverTime = Number(sessJson.server_time_ms);
    const pt = Number.isFinite(serverTime) ? serverTime - Date.now() : 0;
    const version = Number(sessJson.signature_version) === 2 ? 2 : 1;
    const ts = String(Math.round(Date.now() + pt));
    const nonce = randomNonce();
    const path = "/api/portal/signin";
    const signStr = version === 2
      ? "portal-browser-request/v2 " + sessionId + " POST " + path + " " + ts + " " + nonce
      : "portal-browser-request " + ts + " " + nonce;
    const sigBuf = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, keyPair.privateKey, new TextEncoder().encode(signStr));
    const sig = bufToB64url(sigBuf);
    const headers = Object.assign({}, baseHeaders, {
      "Content-Type": "application/json",
      "Origin": BASE,
      "Referer": BASE + "/me/signin",
      "X-Portal-Browser-Proof": proof,
      "X-Portal-Browser-TS": ts,
      "X-Portal-Browser-Nonce": nonce,
      "X-Portal-Browser-Sig": sig
    });
    if (version === 2) {
      headers["X-Portal-Browser-Session"] = sessionId;
      headers["X-Portal-Browser-Version"] = "2";
    }
    const r = await httpPost(BASE + "/api/portal/signin", headers, JSON.stringify({ mode: "normal" }));
    let msg = r.data || "";
    try {
      const j = JSON.parse(r.data);
      if (j && typeof j.award === "number") {
        msg = "签到成功！+" + j.award + " 积分，余额 " + j.new_balance;
      } else if (j && j.msg) {
        msg = j.msg;
      }
    } catch (e) {}
    $notification.post("dian115", "签到结果", msg);
  } catch (e) {
    $notification.post("dian115", "签到失败", String(e && e.message || e).slice(0, 200));
  }
  $done({});
}

if (typeof $request !== "undefined") {
  saveToken();
} else {
  doSignin();
}
