var CK_KEY = "115_points_sign_cookie";
var BODY_KEY = "115_points_sign_body";
var URL_SIGN = "https://proapi.115.com/ios/2.0/user/points_sign";
var UA = "Mozilla/5.0; Darwin/10.0; UDown/39.2.3";

function notify(title, sub, body) {
  $notification.post(title, sub, body);
  console.log(title + " " + sub + " " + body);
}

if (typeof $request !== "undefined" && $request.method === "POST") {
  var cookie = $request.headers["Cookie"] || $request.headers["cookie"] || "";
  var body = $request.body || "";
  if (cookie && body) {
    $persistentStore.write(cookie, CK_KEY);
    $persistentStore.write(body, BODY_KEY);
    notify("115签到", "凭证已保存", "之后每天自动签到");
  } else {
    notify("115签到", "凭证抓取失败", "headers=" + Object.keys($request.headers).join(",") + " body长度=" + body.length);
  }
  $done({});
} else {
  var cookie2 = $persistentStore.read(CK_KEY);
  var body2 = $persistentStore.read(BODY_KEY);
  if (!cookie2 || !body2) {
    notify("115签到", "签到失败：未获取凭证", "请打开115手动签到一次抓凭证");
    $done();
  } else {
    $httpClient.post({
      url: URL_SIGN,
      headers: {
        "Cookie": cookie2,
        "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
        "User-Agent": UA,
        "Accept": "*/*"
      },
      body: body2
    }, function (err, resp, data) {
      if (err) {
        notify("115签到", "签到失败：网络错误", String(err));
        return $done();
      }
      var status = resp ? resp.status : 0;
      var result = null;
      try { result = JSON.parse(data); } catch (e) {}
      if (result && result.state && result.data) {
        notify("115签到", "签到成功", "+" + result.data.points_num + "积分，连签" + result.data.continuous_day + "天");
      } else if (result && /已签|重复|already/i.test(result.message || "")) {
        notify("115签到", "今日已签到", result.message);
      } else if (result) {
        notify("115签到", "签到失败：凭证可能失效", "code=" + result.code + " " + (result.message || "") + "，请打开115手动签到一次重新抓凭证");
      } else {
        notify("115签到", "签到失败：响应异常", "HTTP " + status + " " + String(data).slice(0, 150));
      }
      $done();
    });
  }
}
