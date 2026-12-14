var CK_KEY = "vpsnat_token";
var BASE = "https://www.vpsnat.com";
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/24A446 Safari/604.1";

function notify(title, sub, body) {
  $notification.post(title, sub, body);
  console.log(title + " " + sub + " " + body);
}

function headers(token) {
  return {
    "Authorization": token,
    "Accept": "application/json, text/plain, */*",
    "Accept-Encoding": "gzip",
    "User-Agent": UA,
    "Referer": BASE + "/",
    "Origin": BASE
  };
}

if (typeof $request !== "undefined" && $request.headers) {
  var auth = $request.headers["Authorization"] || $request.headers["authorization"] || "";
  if (auth) {
    var old = $persistentStore.read(CK_KEY);
    if (old !== auth) {
      $persistentStore.write(auth, CK_KEY);
      notify("vpsnat", "更新token成功!", "");
    }
  }
  $done({});
} else {
  var token = $persistentStore.read(CK_KEY);
  if (!token) {
    notify("vpsnat签到", "未获取到token", "请先登录网站打开任意页面获取token");
    $done();
  } else {
    $httpClient.get({ url: BASE + "/api/checkin/status", headers: headers(token) }, function (err, resp, data) {
      if (err) {
        notify("vpsnat签到", "查询状态失败", String(err));
        $done();
        return;
      }
      var status = null;
      try { status = JSON.parse(data); } catch (e) {}
      if (status && status.hasCheckedIn) {
        notify("vpsnat签到", "今日已签到", "");
        $done();
        return;
      }
      $httpClient.post({ url: BASE + "/api/checkin/checkin", headers: headers(token), body: "" }, function (err2, resp2, data2) {
        if (err2) {
          notify("vpsnat签到", "签到失败", String(err2));
          $done();
          return;
        }
        var result = null;
        try { result = JSON.parse(data2); } catch (e2) {}
        if (result && result.message === "Check-in successful") {
          notify("vpsnat签到", "签到成功", "+" + (result.bonusPoints || 0) + " 积分");
        } else if (resp2 && resp2.status === 401) {
          notify("vpsnat签到", "token失效", "请重新登录网站获取token");
        } else {
          notify("vpsnat签到", "签到结果未知", String(data2).slice(0, 200));
        }
        $done();
      });
    });
  }
}
