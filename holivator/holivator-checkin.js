const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const refreshToken = $persistentStore.read("holivator_refresh_token");
if (!refreshToken) {
  $notification.post("Holivator 签到", "未找到 refresh_token", "打开一次 Holivator 小程序后重试");
  $done();
  return;
}
$httpClient.post({
  url: "https://holivator.de/api/v1/auth/refresh",
  headers: { "Content-Type": "application/json", "User-Agent": UA, "Origin": "https://holivator.de" },
  body: JSON.stringify({ refresh_token: refreshToken })
}, function (error, response, data) {
  if (error) {
    $notification.post("Holivator 签到", "刷新 token 失败", String(error).slice(0, 200));
    $done();
    return;
  }
  let res = null;
  try { res = JSON.parse(data); } catch (e) { res = null; }
  if (!res || res.code !== 0 || !res.data || !res.data.access_token) {
    $notification.post("Holivator 签到", "刷新 token 失败", "打开一次 Holivator 小程序后重试");
    $done();
    return;
  }
  const accessToken = res.data.access_token;
  if (res.data.refresh_token) {
    $persistentStore.write(res.data.refresh_token, "holivator_refresh_token");
  }
  $persistentStore.write(accessToken, "holivator_access_token");
  $httpClient.post({
    url: "https://holivator.de/api/v1/user/checkin",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": UA,
      "Origin": "https://holivator.de",
      "Referer": "https://holivator.de/miniapp",
      "Authorization": "Bearer " + accessToken
    },
    body: ""
  }, function (error2, response2, data2) {
    if (error2) {
      $notification.post("Holivator 签到", "签到请求失败", String(error2).slice(0, 200));
      $done();
      return;
    }
    let r2 = null;
    try { r2 = JSON.parse(data2); } catch (e) { r2 = null; }
    if (r2 && r2.code === 0 && r2.data) {
      $notification.post("Holivator 签到成功", "积分 +" + r2.data.points_awarded + "，连续 " + r2.data.streak + " 天", "");
    } else {
      $notification.post("Holivator 签到", "签到失败", data2 ? String(data2).slice(0, 200) : "未知错误");
    }
    $done();
  });
});
