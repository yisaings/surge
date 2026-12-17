var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/24A446 Safari/604.1";
var SITES = [
  { name: "vpsnat", base: "https://www.vpsnat.com", key: "vpsnat_token" },
  { name: "vpsnat AI", base: "https://ai.vpsnat.com", key: "vpsnat_ai_token" }
];

function notify(title, sub, body) {
  $notification.post(title, sub, body);
  console.log(title + " " + sub + " " + body);
}

function headers(site, token) {
  return {
    "Authorization": token,
    "Accept": "application/json, text/plain, */*",
    "Accept-Encoding": "gzip",
    "User-Agent": UA,
    "Referer": site.base + "/",
    "Origin": site.base
  };
}

function parse(data) {
  try { return JSON.parse(data); } catch (e) { return null; }
}

function checkinMain(site, token, done) {
  $httpClient.get({ url: site.base + "/api/checkin/status", headers: headers(site, token) }, function (err, resp, data) {
    if (err) return done("查询状态失败 " + String(err));
    var status = parse(data);
    if (status && status.hasCheckedIn) return done("今日已签到");
    $httpClient.post({ url: site.base + "/api/checkin/checkin", headers: headers(site, token), body: "" }, function (err2, resp2, data2) {
      if (err2) return done("签到失败 " + String(err2));
      var result = parse(data2);
      if (result && result.message === "Check-in successful") return done("签到成功 +" + (result.bonusPoints || 0) + " 积分");
      if (resp2 && resp2.status === 401) return done("token失效，请重新登录网站获取token");
      done("签到结果未知 " + String(data2).slice(0, 200));
    });
  });
}

function checkinAI(site, token, done) {
  var url = site.base + "/api/v1/checkin/overview?timezone=Asia%2FShanghai";
  $httpClient.get({ url: url, headers: headers(site, token) }, function (err, resp, data) {
    if (err) return done("查询状态失败 " + String(err));
    if (resp && resp.status === 401) return done("token失效，请重新登录网站获取token");
    var overview = parse(data);
    var summary = overview && overview.data && overview.data.summary;
    if (summary && summary.checked_in_today) return done("今日已签到，余额 " + (overview.data.balance !== undefined ? overview.data.balance : ""));
    $httpClient.post({ url: site.base + "/api/v1/checkin", headers: headers(site, token), body: "" }, function (err2, resp2, data2) {
      if (err2) return done("签到失败 " + String(err2));
      var result = parse(data2);
      if (result && result.code === 0 && result.data) {
        return done("签到成功 +" + result.data.total_reward + "，余额 " + result.data.new_balance);
      }
      if (resp2 && resp2.status === 401) return done("token失效，请重新登录网站获取token");
      done("签到结果未知 " + String(data2).slice(0, 200));
    });
  });
}

if (typeof $request !== "undefined" && $request.headers) {
  var url = $request.url || "";
  var auth = $request.headers["Authorization"] || $request.headers["authorization"] || "";
  if (auth) {
    for (var i = 0; i < SITES.length; i++) {
      if (url.indexOf(SITES[i].base + "/api/") === 0) {
        if ($persistentStore.read(SITES[i].key) !== auth) {
          $persistentStore.write(auth, SITES[i].key);
          notify(SITES[i].name, "更新token成功!", "");
        }
        break;
      }
    }
  }
  $done({});
} else {
  var results = [];
  var index = 0;
  var runNext = function () {
    if (index >= SITES.length) {
      notify("vpsnat签到", results.join("；"), "");
      $done();
      return;
    }
    var site = SITES[index++];
    var token = $persistentStore.read(site.key);
    if (!token) {
      results.push(site.name + " 未获取到token");
      runNext();
      return;
    }
    var fn = site.base.indexOf("ai.") > -1 ? checkinAI : checkinMain;
    fn(site, token, function (msg) {
      results.push(site.name + " " + msg);
      runNext();
    });
  };
  runNext();
}
