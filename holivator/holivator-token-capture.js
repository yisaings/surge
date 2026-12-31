const body = JSON.parse($response.body);
let saved = false;
if (body && body.code === 0 && body.data) {
  if (body.data.access_token) {
    $persistentStore.write(body.data.access_token, "holivator_access_token");
    saved = true;
  }
  if (body.data.refresh_token) {
    $persistentStore.write(body.data.refresh_token, "holivator_refresh_token");
    $persistentStore.write(String(Date.now()), "holivator_token_saved_at");
    saved = true;
  }
}
if (saved) {
  $notification.post("Holivator", "token 已保存", "自动签到可用，凭证 7 天有效，签到通知会提醒剩余天数");
  console.log("Holivator token saved");
}
$done({});
