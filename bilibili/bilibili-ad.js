const arg = {};
(typeof $argument !== "undefined" ? $argument : "").split("&").forEach(p => { const [k, v] = p.split("="); if (k) arg[k] = v; });
const saved = (() => { try { return JSON.parse((typeof $persistentStore !== "undefined" ? $persistentStore.read("yisaBiliSw") : null) || "{}"); } catch (e) { return {}; } })();
const hide = (k, def) => saved[k] !== undefined ? saved[k] : (arg[k] === undefined ? def : arg[k] === "true");
const MINE = {
  mine_vip: null, mine_creative: "创作中心", mine_service: "我的服务", mine_more: "更多服务",
  mine_miniapp: "在用小程序", mine_course: "我的课程", mine_freeflow: "看视频免流量", mine_dress: "个性装扮",
  mine_wallet: "我的钱包", mine_game: "游戏中心", mine_mallorder: "会员购订单", mine_live: "我的直播",
  mine_bihuo: "必火推广", mine_community: "社区中心", mine_workshop: "工房", mine_energy: "能量加油站", mine_report: "年度报告"
};
function processBili(url, body) {
  try {
    const j = JSON.parse(body);
    if (url.includes('/x/v2/splash/')) {
      if (hide("home_splash", true) && j.data) { j.data.list = []; j.data.show = []; j.data.event_list = []; }
      return JSON.stringify(j);
    }
    if (url.includes('/x/v2/feed/index')) {
      if (hide("home_banner", true) && j.data && Array.isArray(j.data.items)) {
        j.data.items = j.data.items.filter(it => !(it.card_type && (it.card_type.indexOf('banner') !== -1 || it.card_type.indexOf('ad') !== -1)) && !it.ad_info);
      }
      return JSON.stringify(j);
    }
    if (url.includes('/x/resource/show/tab')) {
      if (j.data) {
        if (hide("home_game", true) && Array.isArray(j.data.top)) j.data.top = j.data.top.filter(x => x.name !== '游戏中心');
        if (hide("home_mall", true) && Array.isArray(j.data.bottom)) j.data.bottom = j.data.bottom.filter(x => x.name !== '会员购');
        if (hide("home_publish", true) && Array.isArray(j.data.bottom)) j.data.bottom = j.data.bottom.filter(x => x.name !== '发布');
        if (hide("home_live", false) && Array.isArray(j.data.tab)) j.data.tab = j.data.tab.filter(x => x.name !== '直播');
        if (hide("home_hot", false) && Array.isArray(j.data.tab)) j.data.tab = j.data.tab.filter(x => x.name !== '热门');
      }
      return JSON.stringify(j);
    }
    if (url.includes('/x/v2/account/mine')) {
      if (j.data) {
        if (hide("mine_vip", false)) { delete j.data.modular_vip_section; delete j.data.vip_section; }
        if (Array.isArray(j.data.sections_v2)) {
          j.data.sections_v2 = j.data.sections_v2.filter(s => {
            for (const k in MINE) if (MINE[k] === s.title && hide(k, false)) return false;
            return true;
          });
          j.data.sections_v2.forEach(s => {
            if (Array.isArray(s.items)) s.items = s.items.filter(it => {
              for (const k in MINE) if (MINE[k] === it.title && hide(k, false)) return false;
              return true;
            });
          });
        }
      }
        const more = (j.data.sections_v2 || []).find(s => s.title === '更多服务') || (j.data.sections_v2 || [])[0];
        if (more && Array.isArray(more.items) && !more.items.some(i => i.title === '精简开关')) {
          const idx = more.items.findIndex(i => i.title === '设置');
          more.items.splice(idx < 0 ? more.items.length : idx + 1, 0, { id: 129515499, title: '精简开关', icon: 'http://i0.hdslb.com/bfs/archive/7ca840cf1d887a45ee1ef441ab57845bf26ef5fa.png', uri: 'bilibili://web/general?url=' + encodeURIComponent('https://app.bilibili.com/settings/yisa'), common_op_item: {} });
        }
      return JSON.stringify(j);
    }
    if (url.includes('/x/push/popup/setting')) {
      if (hide("home_popup", true) && j.data) j.data = {};
      return JSON.stringify(j);
    }
  } catch (e) {}
  return body;
}
const LABELS = { home_splash:'开屏', home_banner:'首页大图', home_game:'右上游戏图标', home_mall:'底栏会员购', home_publish:'底栏发布加号', home_live:'顶栏直播', home_hot:'顶栏热门', home_popup:'推送弹窗', mine_vip:'大会员横幅', mine_creative:'创作中心整区', mine_service:'我的服务整区', mine_more:'更多服务整区', mine_miniapp:'在用小程序', mine_course:'我的课程', mine_freeflow:'看视频免流量', mine_dress:'个性装扮', mine_wallet:'我的钱包', mine_game:'游戏中心', mine_mallorder:'会员购订单', mine_live:'我的直播', mine_bihuo:'必火推广', mine_community:'社区中心', mine_workshop:'工房', mine_energy:'能量加油站', mine_report:'年度报告' };
const DEF = { home_splash:true, home_banner:true, home_game:true, home_mall:true, home_popup:true };
function settingsPage() {
  const row = k => '<label style="display:flex;justify-content:space-between;padding:14px 4px;border-bottom:1px solid #333"><span>' + LABELS[k] + '</span><input type="checkbox" data-k="' + k + '"' + (hide(k, !!DEF[k]) ? ' checked' : '') + ' style="width:22px;height:22px"></label>';
  const home = Object.keys(LABELS).filter(k => k.indexOf('home_') === 0).map(row).join('');
  const mine = Object.keys(LABELS).filter(k => k.indexOf('mine_') === 0).map(row).join('');
  return '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#111;color:#eee;font-family:-apple-system;padding:16px"><h3>精简开关（勾选=隐藏）</h3><h4>首页</h4>' + home + '<h4>我的页</h4>' + mine + '<script>document.querySelectorAll("input").forEach(function(c){c.onchange=function(){var o={};document.querySelectorAll("input").forEach(function(x){o[x.dataset.k]=x.checked});fetch(location.href,{method:"POST",body:JSON.stringify(o)}).then(function(){})}})<\/script></body>';
}
if (typeof $request !== 'undefined' && $request.url.includes('settings/yisa')) {
  if ($request.method === 'POST') {
    try { $persistentStore.write($request.body || '{}', 'yisaBiliSw'); } catch (e) {}
    $done({ response: { status: 200, headers: { 'Content-Type': 'application/json' }, body: '{"ok":true}' } });
  } else {
    $done({ response: { status: 200, headers: { 'Content-Type': 'text/html;charset=utf-8' }, body: settingsPage() } });
  }
} else if (typeof $request !== 'undefined' && typeof $done === 'function') {
  try { $done({ body: processBili($request.url, $response.body) }); } catch (e) { $done({}); }
}
