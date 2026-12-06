const h = $request.headers || {};
let t = '';
for (const k in h) {
  const lk = k.toLowerCase();
  if (lk === 'accesstoken' || lk === 'access-token' || lk === 'x-yp-access-token' || lk === 'token') { t = h[k]; break; }
}
if (!t) $done({});
const k = 'wopan_access_token';
if ($persistentStore.read(k) !== t) {
  $persistentStore.write(t, k);
  $notification.post('WoPan accessToken 已更新', '', t);
}
$done({});
