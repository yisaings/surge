(function () {
var arg = {};
(typeof $argument !== "undefined" ? String($argument) : "").split("&").forEach(function (p) { var i = p.indexOf("="); if (i > 0) arg[p.slice(0, i)] = p.slice(i + 1); });
var saved = {};
try { saved = JSON.parse((typeof $persistentStore !== "undefined" ? $persistentStore.read("yisaWyySw") : null) || "{}"); } catch (e) { saved = {}; }
function on(k) { if (saved[k] !== undefined) return !!saved[k]; return arg[k] === undefined || arg[k] === "true" || arg[k] === "1"; }
var SW = { splash: on("splash"), freepopup: on("freepopup"), toptab: on("toptab"), bottomtab: on("bottomtab"), home: on("home"), comment: on("comment") };
var LABELS = { splash: "开屏广告", freepopup: "免费听弹窗", toptab: "顶部Tab", bottomtab: "底部Tab", home: "首页Banner推广", comment: "评论广告" };
function settingsPage() {
var rows = Object.keys(LABELS).map(function (k) {
return '<div class="row"><div class="t">' + LABELS[k] + '<div class="s">隐藏' + LABELS[k] + '</div></div><label class="sw"><input type="checkbox" data-k="' + k + '"' + (SW[k] ? " checked" : "") + '><i></i></label></div>';
}).join("");
return '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>'
+ '*{box-sizing:border-box}body{margin:0;background:#0f0f12;color:#f2f2f5;font-family:-apple-system,BlinkMacSystemFont;padding:18px 14px 40px}'
+ 'h2{text-align:center;font-size:18px;margin:4px 0 4px}.tip{text-align:center;color:#8e8e96;font-size:12px;margin-bottom:16px}'
+ '.btns{display:flex;gap:10px;margin-bottom:20px}.btns button{flex:1;background:#26262c;color:#f2f2f5;border:0;border-radius:12px;padding:13px 0;font-size:15px}'
+ '.card{background:#1c1c21;border-radius:16px;padding:2px 16px}.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid #2a2a31}'
+ '.row:last-child{border-bottom:0}.t{font-size:16px}.s{color:#8e8e96;font-size:12px;margin-top:3px}'
+ '.sw{position:relative;width:52px;height:32px;flex:none}.sw input{opacity:0;width:0;height:0}.sw i{position:absolute;inset:0;background:#3a3a42;border-radius:32px;transition:.2s}'
+ '.sw i:before{content:"";position:absolute;width:28px;height:28px;left:2px;top:2px;background:#fff;border-radius:50%;transition:.2s}'
+ '.sw input:checked+i{background:#34c759}.sw input:checked+i:before{transform:translateX(20px)}'
+ '@media (prefers-color-scheme:light){body{background:#f2f2f7;color:#111}.card{background:#fff}.btns button{background:#fff;color:#111}.row{border-bottom-color:#e5e5ea}.s,.tip{color:#8e8e93}.sw i{background:#e9e9eb}}</style>'
+ '<h2>精简开关</h2><div class="tip">修改后重启网易云音乐以确保全部生效</div>'
+ '<div class="btns"><button onclick="setAll(1)">一键勾选</button><button onclick="setAll(0)">全部取消</button><button onclick="setAll(1)">重置</button></div>'
+ '<div class="card">' + rows + '</div>'
+ '<script>function save(){var o={};document.querySelectorAll("input[data-k]").forEach(function(x){o[x.dataset.k]=x.checked});fetch(location.href,{method:"POST",body:JSON.stringify(o)})}'
+ 'document.querySelectorAll("input[data-k]").forEach(function(c){c.onchange=save});'
+ 'function setAll(v){document.querySelectorAll("input[data-k]").forEach(function(x){x.checked=!!v});save()}<\/script>';
}
if (typeof $request !== "undefined" && $request.url.indexOf("/settings/yisa") >= 0) {
if ($request.method === "POST") {
try { $persistentStore.write($request.body || "{}", "yisaWyySw"); } catch (e) {}
return $done({ response: { status: 200, headers: { "Content-Type": "application/json" }, body: "{\"ok\":true}" } });
}
return $done({ response: { status: 200, headers: { "Content-Type": "text/html;charset=utf-8" }, body: settingsPage() } });
}
var SBOX = new Uint8Array(256), INV = new Uint8Array(256);
(function () {
var p = 1, q = 1, sbox = new Uint8Array(256);
do {
p = p ^ ((p << 1) & 255) ^ ((p & 128) ? 27 : 0);
q ^= (q << 1) & 255; q ^= (q << 2) & 255; q ^= (q << 4) & 255; q &= 255; if (q & 128) q ^= 9; q &= 255;
var x = q, s = q;
for (var i = 0; i < 4; i++) { s = ((s << 1) | (s >>> 7)) & 255; x ^= s; }
sbox[p] = (x ^ 99) & 255;
} while (p !== 1);
sbox[0] = 99;
for (var j = 0; j < 256; j++) { SBOX[j] = sbox[j]; INV[sbox[j]] = j; }
})();
function xtime(a) { return ((a << 1) ^ (((a >> 7) & 1) * 27)) & 255; }
function mul(a, b) { var r = 0; while (b) { if (b & 1) r ^= a; a = xtime(a); b >>= 1; } return r; }
function expand(key) {
var w = new Uint8Array(176), i, t;
w.set(key);
for (i = 16; i < 176; i += 4) {
t = [w[i - 4], w[i - 3], w[i - 2], w[i - 1]];
if (i % 16 === 0) {
t = [SBOX[t[1]], SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]];
var rc = 1; for (var r = 1; r < i / 16; r++) rc = xtime(rc);
t[0] ^= rc;
}
for (var j = 0; j < 4; j++) w[i + j] = w[i - 16 + j] ^ t[j];
}
return w;
}
function addKey(s, w, round) { for (var i = 0; i < 16; i++) s[i] ^= w[round * 16 + i]; }
function shift(s, inv) {
var t = new Uint8Array(s), r, c;
for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) s[c * 4 + r] = t[((c + (inv ? 4 - r : r)) % 4) * 4 + r];
}
function mix(s, inv) {
for (var c = 0; c < 4; c++) {
var i = c * 4, a = s[i], b = s[i + 1], d = s[i + 2], e = s[i + 3];
if (!inv) { var h = a ^ b ^ d ^ e; s[i] ^= h ^ xtime(a ^ b); s[i + 1] ^= h ^ xtime(b ^ d); s[i + 2] ^= h ^ xtime(d ^ e); s[i + 3] ^= h ^ xtime(e ^ a); }
else { s[i] = mul(a, 14) ^ mul(b, 11) ^ mul(d, 13) ^ mul(e, 9); s[i + 1] = mul(a, 9) ^ mul(b, 14) ^ mul(d, 11) ^ mul(e, 13); s[i + 2] = mul(a, 13) ^ mul(b, 9) ^ mul(d, 14) ^ mul(e, 11); s[i + 3] = mul(a, 11) ^ mul(b, 13) ^ mul(d, 9) ^ mul(e, 14); }
}
}
function block(b, w, inv) {
var s = new Uint8Array(b), r, i;
if (!inv) {
addKey(s, w, 0);
for (r = 1; r < 10; r++) { for (i = 0; i < 16; i++) s[i] = SBOX[s[i]]; shift(s, false); mix(s, false); addKey(s, w, r); }
for (i = 0; i < 16; i++) s[i] = SBOX[s[i]]; shift(s, false); addKey(s, w, 10);
} else {
addKey(s, w, 10);
for (r = 9; r >= 1; r--) { shift(s, true); for (i = 0; i < 16; i++) s[i] = INV[s[i]]; addKey(s, w, r); mix(s, true); }
shift(s, true); for (i = 0; i < 16; i++) s[i] = INV[s[i]]; addKey(s, w, 0);
}
return s;
}
var KEY = new TextEncoder().encode("e82ckenh8dichen8");
var W = expand(KEY);
function aesDecrypt(c) {
var out = new Uint8Array(c.length - c.length % 16), i;
for (i = 0; i < out.length; i += 16) out.set(block(c.subarray(i, i + 16), W, true), i);
var pad = out[out.length - 1];
return pad > 0 && pad <= 16 ? out.subarray(0, out.length - pad) : out;
}
function aesEncrypt(p) {
var pad = 16 - p.length % 16, buf = new Uint8Array(p.length + pad), out = new Uint8Array(buf.length), i;
buf.set(p); buf.fill(pad, p.length);
for (i = 0; i < buf.length; i += 16) out.set(block(buf.subarray(i, i + 16), W, false), i);
return out;
}
function isGzip(b) { return b && b.length >= 2 && b[0] === 31 && b[1] === 139; }
function ungzip(b) {
if (!isGzip(b)) return b;
try { return new Uint8Array($utils.ungzip(b)); } catch (e) { return b; }
}
function decode(raw) {
var bytes;
if (raw instanceof Uint8Array) bytes = raw;
else if (raw instanceof ArrayBuffer) bytes = new Uint8Array(raw);
else if (typeof raw === "string") { bytes = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i) & 255; }
else return null;
if (!bytes.length) return null;
bytes = ungzip(bytes);
try { return JSON.parse(new TextDecoder("utf-8").decode(ungzip(aesDecrypt(bytes)))); } catch (e) {}
try { return JSON.parse(new TextDecoder("utf-8").decode(bytes)); } catch (e2) { return null; }
}
function encode(obj) { return aesEncrypt(new TextEncoder().encode(JSON.stringify(obj))); }
var FREE_KW = ["免费听", "看广告续时长", "畅听免费续", "免费听歌模式", "免费听模式", "黑胶VIP连续包月", "黑胶 VIP 连续包月", "freeListen", "free_listen", "sp/flow"];
function hasFreeKw(v) {
var s;
try { s = JSON.stringify(v); } catch (e) { return false; }
if (!s) return false;
for (var i = 0; i < FREE_KW.length; i++) if (s.indexOf(FREE_KW[i]) >= 0) return true;
return false;
}
function deepFilter(v) {
if (Array.isArray(v)) {
var out = [];
v.forEach(function (item) { if (!hasFreeKw(item)) out.push(deepFilter(item)); });
return out;
}
if (v && typeof v === "object") {
Object.keys(v).forEach(function (k) {
if (Array.isArray(v[k])) v[k] = deepFilter(v[k]);
else if (v[k] && typeof v[k] === "object") deepFilter(v[k]);
});
}
return v;
}
function emptyData(obj) {
if (Array.isArray(obj.data)) obj.data = [];
else if (obj.data && typeof obj.data === "object") obj.data = {};
else if ("data" in obj) obj.data = null;
["ads", "ad", "list", "items", "materials"].forEach(function (k) { if (Array.isArray(obj[k])) obj[k] = []; });
return obj;
}
var rawBody = (typeof $response !== "undefined") ? $response.body : null;
if (!rawBody || !rawBody.length) return $done({});
var url = $request.url;
var obj = decode(rawBody);
if (!obj) return $done({});
try {
if (SW.splash && (url.indexOf("/ad/loading/") >= 0 || /\/x?eapi\/ad\/(get|config|commonconfig|materialconfig|sniffing)/.test(url))) emptyData(obj);
if (SW.freepopup && (url.indexOf("/sp/flow/popup") >= 0 || url.indexOf("/vipactivity/") >= 0)) emptyData(obj);
if (SW.freepopup && (url.indexOf("/link/position/show") >= 0 || url.indexOf("/link/scene/show") >= 0)) {
if (obj.data && Array.isArray(obj.data.hints)) obj.data.hints = obj.data.hints.filter(function (h) {
var code = String(h.code || "");
return code.indexOf("vip_ad") < 0 && code.indexOf("ji_li") < 0 && code.indexOf("freeListen") < 0 && !hasFreeKw(h);
});
else if (hasFreeKw(obj.data)) { obj.data = deepFilter(obj.data); if (hasFreeKw(obj.data)) emptyData(obj); }
}
if (SW.freepopup && url.indexOf("/delivery/batch-deliver") >= 0 && obj.data && typeof obj.data === "object") {
Object.keys(obj.data).forEach(function (k) {
var slot = obj.data[k];
if (slot && typeof slot === "object" && slot.resourceData) {
var s = JSON.stringify(slot.resourceData);
if (s.indexOf("VIP") >= 0 || s.indexOf("免费听") >= 0) slot.resourceData = null;
}
});
}
if (SW.toptab && url.indexOf("/link/home/framework/top/tab") >= 0 && obj.data) {
if (Array.isArray(obj.data.commonResourceList)) obj.data.commonResourceList = obj.data.commonResourceList.filter(function (item) {
return ["播客", "听书", "免费听"].indexOf(item.title) < 0 && ["podcast", "vBook", "freeListen"].indexOf(item.resCode) < 0 && item.trp_type !== "musicTopTabIntervene";
});
if (obj.data.adminList) obj.data.adminList = [];
}
if (SW.bottomtab && /\/link\/home\/framework\/tab(\?|$)/.test(url) && obj.data && Array.isArray(obj.data.commonResourceList)) {
obj.data.commonResourceList = obj.data.commonResourceList.filter(function (item) { return ["关注", "漫游", "笔记", "发现", "动态"].indexOf(item.title) < 0; });
}
if (SW.home && (url.indexOf("/homepage/block/page") >= 0 || url.indexOf("/page/rcmd/") >= 0 || url.indexOf("/page/discovery/") >= 0 || url.indexOf("/recommend/resource") >= 0)) {
var filterBlock = function (b) {
var showType = b.showType || "", biz = b.bizCode || b.blockCode || "";
if (showType === "BANNER" || biz.indexOf("BANNER") >= 0) return false;
if (showType.indexOf("AD") >= 0 || biz.indexOf("AD") >= 0) return false;
var s = JSON.stringify(b);
return ["云贝免费领", "运营推广", "免费听歌还剩", "畅听免费续", "免费听歌模式", "免费听模式"].every(function (k) { return s.indexOf(k) < 0; });
};
if (obj.data && Array.isArray(obj.data.blocks)) obj.data.blocks = obj.data.blocks.filter(filterBlock);
else if (Array.isArray(obj.data)) obj.data = obj.data.filter(filterBlock);
if (obj.data && typeof obj.data.blockCodeOrderList === "string") {
try { obj.data.blockCodeOrderList = JSON.stringify(JSON.parse(obj.data.blockCodeOrderList).filter(function (x) { return x.indexOf("BANNER") < 0 && x.indexOf("AD") < 0; })); } catch (e) {}
}
}
var SW_URL = "orpheus://openurl?url=" + encodeURIComponent("https://interface3.music.163.com/settings/yisa?nm_style=sbt");
if (url.indexOf("/link/home/framework/top/tab") >= 0 && obj.data && Array.isArray(obj.data.commonResourceList)) {
obj.data.commonResourceList = obj.data.commonResourceList.filter(function (x) { return x.resCode !== "yisaSwitch"; });
var tpl = null;
obj.data.commonResourceList.forEach(function (x) { if (x.resCode === "music") tpl = x; });
if (!tpl && obj.data.commonResourceList.length) tpl = obj.data.commonResourceList[obj.data.commonResourceList.length - 1];
if (tpl) {
var swTab = JSON.parse(JSON.stringify(tpl));
swTab.resCode = "yisaSwitch"; swTab.title = "精简"; swTab.url = SW_URL; swTab.urlType = "native"; swTab.trp_type = "musicTopTab"; swTab.trp_id = "yisa_switch_tab";
obj.data.commonResourceList.push(swTab);
}
}
if (url.indexOf("/homepage/miniprogram/entrance/list") >= 0 && obj.data && Array.isArray(obj.data.entranceList)) {
obj.data.entranceList = obj.data.entranceList.filter(function (x) { return x.code !== "YISA_SWITCH"; });
obj.data.entranceList.forEach(function (x) {
if (x.code === "MUSIC_APPLET") { x.name = "精简"; x.url = SW_URL; }
});
}
if (url.indexOf("/side-bar/mini-program/music-service/account") >= 0 && Array.isArray(obj.data)) {
obj.data = obj.data.filter(function (x) { return x.name !== "精简开关" || x.id === 1052600; });
obj.data.forEach(function (x) {
if (x.id === 1052600 || x.name === "商城") { x.name = "精简开关"; x.url = SW_URL; x.description = "精简开关"; }
});
}
if (SW.comment && url.indexOf("/comment/feed/inserted/") >= 0 && obj.data && Array.isArray(obj.data.records)) {
obj.data.records = obj.data.records.filter(function (r) {
if (!r) return false;
if (r.ad) return false;
if (String(r.threadId || "").indexOf("R_AD_") === 0) return false;
if (r.content && r.content.target === "ad") return false;
return true;
});
if (typeof obj.data.count === "number") obj.data.count = obj.data.records.length;
}
if (url.indexOf("/batch") >= 0) {
Object.keys(obj).forEach(function (k) {
var sub = obj[k];
if (!sub || typeof sub !== "object") return;
if (SW.splash && k.indexOf("/ad/") >= 0) emptyData(sub);
else if (SW.freepopup && (k.indexOf("popup") >= 0 || k.indexOf("inserted") >= 0 || k.indexOf("crossPlatformResource") >= 0 || k.indexOf("/sp/flow") >= 0)) emptyData(sub);
else if (SW.freepopup && (k.indexOf("position/show") >= 0 || k.indexOf("scene/show") >= 0) && hasFreeKw(sub.data)) { sub.data = deepFilter(sub.data); if (hasFreeKw(sub.data)) emptyData(sub); }
});
}
$done({ body: encode(obj) });
} catch (err) {
console.log("[wyy-ad] " + err);
$done({});
}
})();
