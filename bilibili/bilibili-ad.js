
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
        j.data.items = j.data.items.filter(it => { const ct = it.card_type || ''; const cg = it.card_goto || ''; if (hide("home_banner", true) && (ct.indexOf('banner') !== -1 || ct.indexOf('ad') !== -1 || ct.indexOf('large') !== -1)) return false; if (it.ad_info || it.banner_item) return false; if (hide("home_banner", true) && ct === 'small_cover_v10' && cg === 'game') return false; if (hide("home_feed_vertical", true) && it.goto === 'vertical_av') return false; if (hide("home_banner", true) && (ct.indexOf('cm_') === 0 || cg.indexOf('ad_') === 0 || it.is_ad === true || it.is_ad === 1 || it.is_ad === '1' || ['vertical_ad_av','vertical_ad_picture','vertical_ad_live','vertical_pgc'].indexOf(cg) !== -1)) return false; if (hide("home_banner", true) && (it.goto === 'banner' || it.goto === 'ad')) return false; if (hide("home_feed_live", true) && (it.goto === 'live' || ct.indexOf('live') !== -1)) return false; return true; });
      }
      if (hide("home_banner", true) && j.data) { delete j.data.banner; delete j.data.banners; }
      return JSON.stringify(j);
    }
    if (url.includes('/search/') && hide("home_search_hot", true) && j.data) {
      if (Array.isArray(j.data)) j.data = j.data.filter(x => x.type !== 'trending');
      else ['list','trending','hotword','hot_word','square','default'].forEach(k => { if (Array.isArray(j.data[k])) j.data[k] = []; });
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
    if (url.includes('/xlive/app-interface/v2/index/feed') && j.data && Array.isArray(j.data.card_list)) {
      const ex = v => v === true || v === 1 || v === '1';
      j.data.card_list = j.data.card_list.filter(c => {
        if (!c || typeof c !== 'object') return true;
        if (c.card_type === 'banner_v2') return !hide("live_banner", true);
        if (c.card_type === 'activity_card_v1') return !hide("live_banner", true);
        const sm = c.card_data && c.card_data.small_card_v1;
        if (sm && (ex(sm.is_ad) || ex(sm.show_ad_icon))) return false;
        const ac = sm && sm.ad_transparent_content;
        if (typeof ac === 'string' && /\S/.test(ac)) return false;
        if (ac && typeof ac === 'object' && Object.keys(ac).length) return false;
        return true;
      });
      return JSON.stringify(j);
    }
    if (url.includes('/pgc/page/') && hide("pgc_promo", true) && j.result && Array.isArray(j.result.modules)) {
      j.result.modules = j.result.modules.map(m => {
        if (!m || typeof m.style !== 'string' || !Array.isArray(m.items)) return m;
        if (m.style.indexOf('banner') === 0) m.items = m.items.filter(i => i && typeof i.link === 'string' && i.link.indexOf('play') !== -1);
        else if (m.style.indexOf('function') === 0) m.items = m.items.filter(i => i && typeof i.blink === 'string' && i.blink.indexOf('bilibili') === 0);
        else if ([241,1283,1284,1441].indexOf(m.module_id) !== -1 || m.style.indexOf('tip') === 0) m.items = [];
        return m;
      });
      return JSON.stringify(j);
    }
    if ((url.includes('/topic_svr/v1/topic_svr') && hide("dyn_hot_topic", true)) || (url.includes('/dynamic_svr/v1/dynamic_svr/mix_uplist') && hide("dyn_most_visited", false))) return '{}';
    if (url.includes('/x/push/popup/setting')) {
      if (hide("home_popup", true) && j.data) j.data = {};
      return JSON.stringify(j);
    }
  } catch (e) {}
  return body;
}
const LABELS = { home_splash:'开屏', home_banner:'首页大图', home_game:'右上游戏图标', home_mall:'底栏会员购', home_publish:'底栏发布加号', home_live:'顶栏直播', home_hot:'顶栏热门', home_popup:'推送弹窗', home_feed_live:'首页直播推送', home_feed_bangumi:'首页动漫影视纪录片', home_feed_vertical:'首页竖屏视频', home_search_hot:'搜索热词/热搜', home_tab_anime:'顶栏动画', home_tab_movie:'顶栏影视', home_tab_gala:'顶栏跨年晚会', home_tab_new:'顶栏新征程', home_tab_other:'顶栏其他分区', mine_vip:'大会员横幅', mine_creative:'创作中心整区', mine_service:'我的服务整区', mine_more:'更多服务整区', mine_miniapp:'在用小程序', mine_course:'我的课程', mine_freeflow:'看视频免流量', mine_dress:'个性装扮', mine_wallet:'我的钱包', mine_game:'游戏中心', mine_mallorder:'会员购订单', mine_live:'我的直播', mine_bihuo:'必火推广', mine_community:'社区中心', mine_workshop:'工房', mine_energy:'能量加油站', mine_report:'年度报告', play_end_ad:'播放结束页广告', dyn_ad:'关注页动态广告', dyn_hot_topic:'关注页热门话题', dyn_most_visited:'关注页最常访问', search_game:'搜索结果游戏推广', search_related:'搜索结果相关搜索', dm_command:'交互式弹幕', reply_ad:'评论区广告', live_banner:'直播页轮播图', live_quality:'直播强制最高画质', pgc_promo:'番剧页推广模块', bg_play:'后台播放限制', cdn_opt:'CDN优化' };
const DEF = { home_splash:true, home_banner:true, home_game:true, home_mall:true, home_popup:true, home_feed_live:true, home_feed_bangumi:true, home_feed_vertical:true, home_search_hot:true };
function settingsPage(onlyFj) {
  const row = k => '<div class="row"><div class="t">' + LABELS[k] + '<div class="s">隐藏' + LABELS[k] + '</div></div><label class="sw"><input type="checkbox" data-k="' + k + '"' + (hide(k, !!DEF[k]) ? ' checked' : '') + '><i></i></label></div>';
  const home = Object.keys(LABELS).filter(k => k.indexOf('home_') === 0).map(row).join('');
  const mine = Object.keys(LABELS).filter(k => k.indexOf('mine_') === 0).map(row).join('');
  const other = Object.keys(LABELS).filter(k => k.indexOf('home_') !== 0 && k.indexOf('mine_') !== 0).map(row).join('');
  const defs = JSON.stringify(DEF);
  const fj = '<h4>茧房推送</h4><div class="card">'
    + '<div class="row"><div class="t">茧房<div class="s">打开后首页推送换成下面选的方式，不再按你的观看习惯推</div></div><label class="sw"><input type="checkbox" id="fj_on"' + (saved.fj_on === false ? '' : ' checked') + '><i></i></label></div>'
    + '<div class="row"><div class="t">推送方式<div class="s">热门池=全站热门；跨分区=各分区轮着来；冷门优质=播放少但质量好的；每周必看=官方周榜；新号模式=像新号一样探索；UP主画像=按某个UP主的风格推</div></div><select id="fj_mode" style="font-size:15px;padding:8px;border-radius:10px;border:0;background:#26262c;color:inherit;flex:none">'
    + [['popular','热门池'],['crossregion','跨分区'],['niche','冷门优质'],['weekly','每周必看'],['fresh','新号模式'],['upmaster','UP主画像']].map(m => '<option value="' + m[0] + '"' + ((saved.fj_mode || 'popular') === m[0] ? ' selected' : '') + '>' + m[1] + '</option>').join('')
    + '</select></div>'
    + '<div class="row"><div class="t">UP主名称<div class="s">只在推送方式选「UP主画像」时用：填一个UP主名字，首页就按他的视频风格推同类内容，其他方式不用填</div></div><input id="fj_up" value="' + (saved.fj_up || '') + '" style="width:110px;font-size:15px;padding:8px;border-radius:10px;border:0;background:#26262c;color:inherit;text-align:right;flex:none"></div></div>';
  return '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>'
    + '*{box-sizing:border-box}body{margin:0;background:#0f0f12;color:#f2f2f5;font-family:-apple-system,BlinkMacSystemFont;padding:18px 14px 40px}'
    + 'h2{text-align:center;font-size:18px;margin:4px 0 4px}.tip{text-align:center;color:#8e8e96;font-size:12px;margin-bottom:16px}'
    + '.btns{display:flex;gap:10px;margin-bottom:20px}.btns button{flex:1;background:#26262c;color:#f2f2f5;border:0;border-radius:12px;padding:13px 0;font-size:15px}'
    + 'h4{color:#8e8e96;font-size:13px;font-weight:400;margin:18px 4px 8px}'
    + '.card{background:#1c1c21;border-radius:16px;padding:2px 16px}.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid #2a2a31}'
    + '.row:last-child{border-bottom:0}.t{font-size:16px}.s{color:#8e8e96;font-size:12px;margin-top:3px;line-height:1.5}'
    + '.sw{position:relative;width:52px;height:32px;flex:none}.sw input{opacity:0;width:0;height:0}.sw i{position:absolute;inset:0;background:#3a3a42;border-radius:32px;transition:.2s}'
    + '.sw i:before{content:"";position:absolute;width:28px;height:28px;left:2px;top:2px;background:#fff;border-radius:50%;transition:.2s}'
    + '.sw input:checked+i{background:#fb7299}.sw input:checked+i:before{transform:translateX(20px)}'
    + '@media (prefers-color-scheme:light){body{background:#f2f2f7;color:#111}.card{background:#fff}.btns button{background:#fff;color:#111}.row{border-bottom-color:#e5e5ea}.s,.tip,h4{color:#8e8e93}.sw i{background:#e9e9eb}select,input{background:#f2f2f7!important}}</style>'
    + '<h2>' + (onlyFj ? '茧房开关' : '精简开关') + '</h2><div class="tip">修改后重启哔哩哔哩以确保全部生效</div>'
    + (onlyFj ? fj : '<div class="btns"><button onclick="setAll(1)">一键勾选</button><button onclick="setAll(0)">全部取消</button><button onclick="setDef()">重置</button></div><h4>首页</h4><div class="card">' + home + '</div><h4>我的页</h4><div class="card">' + mine + '</div><h4>播放与动态</h4><div class="card">' + other + '</div>')
    + '<script>var DEF=' + defs + ';function save(){var o=' + JSON.stringify(saved) + ';document.querySelectorAll("input[data-k]").forEach(function(x){o[x.dataset.k]=x.checked});var f=document.getElementById("fj_on");if(f){o.fj_on=f.checked;o.fj_mode=document.getElementById("fj_mode").value;o.fj_up=document.getElementById("fj_up").value}fetch(location.href,{method:"POST",body:JSON.stringify(o)})}'
    + 'document.querySelectorAll("input,select").forEach(function(c){c.onchange=save});'
    + 'function setAll(v){document.querySelectorAll("input[data-k]").forEach(function(x){x.checked=!!v});save()}'
    + 'function setDef(){document.querySelectorAll("input[data-k]").forEach(function(x){x.checked=!!DEF[x.dataset.k]});save()}<\/script>';
}
if (typeof $request !== 'undefined' && $request.url.includes('View/ViewEndPage')) {
  if (hide("play_end_ad", true)) $done({ response: { status: 200, headers: { 'Content-Type': 'application/grpc', 'Content-Length': '5', 'grpc-status': '0' }, body: new Uint8Array(5) } });
  else $done({});
} else if (typeof $request !== 'undefined' && $request.url.includes('/xlive/app-room/v2/index/getRoomPlayInfo')) {
  if (hide("live_quality", false) && /[?&]qn=/.test($request.url)) $done({ url: $request.url.replace(/([?&]qn=)[^&]*/, '$130000') });
  else $done({});
} else if (typeof $request !== 'undefined' && $request.url.includes('/x/v2/search/square')) {
  try { let o = JSON.parse($response.body); if (Array.isArray(o.data)) o.data = o.data.filter(x => x && x.type !== 'trending' && x.type !== 'recommend'); $done({ body: JSON.stringify(o) }); } catch (e) { $done({}); }
} else if (typeof $request !== 'undefined' && ($request.url.includes('settings/yisa') || $request.url.includes('settings/jianfang'))) {
  if ($request.method === 'POST') {
    try { $persistentStore.write($request.body || '{}', 'yisaBiliSw'); } catch (e) {}
    $done({ response: { status: 200, headers: { 'Content-Type': 'application/json' }, body: '{"ok":true}' } });
  } else {
    $done({ response: { status: 200, headers: { 'Content-Type': 'text/html;charset=utf-8' }, body: settingsPage($request.url.includes('settings/jianfang')) } });
  }
} else if (typeof $request !== 'undefined' && $request.url.includes('Search/DefaultWords')) {
  var hd2={};try{for(var k2 in $response.headers){if(k2.toLowerCase()!=='content-length')hd2[k2]=$response.headers[k2]}}catch(e){} $done({ body: new Uint8Array([0,0,0,0,0]).buffer, headers: hd2 });
} else if (typeof $request !== 'undefined' && $request.url.includes('/bilibili.')) {
  try {
    var raw = $response.body instanceof Uint8Array ? $response.body : new Uint8Array($response.body);
    if (raw && raw.length >= 5) {
      var frames = [], off = 0, bad = false;
      while (off < raw.length) {
        if (off + 5 > raw.length) { bad = true; break; }
        var flen = ((raw[off + 1] << 24) | (raw[off + 2] << 16) | (raw[off + 3] << 8) | raw[off + 4]) >>> 0;
        if (off + 5 + flen > raw.length) { bad = true; break; }
        frames.push({ flag: raw[off], data: raw.slice(off + 5, off + 5 + flen), orig: raw.slice(off, off + 5 + flen) });
        off += 5 + flen;
      }
      if (bad || !frames.length) $done({});
      else {
        var parts = [], changed = false;
        for (var fi = 0; fi < frames.length; fi++) {
          var payload = frames[fi].flag === 1 ? $utils.ungzip(frames[fi].data) : frames[fi].data;
          if (!(payload instanceof Uint8Array)) payload = new Uint8Array(payload);
          var out = grpcHandle($request.url, payload);
          if (out) {
            changed = true;
            var frame = new Uint8Array(5 + out.length); frame[0] = 0;
            frame[1] = (out.length >>> 24) & 255; frame[2] = (out.length >>> 16) & 255; frame[3] = (out.length >>> 8) & 255; frame[4] = out.length & 255;
            frame.set(out, 5);
            parts.push(frame);
          } else parts.push(frames[fi].orig);
        }
        if (changed) {
          var total = 0; parts.forEach(function (x) { total += x.length; });
          var joined = new Uint8Array(total), jo = 0;
          parts.forEach(function (x) { joined.set(x, jo); jo += x.length; });
          var hd = {}; for (var hk in $response.headers) { if (hk.toLowerCase() !== 'content-length' && hk.toLowerCase() !== 'content-encoding') hd[hk] = $response.headers[hk]; }
          $done({ body: joined, headers: hd });
        } else $done({});
      }
    } else $done({});
  } catch (e) { $done({}); }
} else if (typeof $request !== 'undefined' && typeof $done === 'function') {
  try {
    var _b = processBili($request.url, $response.body);
    if ($request.url.includes('/x/v2/feed/index') && saved.fj_on !== false) {
      Promise.resolve().then(function(){return fjMain(_b, $request.url)}).then(function (b2) { $done({ body: b2 }); }).catch(function () { $done({ body: _b }); });
    } else $done({ body: _b });
  } catch (e) { $done({}); }
}


function pbNum(f) { var i = 0, r = 0, sh = 0; while (i < f.raw.length) { var x = f.raw[i++]; if (sh === 0 && x < 128) { } r += (x & 127) * Math.pow(2, sh); sh += 7; if (x < 128) break; } return r; }
function pbFieldVal(f) { if (f.wt !== 0) return null; var b = f.raw, i = 0; while (i < b.length && b[i] >= 128) i++; i++; var r = 0, sh = 0; while (i < b.length) { var x = b[i++]; r += (x & 127) * Math.pow(2, sh); sh += 7; if (x < 128) break; } return r; }
function pbStr(b, no) { var f = pbFields(b).filter(function (x) { return x.fn === no && x.wt === 2; })[0]; if (!f) return null; try { return new TextDecoder().decode(pbVal(null, f)); } catch (e) { return null; } }
function pbHas(b, no) { return pbFields(b).some(function (x) { return x.fn === no; }); }
function pbType(b) { var f = pbFields(b).filter(function (x) { return x.fn === 1 && x.wt === 0; })[0]; return f ? pbFieldVal(f) : null; }
function pbDrop(b, nos) { return pbJoin(pbFields(b).filter(function (f) { return nos.indexOf(f.fn) === -1; }).map(function (f) { return f.raw; })); }
function pbEdit(b, no, fn) { return pbJoin(pbFields(b).map(function (f) { if (f.fn !== no || f.wt !== 2) return f.raw; var r = fn(pbVal(null, f)); return r === null ? new Uint8Array(0) : pbWrap(no, r); })); }
function pbFilterRep(b, no, keep) { return pbJoin(pbFields(b).filter(function (f) { return f.fn !== no || f.wt !== 2 || keep(pbVal(null, f)); }).map(function (f) { return f.raw; })); }
function pbMapRep(b, no, fn) { return pbJoin(pbFields(b).map(function (f) { return f.fn === no && f.wt === 2 ? pbWrap(no, fn(pbVal(null, f))) : f.raw; })); }
function isRelateAdNew(card) { var t = pbType(card); if (t === 4 || t === 5 || t === 11) return true; if (pbHas(card, 11)) return true; var bi = pbFields(card).filter(function (x) { return x.fn === 12 && x.wt === 2; })[0]; return !!bi && !!pbStr(pbVal(null, bi), 6); }
function isRelateAdOld(item) { var g = pbStr(item, 7); return g === 'cm' || g === 'game' || pbHas(item, 28) || !!pbStr(item, 32); }
function cdnRewriteUrl(u) {
  try {
    var url = new URL(u);
    var os = url.searchParams.get('os') || '';
    var bad = url.hostname.indexOf('mcdn') !== -1 || url.hostname === 'upos-sz-mirror14b.bilivideo.com' || ['mcdn','302ppio','bcache'].indexOf(os) !== -1 || /^\d+\.\d+\.\d+\.\d+$/.test(url.hostname) || url.hostname.indexOf('mountaintoys') !== -1;
    if (!bad) return u;
    url.protocol = 'http:'; url.port = ''; url.hostname = 'upos-sz-mirrorali.bilivideo.com';
    return url.href;
  } catch (e) { return u; }
}
function cdnPreloadUri(uri) {
  try {
    if (typeof uri !== 'string' || uri.indexOf('player_preload=') === -1) return uri;
    var url = new URL(uri);
    var pre = JSON.parse(url.searchParams.get('player_preload'));
    var lists = [];
    if (pre && pre.dash) { if (Array.isArray(pre.dash.video)) lists.push(pre.dash.video); if (Array.isArray(pre.dash.audio)) lists.push(pre.dash.audio); }
    lists.forEach(function (list) { list.forEach(function (r) { if (r && typeof r.base_url === 'string') { r.base_url = cdnRewriteUrl(r.base_url); if (Array.isArray(r.backup_url)) r.backup_url = r.backup_url.map(cdnRewriteUrl); } }); });
    url.searchParams.set('player_preload', JSON.stringify(pre));
    return url.href;
  } catch (e) { return uri; }
}
function cdnPreloadBytes(b, depth) {
  if (!depth) depth = 0;
  if (depth > 8) return b;
  var changed = false;
  var out = pbFields(b).map(function (f) {
    if (f.wt !== 2) return f.raw;
    var v = pbVal(null, f);
    var txt = null;
    try { txt = new TextDecoder().decode(v); } catch (e) {}
    if (txt && txt.indexOf('bilibili:') === 0 && txt.indexOf('player_preload=') !== -1) {
      var nu = cdnPreloadUri(txt);
      if (nu !== txt) { changed = true; return pbWrap(f.fn, new TextEncoder().encode(nu)); }
      return f.raw;
    }
    if (v.length > 2) { try { var sub = cdnPreloadBytes(v, depth + 1); if (sub !== v) { changed = true; return pbWrap(f.fn, sub); } } catch (e) {} }
    return f.raw;
  });
  return changed ? pbJoin(out) : b;
}
function cdnRes(b, baseNo, bakNo) {
  var fs = pbFields(b);
  var base = fs.filter(function (f) { return f.fn === baseNo && f.wt === 2; })[0];
  if (!base) return b;
  var urls = [new TextDecoder().decode(pbVal(null, base))].concat(fs.filter(function (f) { return f.fn === bakNo && f.wt === 2; }).map(function (f) { return new TextDecoder().decode(pbVal(null, f)); }));
  var fixed = urls.map(cdnRewriteUrl);
  if (fixed.every(function (u, i) { return u === urls[i]; })) return b;
  var parts = [], done = false;
  fs.forEach(function (f) {
    if (f.fn === baseNo || f.fn === bakNo) {
      if (!done) { parts.push(pbWrap(baseNo, new TextEncoder().encode(fixed[0]))); fixed.slice(1).forEach(function (u) { parts.push(pbWrap(bakNo, new TextEncoder().encode(u))); }); done = true; }
      return;
    }
    parts.push(f.raw);
  });
  return pbJoin(parts);
}
function cdnVod(b) {
  var out = pbMapRep(b, 5, function (stream) { return pbEdit(stream, 2, function (dash) { return cdnRes(dash, 1, 2); }); });
  out = pbMapRep(out, 6, function (item) { return cdnRes(item, 2, 3); });
  return out;
}
function bgPlayConf(conf) {
  var fs = pbFields(conf);
  var f1 = fs.filter(function (f) { return f.fn === 1 && f.wt === 0; })[0];
  var f2 = fs.filter(function (f) { return f.fn === 2 && f.wt === 0; })[0];
  if (f1 && pbFieldVal(f1) && !(f2 && pbFieldVal(f2))) return conf;
  return pbJoin(pbFields(pbDrop(conf, [1, 2, 3])).map(function (f) { return f.raw; }).concat([new Uint8Array([8, 1])]));
}
function commercialUrl(v) { return !!v && /b23\.tv\/(cm|mall)|cm\.bilibili\.com\/ad-showcase/i.test(v); }
function replyCommercial(r) {
  var c = pbFields(r).filter(function (f) { return f.fn === 12 && f.wt === 2; })[0];
  if (!c) return false;
  var cv = pbVal(null, c);
  if (commercialUrl(pbStr(cv, 1))) return true;
  return pbFields(cv).some(function (f) {
    if (f.fn !== 5 || f.wt !== 2) return false;
    var e = pbVal(null, f);
    if (commercialUrl(pbStr(e, 1))) return true;
    var link = pbFields(e).filter(function (x) { return x.fn === 2 && x.wt === 2; })[0];
    if (!link) return false;
    var lv = pbVal(null, link);
    return commercialUrl(pbStr(lv, 4)) || commercialUrl(pbStr(lv, 13));
  });
}
function cleanReplyBytes(r) {
  var out = pbEdit(r, 12, function (content) {
    return pbFilterRep(content, 5, function (e) {
      if (commercialUrl(pbStr(e, 1))) return false;
      var link = pbFields(e).filter(function (x) { return x.fn === 2 && x.wt === 2; })[0];
      if (!link) return true;
      var lv = pbVal(null, link);
      return !commercialUrl(pbStr(lv, 4)) && !commercialUrl(pbStr(lv, 13));
    });
  });
  return pbMapRep(out, 1, cleanReplyBytes);
}
function grpcHandle(url, b) {
  var cdn = hide("cdn_opt", false);
  if (url.includes('viewunite.v1.View/ViewProgress')) return pbEdit(b, 1, function (p) { return pbDrop(p, [1]); });
  if (url.endsWith('viewunite.v1.View/View')) { var v = filterView(b); return cdn ? cdnPreloadBytes(v) : v; }
  if (url.includes('viewunite.v1.View/RelatesFeed')) { var r1 = pbFilterRep(b, 1, function (i) { return !isRelateAdNew(i); }); return cdn ? cdnPreloadBytes(r1) : r1; }
  if (url.includes('viewunite.v1.View/AIRelateAsync')) {
    var r2 = pbDrop(b, [1]);
    r2 = pbEdit(r2, 2, function (list) { return pbMapRep(list, 1, function (card) { return pbType(card) === 28 && pbHas(card, 22) ? pbEdit(card, 22, function (rel) { return pbFilterRep(rel, 1, function (i) { return !isRelateAdNew(i); }); }) : card; }); });
    return cdn ? cdnPreloadBytes(r2) : r2;
  }
  if (url.endsWith('view.v1.View/View')) { var r3 = pbFilterRep(pbDrop(b, [30]), 10, function (i) { return !isRelateAdOld(i); }); return cdn ? cdnPreloadBytes(r3) : r3; }
  if (url.includes('view.v1.View/RelatesFeed') || url.includes('view.v1.View/PlayerRelates')) { var r4 = pbFilterRep(b, 1, function (i) { return !isRelateAdOld(i); }); return cdn ? cdnPreloadBytes(r4) : r4; }
  if (url.includes('dynamic.v2.Dynamic/Dyn')) {
    if (b.length > 524288) return null;
    if (url.includes('Personal')) return cdn ? cdnPreloadBytes(b) : null;
    var d = b;
    if (cdn) d = cdnPreloadBytes(d);
    if (hide("dyn_hot_topic", true)) d = pbDrop(d, [3]);
    if (hide("dyn_most_visited", false)) d = pbDrop(d, [2]);
    if (hide("dyn_ad", true)) d = pbEdit(d, 1, function (list) { return pbFilterRep(list, 1, function (i) { return pbType(i) !== 15; }); });
    return d;
  }
  if (url.includes('show.v1.Popular/Index') || url.includes('interface.v1.History/CursorV2')) return cdn ? cdnPreloadBytes(b) : null;
  if (url.includes('polymer.app.search.v1.Search/SearchAll')) {
    var s2 = pbFilterRep(b, 4, function (item) {
      if (pbHas(item, 25)) return false;
      var t = pbStr(item, 3);
      if (hide("search_game", true) && (pbHas(item, 11) || t === 'pedia_card_pic')) return false;
      if (hide("search_related", true) && t === 'related_search') return false;
      return true;
    });
    return cdn ? cdnPreloadBytes(s2) : s2;
  }
  if (url.includes('community.service.dm.v1.DM/DmView')) {
    var dm = pbDrop(b, [18]);
    if (hide("dm_command", true)) dm = pbMapRep(dm, 22, function (cmd) { return pbDrop(cmd, [1]); });
    return dm;
  }
  if (url.includes('main.community.reply.v1.Reply/MainList')) {
    if (!hide("reply_ad", true)) return null;
    var rp = pbFilterRep(pbDrop(b, [11]), 28, function (i) { return pbType(i) !== 3; });
    rp = pbMapRep(rp, 2, cleanReplyBytes);
    [14, 4, 5, 6].forEach(function (no) { rp = pbEdit(rp, no, function (one) { return replyCommercial(one) ? null : cleanReplyBytes(one); }); });
    return rp;
  }
  if (url.includes('main.community.reply.v1.Reply/DetailList')) return hide("reply_ad", true) ? pbEdit(b, 3, cleanReplyBytes) : null;
  if (url.includes('main.community.reply.v1.Reply/ReplyInfo')) return hide("reply_ad", true) ? pbEdit(b, 1, cleanReplyBytes) : null;
  if (url.includes('main.community.reply.v2.Reply/SubjectDescription')) return hide("reply_ad", true) ? pbEdit(b, 2, function (sub) { return pbEdit(sub, 7, function (list) { return pbFilterRep(list, 1, function (i) { var t = pbType(i); return t !== 5 && t !== 8; }); }); }) : null;
  if (url.includes('app.playurl.v1.PlayURL/PlayView')) {
    var pv = b;
    if (cdn) pv = pbEdit(pv, 1, cdnVod);
    if (hide("bg_play", false)) pv = pbEdit(pv, 5, function (arc) { return pbEdit(arc, 1, bgPlayConf); });
    return (cdn || hide("bg_play", false)) ? pv : null;
  }
  if (url.includes('playerunite.v1.Player/PlayViewUnite')) {
    var pu = pbEdit(b, 9, function (info) { return pbDrop(info, [2]); });
    pu = pbEdit(pu, 10, function (frag) { return pbFilterRep(frag, 1, function (item) { var info = pbFields(item).filter(function (f) { return f.fn === 1 && f.wt === 2; })[0]; if (!info) return true; var f3 = pbFields(pbVal(null, info)).filter(function (f) { return f.fn === 3 && f.wt === 0; })[0]; return !f3 || pbFieldVal(f3) !== 1; }); });
    if (cdn) pu = pbEdit(pu, 1, cdnVod);
    if (hide("bg_play", false)) pu = pbEdit(pu, 2, function (conf) { return pbMapRep(conf, 1, function (entry) { var f1 = pbFields(entry).filter(function (f) { return f.fn === 1 && f.wt === 0; })[0]; return f1 && pbFieldVal(f1) === 9 ? pbEdit(entry, 2, bgPlayConf) : entry; }); });
    return pu;
  }
  if (url.includes('pgc.gateway.player.v2.PlayURL/PlayView')) {
    var pg = pbEdit(b, 5, function (arc) { return pbDrop(arc, [8]); });
    pg = pbEdit(pg, 6, function (info) { return pbJoin(pbFields(info).map(function (f) { return f.fn === 3 && f.wt === 2 ? pbWrap(3, new Uint8Array(0)) : f.raw; })); });
    return pg;
  }
  return null;
}


let mode = 'popular';
let upmasterName = '';

if (typeof $argument !== 'undefined') {
    let modeMatch = $argument.match(/mode=([a-z]+)/);
    if (modeMatch) mode = modeMatch[1];
    let upMatch = $argument.match(/upmaster_name=([^&]+)/);
    if (upMatch) upmasterName = decodeURIComponent(upMatch[1]).trim();
}

try { var _sw = JSON.parse($persistentStore.read('yisaBiliSw') || '{}'); if (_sw.fj_on !== false) { if (_sw.fj_mode) mode = _sw.fj_mode; if (_sw.fj_up) upmasterName = _sw.fj_up; } } catch (e) {}
function safeParse(s, d) {
    try {
        var v = JSON.parse(s);
        return Array.isArray(v) ? v : d;
    } catch (e) {
        return d;
    }
}

let lastConfig = $persistentStore.read('fj_last_config') || '';
let currentConfig = `${mode}_${upmasterName}`;
let videoPool = [];

if (lastConfig !== currentConfig) {
    $persistentStore.write(currentConfig, 'fj_last_config');
    $persistentStore.write('[]', 'fj_video_pool');
} else {
    videoPool = safeParse($persistentStore.read('fj_video_pool'), []);
}

let shownBvidsCache = safeParse($persistentStore.read('fj_shown_bvids'), []);
let shownBvids = new Set(shownBvidsCache);
let backupPool = safeParse($persistentStore.read('fj_backup_pool'), []);

const REGION_TIDS = [1, 3, 129, 4, 36, 188, 234, 223, 160, 211, 217, 155, 5, 181];
const MODE_LABELS = {
    popular: "打破茧房",
    fresh: "新号探索",
    weekly: "每周必看",
    crossregion: "跨区漫游",
    niche: "冷门佳作",
    upmaster: `探索:${upmasterName}`
};

function fetchSurge(url) {
    return new Promise((resolve) => {
        $httpClient.get({
            url: url,
            timeout: 3,
            headers: {
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
                "Referer": "https://www.bilibili.com/",
                "Cookie": "buvid3=894A253C-59F2-4B7E-9A1D-2B98D4E1123416789infoc;"
            }
        }, (error, response, data) => {
            if (!error && data) {
                try { resolve(JSON.parse(data)); } catch (e) { resolve(null); }
            } else {
                resolve(null);
            }
        });
    });
}

function pushToPool(list) {
    let poolBvids = new Set(videoPool.map(v => v.bvid));
    list.forEach(v => {
        let bvid = v.bvid;
        let aid = v.aid || v.id;
        if (bvid && aid && !shownBvids.has(bvid) && !poolBvids.has(bvid)) {
            videoPool.push({
                bvid: bvid,
                aid: aid,
                cid: v.cid || 0,
                title: (v.title || '').replace(/<[^>]+>/g, ''),
                pic: (v.pic || v.cover || '').replace(/^http:\/\//, 'https://').replace(/^\/\//, 'https://'),
                owner: { name: v.owner?.name || v.author || '', mid: v.owner?.mid || v.mid || 0 },
                stat: { view: v.stat?.view || v.play || 0, danmaku: v.stat?.danmaku || v.video_review || 0 },
                duration: typeof v.duration === 'number' ? v.duration : 180,
                pubdate: v.pubdate || v.created || 0
            });
            poolBvids.add(bvid);
        }
    });
}

async function fillPopular() {
    let startPage = Math.floor(Math.random() * 8) + 1;
    let urls = [0, 1, 2, 3].map(i => `https://api.bilibili.com/x/web-interface/popular?ps=20&pn=${startPage + i}`);
    let results = await Promise.all(urls.map(url => fetchSurge(url)));
    results.forEach(res => { if (res?.code === 0 && res.data?.list) pushToPool(res.data.list); });
}

async function fillFresh() {
    let baseIdx = Math.floor(Math.random() * 8) + 1;
    let urls = [0, 1, 2, 3].map(i => `https://api.bilibili.com/x/web-interface/index/top/feed/rcmd?ps=20&fresh_idx=${baseIdx + i}&fresh_type=4`);
    let results = await Promise.all(urls.map(url => fetchSurge(url)));
    results.forEach(res => {
        if (res?.code === 0 && res.data?.item) {
            pushToPool(res.data.item.filter(item => item.goto === 'av'));
        }
    });
}

async function fillWeekly() {
    let listRes = await fetchSurge('https://api.bilibili.com/x/web-interface/popular/series/list');
    let numbers = listRes?.data?.list?.map(item => item.number) || [250, 251, 252, 253, 254];
    let picked = numbers.sort(() => Math.random() - 0.5).slice(0, 3);
    let results = await Promise.all(picked.map(n => fetchSurge(`https://api.bilibili.com/x/web-interface/popular/series/one?number=${n}`)));
    results.forEach(res => { if (res?.code === 0 && res.data?.list) pushToPool(res.data.list); });
}

async function fillCrossRegion() {
    let picked = [...REGION_TIDS].sort(() => Math.random() - 0.5).slice(0, 4);
    let results = await Promise.all(picked.map(tid => fetchSurge(`https://api.bilibili.com/x/web-interface/dynamic/region?ps=15&rid=${tid}`)));
    results.forEach(res => { if (res?.code === 0 && res.data?.archives) pushToPool(res.data.archives); });
}

async function fillNiche() {
    let picked = [...REGION_TIDS].sort(() => Math.random() - 0.5).slice(0, 4);
    let results = await Promise.all(picked.map(tid => fetchSurge(`https://api.bilibili.com/x/web-interface/ranking/v2?rid=${tid}&type=all`)));
    results.forEach(res => {
        if (res?.code === 0 && res.data?.list) {
            pushToPool(res.data.list.slice(20, 60).sort(() => Math.random() - 0.5).slice(0, 15));
        }
    });
}

async function fillUpmaster() {
    let res = await fetchSurge(`https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${encodeURIComponent(upmasterName)}&page=1`);
    if (res?.code === 0 && Array.isArray(res.data?.result)) pushToPool(res.data.result);
    else await fillPopular();
}

async function fillPool() {
    let beforeCount = videoPool.length;

    if (mode === 'fresh') await fillFresh();
    else if (mode === 'weekly') await fillWeekly();
    else if (mode === 'crossregion') await fillCrossRegion();
    else if (mode === 'niche') await fillNiche();
    else if (mode === 'upmaster') await fillUpmaster();
    else await fillPopular();

    videoPool.sort(() => Math.random() - 0.5);

    if (videoPool.length <= beforeCount && videoPool.length < 20) {
        shownBvids.clear();
        if (backupPool.length > 0) {
            videoPool.push(...[...backupPool].sort(() => Math.random() - 0.5));
        }
    } else if (videoPool.length > beforeCount) {
        let uniqueBackup = [];
        let tempSet = new Set();
        for (let v of [...videoPool, ...backupPool]) {
            if (!tempSet.has(v.bvid)) {
                tempSet.add(v.bvid);
                uniqueBackup.push(v);
            }
        }
        backupPool = uniqueBackup.slice(0, 150);
        $persistentStore.write(JSON.stringify(backupPool), 'fj_backup_pool');
    }
}

function buildFeedItem(video) {
    let label = MODE_LABELS[mode] || "打破茧房";
    return {
        id: video.aid, bvid: video.bvid, cid: video.cid, goto: 'av',
        uri: 'https://www.bilibili.com/video/' + video.bvid,
        pic: video.pic || video.cover, pic_4_3: video.pic || video.cover, title: video.title,
        duration: video.duration, pubdate: video.pubdate,
        owner: video.owner, stat: video.stat,
        rcmd_reason: { reason_type: 1, content: label },
        show_info: 1, pos: 0, is_stock: 0, enable_vt: 0
    };
}

function buildAppFeedItem(video, isPad) {
    let upName = video.owner?.name || video.up || "打破茧房";
    let viewCount = video.stat?.view || video.view || 0;
    if (viewCount > 10000) viewCount = (viewCount / 10000).toFixed(1) + "万";
    let danmakuCount = String(video.stat?.danmaku || video.danmaku || 0);
    let label = MODE_LABELS[mode] || "打破茧房";

    let appCard = {
        card_type: "small_cover_v2",
        card_goto: "av", goto: "av", title: video.title,
        cover: video.pic || video.cover,
        uri: `bilibili://video/${video.aid}?bvid=${video.bvid}&cid=${video.cid}`,
        param: String(video.aid),
        args: { up_id: video.owner?.mid || 0, up_name: upName, rid: video.aid, aid: video.aid },
        desc_button: { text: upName, type: 1 },
        cover_left_text_1: String(viewCount),
        cover_left_text_2: danmakuCount,
        cover_left_icon_1: 1, cover_left_icon_2: 3,
        rcmd_reason: label,
        rcmd_reason_style: { text: label, text_color: "#FF6633", bg_color: "#FFF1ED", border_color: "#FFF1ED", bg_style: 1 },
        player_args: { aid: video.aid, cid: video.cid, duration: video.duration, type: "av" },
        three_point_v2: [{ title: "添加至稍后再看", type: "watch_later" }]
    };

    if (isPad) {
        appCard.cover_right_text = `${Math.floor(video.duration / 60)}:${(video.duration % 60).toString().padStart(2, '0')}`;
        appCard.desc = upName;
    }
    return appCard;
}

async function fjMain(body, reqUrl) {
    if (!body) return body;

    try {
        let obj = JSON.parse(body);
        if (obj && obj.data && Array.isArray(obj.data.items)) {
            var _sw2 = {}; try { _sw2 = JSON.parse($persistentStore.read('yisaBiliSw') || '{}'); } catch (e) {}
            obj.data.items = obj.data.items.filter(function (it) {
                var ct = it.card_type || '';
                if (_sw2.home_banner !== false && (ct.indexOf('banner') !== -1 || ct.indexOf('large') !== -1 || it.ad_info)) return false;
                if (_sw2.home_feed_live !== false && (it.goto === 'live' || ct.indexOf('live') !== -1)) return false;
                return true;
            });
        }

        let isApp = Array.isArray(obj?.data?.items);
        let isWeb = Array.isArray(obj?.data?.item);
        let targetList = isApp ? obj.data.items : (isWeb ? obj.data.item : null);
        let isPad = reqUrl.indexOf('device=pad') !== -1;

        if (obj?.code === 0 && targetList) {
            targetList = targetList.filter(card => card.goto==='av' || (card.goto==='vertical_av' && _sw2.home_feed_vertical===false) || (card.goto==='bangumi' && _sw2.home_feed_bangumi===false) || (card.goto==='live' && _sw2.home_feed_live===false)); if(isApp) obj.data.items = targetList; else obj.data.item = targetList; let needCount = targetList.length;
            if (videoPool.length < needCount + 30) {
                await fillPool();
            }

            for (let i = 0; i < targetList.length; i++) {
                if (videoPool.length > 0) {
                    let newVideo = videoPool.shift();
                    shownBvids.add(newVideo.bvid);
                    if (targetList[i].ad_info) delete targetList[i].ad_info;
                    targetList[i] = isApp ? buildAppFeedItem(newVideo, isPad) : buildFeedItem(newVideo);
                }
            }

            $persistentStore.write(JSON.stringify(videoPool), 'fj_video_pool');
            $persistentStore.write(JSON.stringify(Array.from(shownBvids).slice(-150)), 'fj_shown_bvids');
            body = JSON.stringify(obj);
        }
    } catch (e) {
        console.log("[Fuck茧房] 错误: " + e);
    }

    return body;
}


function pbFields(b){var out=[],i=0;function vi(){var r=0,s=0;while(true){if(i>=b.length||s>63)throw new Error('pb');var x=b[i++];r+=(x&127)*Math.pow(2,s);if(x<128)return r;s+=7}}while(i<b.length){var st=i,tag=vi(),fn=Math.floor(tag/8),wt=tag%8;if(wt===0){vi()}else if(wt===2){var ln=vi();if(i+ln>b.length)throw new Error('pb');i+=ln}else if(wt===5){if(i+4>b.length)throw new Error('pb');i+=4}else if(wt===1){if(i+8>b.length)throw new Error('pb');i+=8}else throw new Error('pb');out.push({fn:fn,wt:wt,raw:b.slice(st,i),valStart:st})}return out}
function pbVal(b,f){var i=0;function vi(){var r=0,s=0;while(true){if(i>=f.raw.length||s>63)throw new Error('pb');var x=f.raw[i++];r+=(x&127)*Math.pow(2,s);if(x<128)return r;s+=7}}vi();if(f.wt===2){var ln=vi();if(i+ln>f.raw.length)throw new Error('pb');return f.raw.slice(i,i+ln)}return null}
function pbWrap(fn,payload){var tag=fn*8+2,head=[];var t=tag;do{var x=t%128;t=Math.floor(t/128);head.push(t?x+128:x)}while(t);var ln=payload.length;do{var y=ln%128;ln=Math.floor(ln/128);head.push(ln?y+128:y)}while(ln);var out=new Uint8Array(head.length+payload.length);out.set(head);out.set(payload,head.length);return out}
function pbJoin(parts){var n=0;parts.forEach(function(p){n+=p.length});var out=new Uint8Array(n),o=0;parts.forEach(function(p){out.set(p,o);o+=p.length});return out}
function isAdItem(item){try{var txt='';try{txt=new TextDecoder().decode(item)}catch(e){} if(txt.indexOf('点击即玩')>=0||txt.indexOf('去拼多多')>=0)return true;var fs=pbFields(item);var t=fs.filter(function(f){return f.fn===1&&f.wt===0})[0];if(t&&t.raw[t.raw.length-1]===5)return true;var f12=fs.filter(function(f){return f.fn===12})[0];if(!f12)return false;var v=pbVal(null,f12);if(v.length<200)return true;return !pbFields(v).some(function(f){return f.fn===1})}catch(e){return false}}
function filterView(b){
  var top=pbFields(b).filter(function(f){return f.fn!==7&&!(f.fn===1&&isAdItem(pbVal(null,f)))});
  top=top.map(function(f){
    if(f.fn!==5)return f.raw;
    var tabs=pbFields(pbVal(null,f)).map(function(tab){
      var tv=pbVal(null,tab);
      var parts=pbFields(tv).map(function(p){
        if(p.fn!==2)return p.raw;
        var secs=pbFields(pbVal(null,p)).filter(function(s){if(s.wt!==2)return true;var b=pbVal(null,s),pat=[0xe8,0xa7,0x86,0xe9,0xa2,0x91,0xe6,0x8f,0x90,0xe5,0x8f,0x8a];for(var i=0;i+12<=b.length;i++){var m=1;for(var j=0;j<12;j++)if(b[i+j]!==pat[j]){m=0;break}if(m)return false}return true}).map(function(s){
          if(s.fn!==2)return s.raw;
          var sv=pbVal(null,s);
          var sf=pbFields(sv);
          var typ=sf.filter(function(x){return x.fn===1&&x.wt===0})[0];
          var rel=sf.filter(function(x){return x.fn===22})[0];
          if(!rel)return s.raw;
          var items=pbFields(pbVal(null,rel)).filter(function(it){return it.fn!==1||!isAdItem(pbVal(null,it))});
          var newRel=pbWrap(22,pbJoin(items.map(function(it){return it.raw})));
          return pbWrap(2,pbJoin(sf.map(function(x){return x.fn===22?newRel:x.raw})));
        });
        return pbWrap(2,pbJoin(secs));
      });
      return pbWrap(tab.fn,pbJoin(parts));
    });
    return pbWrap(5,pbJoin(tabs));
  });
  return pbJoin(top);
}

