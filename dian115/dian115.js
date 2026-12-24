const CK_KEY = "dian115_portal_token";
const BASE = "https://m.dian115.com";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/24A446 Safari/604.1";
const SCRIPT_VERSION = "v12";
const SIGN_MODE = /lucky|\u968f\u673a|\u8fd0\u6c14/i.test(typeof $argument !== "undefined" ? String($argument) : "") ? "lucky" : "normal";

function bufToB64url(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function randomBytes(n) {
  const arr = new Uint8Array(n);
  for (let i = 0; i < n; i++) arr[i] = Math.floor(Math.random() * 256);
  return arr;
}

function randomNonce() {
  return bufToB64url(randomBytes(24));
}

function sha256(ascii) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  const maxWord = Math.pow(2, 32);
  let result = "";
  const words = [];
  const asciiBitLength = ascii.length * 8;
  let hash = sha256.h = sha256.h || [];
  let k = sha256.k = sha256.k || [];
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  ascii += "\x80";
  while (ascii.length % 64 - 56) ascii += "\x00";
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    if (j >> 8) return "";
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, j += 16);
    const oldHash = hash;
    hash = hash.slice(0, 8);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 = hash[7]
        + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25))
        + ((e & hash[5]) ^ (~e & hash[6]))
        + k[i]
        + (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      const temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? 0 : "") + b.toString(16);
    }
  }
  return result;
}

const P256 = {
  p: BigInt("0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFF"),
  a: BigInt("0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFC"),
  b: BigInt("0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604B"),
  Gx: BigInt("0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296"),
  Gy: BigInt("0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5"),
  n: BigInt("0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551")
};

function mod(a, m) {
  const r = a % m;
  return r >= 0n ? r : r + m;
}

function modInv(a, m) {
  let lm = 1n, hm = 0n;
  let low = mod(a, m), high = m;
  while (low > 1n) {
    const r = high / low;
    const nm = hm - lm * r;
    const nw = high - low * r;
    hm = lm; lm = nm; high = low; low = nw;
  }
  return mod(lm, m);
}

function ecAdd(P, Q) {
  if (!P) return Q;
  if (!Q) return P;
  const p = P256.p;
  if (P.x === Q.x && mod(P.y + Q.y, p) === 0n) return null;
  let s;
  if (P.x === Q.x && P.y === Q.y) {
    s = mod((3n * P.x * P.x + P256.a) * modInv(2n * P.y, p), p);
  } else {
    s = mod((Q.y - P.y) * modInv(Q.x - P.x, p), p);
  }
  const x = mod(s * s - P.x - Q.x, p);
  const y = mod(s * (P.x - x) - P.y, p);
  return { x: x, y: y };
}

function ecMul(k, P) {
  let R = null;
  let Q = P;
  while (k > 0n) {
    if (k & 1n) R = ecAdd(R, Q);
    Q = ecAdd(Q, Q);
    k >>= 1n;
  }
  return R;
}

function bytesToBigInt(bytes) {
  let v = 0n;
  for (let i = 0; i < bytes.length; i++) v = (v << 8n) | BigInt(bytes[i]);
  return v;
}

function bigIntToBytes(v, len) {
  const out = new Uint8Array(len);
  for (let i = len - 1; i >= 0; i--) {
    out[i] = Number(v & 0xffn);
    v >>= 8n;
  }
  return out;
}

function ecdsaSign(hashHex, privKey) {
  const n = P256.n;
  const z = BigInt("0x" + hashHex);
  let r = 0n, s = 0n;
  while (r === 0n || s === 0n) {
    const kBytes = randomBytes(32);
    let k = mod(bytesToBigInt(kBytes), n - 1n) + 1n;
    const R = ecMul(k, { x: P256.Gx, y: P256.Gy });
    r = mod(R.x, n);
    if (r === 0n) continue;
    s = mod(modInv(k, n) * (z + r * privKey), n);
  }
  const rb = bigIntToBytes(r, 32);
  const sb = bigIntToBytes(s, 32);
  const out = new Uint8Array(64);
  out.set(rb, 0);
  out.set(sb, 32);
  return bufToB64url(out);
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
  let m = ck.match(/portal_token=[^;]+/);
  const rh = ($response && $response.headers) || {};
  const sc = rh["Set-Cookie"] || rh["set-cookie"] || "";
  const scList = Array.isArray(sc) ? sc.join("; ") : String(sc);
  const rm = scList.match(/portal_token=[^;]+/);
  if (rm) m = rm;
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
  if (typeof BigInt === "undefined") {
    $notification.post("dian115", "签到失败", "当前引擎不支持 BigInt");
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
    try { await httpGet(BASE + "/api/portal/auth/policy", baseHeaders); } catch (e) {}
    const n = P256.n;
    const privBytes = randomBytes(32);
    const privKey = mod(bytesToBigInt(privBytes), n - 1n) + 1n;
    const pub = ecMul(privKey, { x: P256.Gx, y: P256.Gy });
    const pubJwk = {
      kty: "EC",
      crv: "P-256",
      x: bufToB64url(bigIntToBytes(pub.x, 32)),
      y: bufToB64url(bigIntToBytes(pub.y, 32))
    };
    let sessJson = null;
    let lastErr = "";
    let proof = "";
    for (let attempt = 0; attempt < 2; attempt++) {
      const ch = await httpGet(BASE + "/api/portal/auth/browser-challenge", Object.assign({}, baseHeaders, { "Referer": BASE + "/me/signin", "Origin": BASE }));
      let chJson;
      try { chJson = JSON.parse(ch.data || "{}"); } catch (e) { throw new Error("challenge 返回非 JSON（HTTP " + (ch.resp && ch.resp.status) + "）：" + String(ch.data || "").slice(0, 150)); }
      if (chJson.enabled === false) {
        throw new Error("browser proof 已关闭，请重试");
      }
      proof = String(chJson.proof || "");
      if (!proof) throw new Error("拿不到 browser proof");
      const sess = await httpPost(BASE + "/api/portal/auth/browser-session",
        Object.assign({}, baseHeaders, { "Content-Type": "application/json", "X-Portal-Browser-Proof": proof, "Referer": BASE + "/me/signin", "Origin": BASE }),
        JSON.stringify({ public_jwk: pubJwk, signature_version: 2 }));
      try { sessJson = JSON.parse(sess.data || "{}"); } catch (e) { throw new Error("session 返回非 JSON（HTTP " + (sess.resp && sess.resp.status) + "）：" + String(sess.data || "").slice(0, 150)); }
      if (sessJson.enabled === false) {
        throw new Error("browser session 已关闭");
      }
      if (sessJson.session_id) break;
      lastErr = String(sess.data || "").slice(0, 120);
      console.log("dian115 session attempt " + (attempt + 1) + " failed: " + lastErr);
      if (sessJson.code !== "browser_proof_invalid") break;
    }
    const sessionId = String((sessJson && sessJson.session_id) || "");
    if (!sessionId) throw new Error("拿不到 session_id：" + lastErr);
    try {
      const ch2 = await httpGet(BASE + "/api/portal/auth/browser-challenge", Object.assign({}, baseHeaders, { "Referer": BASE + "/me/signin", "Origin": BASE }));
      const ch2Json = JSON.parse(ch2.data || "{}");
      if (ch2Json.proof) proof = String(ch2Json.proof);
    } catch (e) {
      console.log("dian115 refresh proof failed, reuse old proof: " + String(e && e.message || e));
    }
    const serverTime = Number(sessJson.server_time_ms);
    const pt = Number.isFinite(serverTime) ? serverTime - Date.now() : 0;
    const version = Number(sessJson.signature_version) === 2 ? 2 : 1;
    const ts = String(Math.round(Date.now() + pt));
    const nonce = randomNonce();
    const path = "/api/portal/signin";
    const signStr = version === 2
      ? "portal-browser-request/v2\n" + sessionId + "\nPOST\n" + path + "\n" + ts + "\n" + nonce
      : "portal-browser-request/v1\nPOST\n" + path + "\n" + ts + "\n" + nonce;
    const hashHex = sha256(signStr);
    if (!hashHex) throw new Error("SHA-256 计算失败（非 ASCII 输入）");
    const sig = ecdsaSign(hashHex, privKey);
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
    const r = await httpPost(BASE + "/api/portal/signin", headers, JSON.stringify({ mode: SIGN_MODE }));
    let msg = r.data || "";
    try {
      const j = JSON.parse(r.data);
      if (j && typeof j.award === "number") {
        msg = "签到成功！+" + j.award + " 积分，余额 " + j.new_balance;
      } else if (j && j.msg) {
        msg = j.msg;
      }
    } catch (e) {}
    $notification.post("dian115", "签到结果 [" + SCRIPT_VERSION + "]", msg);
  } catch (e) {
    $notification.post("dian115", "签到失败 [" + SCRIPT_VERSION + "]", String(e && e.message || e).slice(0, 200));
  }
  $done({});
}

if (typeof $request !== "undefined") {
  saveToken();
} else {
  doSignin();
}
