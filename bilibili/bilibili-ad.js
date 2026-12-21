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
      if (j.data && Array.isArray(j.data.items)) {
        j.data.items = j.data.items.filter(it => { const ct = it.card_type || ''; if (hide("home_banner", true) && (ct.indexOf('banner') !== -1 || ct.indexOf('ad') !== -1 || ct.indexOf('large') !== -1)) return false; if (it.ad_info) return false; if (hide("home_banner", true) && (it.goto === 'banner' || it.goto === 'ad')) return false; if (hide("home_feed_live", true) && (it.goto === 'live' || ct.indexOf('live') !== -1)) return false; return true; });
      }
      if (hide("home_banner", true) && j.data) { delete j.data.banner; delete j.data.banners; }
      return JSON.stringify(j);
    }
    if (url.includes('/x/resource/show/tab')) {
      if (j.data) {
        if (hide("home_game", true) && Array.isArray(j.data.top)) j.data.top = j.data.top.filter(x => x.name !== '游戏中心');
        if (hide("home_mall", true) && Array.isArray(j.data.bottom)) j.data.bottom = j.data.bottom.filter(x => x.name !== '会员购');
        if (hide("home_publish", true) && Array.isArray(j.data.bottom)) j.data.bottom = j.data.bottom.filter(x => x.name !== '发布');
        if (hide("home_live", false) && Array.isArray(j.data.tab)) j.data.tab = j.data.tab.filter(x => x.name !== '直播');
        if (hide("home_hot", false) && Array.isArray(j.data.tab)) j.data.tab = j.data.tab.filter(x => x.name !== '热门');
        const TABSW = { home_tab_anime: '动画', home_tab_movie: '影视', home_tab_gala: '跨年晚会', home_tab_new: '新征程' };
        for (const k in TABSW) if (hide(k, false) && Array.isArray(j.data.tab)) j.data.tab = j.data.tab.filter(x => x.name !== TABSW[k]);
        if (hide("home_tab_other", false) && Array.isArray(j.data.tab)) j.data.tab = j.data.tab.filter(x => ['推荐','直播','热门','动画','影视'].indexOf(x.name) !== -1);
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
          more.items.splice(idx < 0 ? more.items.length : idx + 1, 0, { id: 129515499, title: '精简开关', icon: 'https://raw.githubusercontent.com/yisaings/surge/main/bilibili/icon-wrench.png', uri: 'bilibili://web/general?url=' + encodeURIComponent('https://app.bilibili.com/settings/yisa'), common_op_item: {} });
          more.items.splice((idx < 0 ? more.items.length : idx + 1) + 1, 0, { id: 129515500, title: '茧房开关', icon: 'https://raw.githubusercontent.com/yisaings/surge/main/bilibili/icon-target.png', uri: 'bilibili://web/general?url=' + encodeURIComponent('https://app.bilibili.com/settings/jianfang'), common_op_item: {} });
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
const LABELS = { home_splash:'开屏', home_banner:'首页大图', home_game:'右上游戏图标', home_mall:'底栏会员购', home_publish:'底栏发布加号', home_live:'顶栏直播', home_hot:'顶栏热门', home_popup:'推送弹窗', home_feed_live:'首页直播推送', home_tab_anime:'顶栏动画', home_tab_movie:'顶栏影视', home_tab_gala:'顶栏跨年晚会', home_tab_new:'顶栏新征程', home_tab_other:'顶栏其他分区', mine_vip:'大会员横幅', mine_creative:'创作中心整区', mine_service:'我的服务整区', mine_more:'更多服务整区', mine_miniapp:'在用小程序', mine_course:'我的课程', mine_freeflow:'看视频免流量', mine_dress:'个性装扮', mine_wallet:'我的钱包', mine_game:'游戏中心', mine_mallorder:'会员购订单', mine_live:'我的直播', mine_bihuo:'必火推广', mine_community:'社区中心', mine_workshop:'工房', mine_energy:'能量加油站', mine_report:'年度报告' };
const DEF = { home_splash:true, home_banner:true, home_game:true, home_mall:true, home_popup:true, home_feed_live:true };
function settingsPage(onlyFj) {
  const row = k => '<div class="row"><div class="t">' + LABELS[k] + '<div class="s">隐藏' + LABELS[k] + '</div></div><label class="sw"><input type="checkbox" data-k="' + k + '"' + (hide(k, !!DEF[k]) ? ' checked' : '') + '><i></i></label></div>';
  const home = Object.keys(LABELS).filter(k => k.indexOf('home_') === 0).map(row).join('');
  const mine = Object.keys(LABELS).filter(k => k.indexOf('mine_') === 0).map(row).join('');
  const defs = JSON.stringify(DEF);
  return '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>'
    + '*{box-sizing:border-box}body{margin:0;background:#0f0f12;color:#f2f2f5;font-family:-apple-system,BlinkMacSystemFont;padding:18px 14px 40px}'
    + 'h2{text-align:center;font-size:18px;margin:4px 0 4px}.tip{text-align:center;color:#8e8e96;font-size:12px;margin-bottom:16px}'
    + '.btns{display:flex;gap:10px;margin-bottom:20px}.btns button{flex:1;background:#26262c;color:#f2f2f5;border:0;border-radius:12px;padding:13px 0;font-size:15px}'
    + '.btns button:active{background:#33333b}h4{color:#8e8e96;font-size:13px;font-weight:400;margin:18px 4px 8px}'
    + '.card{background:#1c1c21;border-radius:16px;padding:2px 16px}.row{display:flex;align-items:center;justify-content:space-between;padding:13px 0;border-bottom:1px solid #2a2a31}'
    + '.row:last-child{border-bottom:0}.t{font-size:16px}.s{color:#8e8e96;font-size:12px;margin-top:3px}'
    + '.sw{position:relative;width:52px;height:32px;flex:none}.sw input{opacity:0;width:0;height:0}.sw i{position:absolute;inset:0;background:#3a3a42;border-radius:32px;transition:.2s}'
    + '.sw i:before{content:"";position:absolute;width:28px;height:28px;left:2px;top:2px;background:#fff;border-radius:50%;transition:.2s}'
    + '.sw input:checked+i{background:#fb7299}.sw input:checked+i:before{transform:translateX(20px)}@media (prefers-color-scheme:light){body{background:#f2f2f7;color:#111}.card{background:#fff}.btns button{background:#fff;color:#111}.row{border-bottom-color:#e5e5ea}.s,.tip,h4{color:#8e8e93}.sw i{background:#e9e9eb}}</style>'
    + '<h2>精简开关</h2><div class="tip">修改后重启哔哩哔哩以确保全部生效</div>'
    + '<div class="btns"><button onclick="setAll(1)">一键勾选</button><button onclick="setAll(0)">全部取消</button><button onclick="setDef()">重置</button></div>'
    + '<h4>首页</h4><div class="card">' + home + '</div><h4>我的页</h4><div class="card">' + mine + '</div>'
    + '<h4>茧房推送</h4><div class="card"><div class="row"><div class="t">茧房<div class="s">按所选方式替换首页推送</div></div><label class="sw"><input type="checkbox" id="fj_on"' + (saved.fj_on === false ? '' : ' checked') + '><i></i></label></div>'
    + '<div class="row"><div class="t">推送方式</div><select id="fj_mode" style="font-size:15px;padding:8px;border-radius:10px;border:0;background:#26262c;color:inherit">'
    + [['popular','热门池'],['crossregion','跨分区'],['niche','冷门优质'],['weekly','每周必看'],['fresh','新号模式'],['upmaster','UP主画像']].map(m => '<option value="' + m[0] + '"' + ((saved.fj_mode || 'popular') === m[0] ? ' selected' : '') + '>' + m[1] + '</option>').join('')
    + '</select></div><div class="row"><div class="t">UP主名称<div class="s">推送方式选 UP主画像时生效</div></div><input id="fj_up" value="' + (saved.fj_up || '老番茄') + '" style="width:110px;font-size:15px;padding:8px;border-radius:10px;border:0;background:#26262c;color:inherit;text-align:right"></div></div>'
    + '<script>var DEF=' + defs + ';function save(){var o=JSON.parse(JSON.stringify(" + JSON.stringify(saved) + "));document.querySelectorAll("input[data-k]").forEach(function(x){o[x.dataset.k]=x.checked});o.fj_on=document.getElementById("fj_on").checked;o.fj_mode=document.getElementById("fj_mode").value;o.fj_up=document.getElementById("fj_up").value;fetch(location.href,{method:"POST",body:JSON.stringify(o)})}'
    + 'document.querySelectorAll("input,select").forEach(function(c){c.onchange=save});'
    + 'function setAll(v){document.querySelectorAll("input[data-k]").forEach(function(x){x.checked=!!v});save()}'
    + 'function setDef(){document.querySelectorAll("input[data-k]").forEach(function(x){x.checked=!!DEF[x.dataset.k]});save()}<\/script>';
}
if (typeof $request !== 'undefined' && ($request.url.includes('settings/yisa') || $request.url.includes('settings/jianfang'))) {
  if ($request.method === 'POST') {
    try { $persistentStore.write($request.body || '{}', 'yisaBiliSw'); } catch (e) {}
    $done({ response: { status: 200, headers: { 'Content-Type': 'application/json' }, body: '{"ok":true}' } });
  } else {
    $done({ response: { status: 200, headers: { 'Content-Type': 'text/html;charset=utf-8' }, body: settingsPage($request.url.includes('settings/jianfang')) } });
  }
} else if (typeof $request !== 'undefined' && typeof $done === 'function') {
  try { $done({ body: processBili($request.url, $response.body) }); } catch (e) { $done({}); }
}
