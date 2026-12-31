const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const DAY = 86400000;
const savedAt = Number($persistentStore.read("holivator_token_saved_at") || 0);
function expiryText() {
  if (!savedAt) return "";
  const left = 7 - (Date.now() - savedAt) / DAY;
  if (left <= 0) return "凭证已过期，去 portal 重新登录抓凭证";
  if (left <= 1) return "凭证剩不到 1 天，今天去 portal 重新登录抓凭证";
  return "凭证剩约 " + Math.ceil(left) + " 天";
}
function notify(title, sub) {
  const tail = expiryText();
  $notification.post(title, sub, tail);
  console.log(title + " " + sub + " " + tail);
  $done();
}
const refreshToken = $persistentStore.read("holivator_refresh_token");
if (!refreshToken) {
  notify("Holivator 签到", "未找到凭证，去 portal 重新登录抓凭证");
} else {
  $httpClient.post({
    url: "https://holivator.de/api/v1/auth/refresh",
    headers: { "Content-Type": "application/json", "User-Agent": UA, "Origin": "https://holivator.de" },
    body: JSON.stringify({ refresh_token: refreshToken })
  }, function (error, response, data) {
    if (error) {
      notify("Holivator 签到", "刷新 token 失败：" + String(error).slice(0, 120));
      return;
    }
    let res = null;
    try { res = JSON.parse(data); } catch (e) { res = null; }
    if (!res || res.code !== 0 || !res.data || !res.data.access_token) {
      notify("Holivator 签到", "凭证已过期（7 天有效期），去 portal 重新登录抓凭证");
      return;
    }
    const accessToken = res.data.access_token;
    if (res.data.refresh_token && res.data.refresh_token !== refreshToken) {
      $persistentStore.write(res.data.refresh_token, "holivator_refresh_token");
      $persistentStore.write(String(Date.now()), "holivator_token_saved_at");
    }
    $persistentStore.write(accessToken, "holivator_access_token");
    const headers = {
      "Content-Type": "application/json",
      "User-Agent": UA,
      "Origin": "https://holivator.de",
      "Referer": "https://holivator.de/portal",
      "Authorization": "Bearer " + accessToken
    };
    $httpClient.post({
      url: "https://holivator.de/api/v1/user/checkin",
      headers: headers,
      body: ""
    }, function (error2, response2, data2) {
      let head = "";
      if (error2) {
        head = "签到请求失败：" + String(error2).slice(0, 120);
      } else {
        let r2 = null;
        try { r2 = JSON.parse(data2); } catch (e) { r2 = null; }
        if (r2 && r2.code === 0 && r2.data) {
          head = "签到成功，积分 +" + r2.data.points_awarded + "，连续 " + r2.data.streak + " 天";
        } else if (r2 && r2.data && r2.data.code === "CHECKIN_DUPLICATE") {
          head = "今日已签到";
        } else {
          head = "签到失败：" + (data2 ? String(data2).slice(0, 120) : "未知错误");
        }
      }
      $httpClient.get({
        url: "https://holivator.de/api/v1/user/credits/balance",
        headers: headers
      }, function (error3, response3, data3) {
        let bal = "余额获取失败";
        if (!error3) {
          let r3 = null;
          try { r3 = JSON.parse(data3); } catch (e) { r3 = null; }
          if (r3 && r3.code === 0 && r3.data && r3.data.balance !== undefined) {
            bal = "余额 " + r3.data.balance;
            if (Number(r3.data.frozen_balance) > 0) bal += "（冻结 " + r3.data.frozen_balance + "）";
          }
        }
        notify("Holivator 签到", head + "，" + bal);
      });
    });
  });
}
