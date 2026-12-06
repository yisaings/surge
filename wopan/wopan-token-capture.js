const h = $request.headers || {};
let t = '';
for (const k in h) {
  const lk = k.toLowerCase();
  if (lk === 'accesstoken' || lk === 'access-token' || lk === 'x-yp-access-token' || lk === 'token') { t = h[k]; break; }
}
if (!t) $done({});
const k = 'wopan_access_token_v2';
if ($persistentStore.read(k) !== t) {
  $persistentStore.write(t, k);
  console.log('WoPan accessToken: ' + t);
  $notification.post('WoPan accessToken 已更新', '去 Surge 首页日志里长按复制', t);
}
$done({});
