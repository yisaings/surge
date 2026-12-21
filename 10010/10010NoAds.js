var SW_KEYS = ['home','mine','mall','search','popup','nav'];
var swArg = {};
try { String($argument || '').split('&').forEach(function (p) { var i = p.indexOf('='); if (i > 0) swArg[p.slice(0, i)] = p.slice(i + 1); }); } catch (e) {}
var swStore = {};
try { swStore = JSON.parse($persistentStore.read('yisa10010sw') || '{}'); } catch (e) {}
function swOn(k) {
  if (swStore[k] !== undefined) return swStore[k] !== false && swStore[k] !== 'false';
  if (swArg[k] !== undefined) return swArg[k] !== 'false';
  return true;
}
var url0 = $request.url;
if (url0.indexOf('yisa-clean-settings') !== -1) {
  var mSet = url0.match(/[?&]set=([a-z]+):(true|false)/);
  if (mSet && SW_KEYS.indexOf(mSet[1]) !== -1) {
    swStore[mSet[1]] = mSet[2] === 'true';
    $persistentStore.write(JSON.stringify(swStore), 'yisa10010sw');
    $done({ response: { status: 200, headers: { 'Content-Type': 'application/json' }, body: '{"ok":true}' } });
  } else {
    var labels = { home: '首页去营销', mine: '我的页去营销', mall: '商城空白', search: '搜索热词', popup: '弹窗/推送/提醒', nav: '导航菜单过滤' };
    var rows = SW_KEYS.map(function (k) {
      return '<div class="row"><div>' + labels[k] + '<div class="sub">隐藏' + labels[k] + '</div></div><button data-k="' + k + '" class="' + (swOn(k) ? 'on' : '') + '"></button></div>';
    }).join('');
    var html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>联通精简</title><style>body{font-family:-apple-system;background:#0f0f12;color:#f2f2f5;margin:0;padding:20px}h1{font-size:18px;text-align:center}.btns{display:flex;gap:10px;margin-bottom:16px}.btns button{flex:1;width:auto;height:auto;background:#26262c;color:#f2f2f5;border-radius:12px;padding:13px 0;font-size:15px}.btns button:after{display:none}.sub{color:#8e8e96;font-size:12px;margin-top:3px}.card{background:#1c1c21;border-radius:14px;padding:6px 16px}.row{display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid #2a2a31}.row:last-child{border:0}button{width:52px;height:32px;border-radius:16px;border:0;background:#3a3a42;position:relative}button:after{content:"";position:absolute;top:2px;left:2px;width:28px;height:28px;border-radius:50%;background:#fff;transition:.2s}button.on{background:#e60012}button.on:after{left:22px}p{color:#888;font-size:13px}@media (prefers-color-scheme:light){body{background:#f2f2f7;color:#111}.card{background:#fff}.btns button{background:#fff;color:#111}.row{border-bottom-color:#e5e5ea}button{background:#e9e9eb}.sub{color:#8e8e93}}</style></head><body><h1>精简开关</h1><div class="btns"><button onclick="setAll(1)">一键勾选</button><button onclick="setAll(0)">全部取消</button><button onclick="setAll(1)">重置</button></div><div class="card">' + rows + '</div><p>开=隐藏/过滤，关=恢复。改完重启联通 App 生效。</p><script>function setAll(v){document.querySelectorAll(".row button").forEach(function(b){b.classList.toggle("on",!!v);fetch(location.pathname+"?set="+b.dataset.k +":"+!!v);});}document.querySelectorAll(".row button").forEach(function(b){b.onclick=function(){var on=!b.classList.contains("on");b.classList.toggle("on",on);fetch(location.pathname+"?set="+b.dataset.k+":"+on);};});</scr' + 'ipt></body></html>';
    $done({ response: { status: 200, headers: { 'Content-Type': 'text/html;charset=utf-8' }, body: html } });
  }
} else {
var grp = null;
if (/queryIndexWaterfall|getServiceHomeMarketingBits|queryIndexExclusiveOffers|queryOMO|homefusion|navHome|queryNewHomePageidShowData|queryCfig|queryUserInfoSeven|queryBroadbandRenewalData|query517Active|queryIndexCfig|omoQianrenqianmian|homeView/.test(url0)) grp = 'home';
else if (/copywritingAdvertisement|myRecommend|myColorfulRingtone|myPoints|myWallet|newUserInfo|getDeviceInfo|precisionKeyAndActivity|aggregateFloor|myinfo12/.test(url0)) grp = 'mine';
else if (/mall-access|mall-order/.test(url0)) grp = 'mall';
else if (/searchDiscoverListExpress|searchScrollWord/.test(url0)) grp = 'search';
else if (/homePopUpActivityNew|queryPushMessage|serviceReminder/.test(url0)) grp = 'popup';
else if (/navMenuList/.test(url0)) grp = 'nav';
if (grp && !swOn(grp)) {
  $done({});
} else if (url0.indexOf('findIconInfo') !== -1) {
  var b0 = $response.body || '';
  try {
    var o0 = JSON.parse(b0);
    if (Array.isArray(o0.data) && !o0.data.some(function (it) { return it.title === '精简开关'; })) {
      o0.data.push({ id: 'yisa-clean-settings', title: '精简开关', iconType: '2', linkUrl: 'https://m.client.10010.com/yisa-clean-settings' });
    }
    $done({ body: JSON.stringify(o0) });
  } catch (e) { $done({}); }
} else {
var url = $request.url;
var body = $response.body || '';

if (!body) return $done({});
var patched = null;
if (url.indexOf('omoQianrenqianmian') !== -1 && body.indexOf('omoDataDoudi:[{title:"流量专区"') !== -1) {
  var s = body.indexOf('omoDataDoudi:[');
  var e = body.indexOf(']}},created:', s);
  if (s !== -1 && e !== -1 && body.indexOf('omoDataDoudi:[', s + 1) === -1) {
    patched = body.slice(0, s) + 'omoDataDoudi:[]' + body.slice(e + 1);
  }
} else if (url.indexOf('/myinfo12/js/chunk-') !== -1 && body.indexOf('douDiData=[{title:"宽带办理"') !== -1) {
  var s2 = body.indexOf('this.douDiData=[');
  var e2 = body.indexOf('],this.isDouDiIndex=', s2);
  if (s2 !== -1 && e2 !== -1 && body.indexOf('this.douDiData=[', s2 + 1) === -1) {
    var tmp = body.slice(0, s2) + 'this.douDiData=[]' + body.slice(e2 + 1);
    var idxLit = 'this.isDouDiIndex=[0,1,2,3,4,5,6,7,8,9]';
    if (tmp.indexOf(idxLit) !== -1) {
      patched = tmp.replace(idxLit, 'this.isDouDiIndex=[]');
    }
  }
} else if (url.indexOf('/js/homeView.') !== -1 && body.indexOf('omoDataList:') !== -1) {
  var out = '';
  var pos = 0;
  var changed = false;
  while (true) {
    var a = body.indexOf('omoDataList:', pos);
    if (a === -1) { out += body.slice(pos); break; }
    var b = body.indexOf('[', a);
    if (b === -1) { out += body.slice(pos); break; }
    var depth = 0;
    var k = b;
    var instr = false;
    var esc = false;
    var q = '';
    while (k < body.length) {
      var ch = body.charAt(k);
      if (instr) {
        if (esc) esc = false;
        else if (ch === '\\') esc = true;
        else if (ch === q) instr = false;
      } else {
        if (ch === '"' || ch === "'" || ch === '`') { instr = true; q = ch; }
        else if (ch === '[') depth++;
        else if (ch === ']') { depth--; if (depth === 0) break; }
      }
      k++;
    }
    if (depth !== 0) { out += body.slice(pos); break; }
    out += body.slice(pos, a) + 'omoDataList:[]';
    pos = k + 1;
    changed = true;
  }
  if (changed) patched = out;
}
if (patched !== null) {
  $done({ body: patched });
} else {
var obj = null;
try {
  obj = JSON.parse(body);
} catch (e) {
  obj = null;
}
if (obj) {
  if (url.indexOf('queryIndexWaterfall') !== -1) {
    if (obj.data && obj.data.liuCeDto && Array.isArray(obj.data.liuCeDto.pageList)) {
      obj.data.liuCeDto.pageList = [];
    }
  } else if (url.indexOf('getServiceHomeMarketingBits') !== -1) {
    if (obj.data) {
      if (Array.isArray(obj.data.topList)) obj.data.topList = [];
      if (Array.isArray(obj.data.bottomList)) obj.data.bottomList = [];
    }
  } else if (url.indexOf('queryIndexExclusiveOffers') !== -1) {
    if (obj.data) {
      ['left', 'right'].forEach(function (side) {
        if (Array.isArray(obj.data[side])) {
          obj.data[side].forEach(function (it) {
            if (Array.isArray(it.pageList)) it.pageList = [];
          });
        }
      });
    }
  } else if (url.indexOf('queryOMO') !== -1) {
    if (obj.data && Array.isArray(obj.data.listOMOInfo)) {
      obj.data.listOMOInfo = [];
    }
  } else if (url.indexOf('homefusion/fuInter') !== -1) {
    delete obj['HomeFusion.fuchuangAdv_A8'];
    delete obj['HomeFusion.bottomLabel'];
    if (obj['HomeFusion.backGroundQuery'] && Array.isArray(obj['HomeFusion.backGroundQuery'].result)) {
      obj['HomeFusion.backGroundQuery'].result = [];
    }
  } else if (url.indexOf('clientIndex/v1/api/navHome') !== -1) {
    if (obj.datas) {
      if (Array.isArray(obj.datas.homeTopMenuItems)) obj.datas.homeTopMenuItems = [];
      if (Array.isArray(obj.datas.homeMenuItems)) obj.datas.homeMenuItems = [];
    }
  } else if (url.indexOf('copywritingAdvertisement') !== -1) {
    if (obj.data && Array.isArray(obj.data.pageList)) {
      obj.data.pageList = [];
    }
  } else if (url.indexOf('/api/myRecommend') !== -1) {
    if (obj.data) {
      obj.data.myRecommendShowFlag = false;
      if (Array.isArray(obj.data.pageList)) obj.data.pageList = [];
    }
  } else if (url.indexOf('queryPushMessage') !== -1) {
    if (obj.data && obj.data.respBody && Array.isArray(obj.data.respBody.messages)) {
      obj.data.respBody.messages = [];
    }
  } else if (url.indexOf('homePopUpActivityNew') !== -1) {
    obj.data = null;
  } else if (url.indexOf('query517Active') !== -1) {
    if (obj.data) {
      obj.data.homeShowFlag = false;
      obj.data.myShowFlag = false;
      obj.data.searchShowFlag = false;
      if (Array.isArray(obj.data.top)) obj.data.top = [];
      if (Array.isArray(obj.data.central)) obj.data.central = [];
    }
  } else if (url.indexOf('searchDiscoverListExpress') !== -1) {
    obj.data = [];
  } else if (url.indexOf('searchScrollWord') !== -1) {
    obj['113000004'] = [];
  } else if (url.indexOf('queryNewHomePageidShowData') !== -1) {
    if (obj.data && Array.isArray(obj.data) && obj.data[0] && Array.isArray(obj.data[0].pageContent)) {
      obj.data[0].pageContent = [];
    }
  } else if (url.indexOf('mall-access/query/waterfallFlow') !== -1) {
    if (obj.data && obj.data.res && Array.isArray(obj.data.res.pageList)) {
      obj.data.res.pageList = [];
    }
  } else if (url.indexOf('mall-order/query/newFirstPage') !== -1) {
    obj.data = {};
  } else if (url.indexOf('serviceReminder') !== -1) {
    obj.data = null;
  } else if (url.indexOf('myColorfulRingtone') !== -1) {
    if (obj.data) {
      obj.data.showFlag = false;
      if (Array.isArray(obj.data.goodsList)) obj.data.goodsList = [];
    }
  } else if (url.indexOf('myPoints') !== -1) {
    obj.data = {};
  } else if (url.indexOf('myWallet') !== -1) {
    if (obj.data) {
      obj.data.firstPlace = {};
      obj.data.secendPlace = {};
      obj.data.thirdPlace = {};
      obj.data.fourPlace = {};
      obj.data.payShowFlag = false;
    }
  } else if (url.indexOf('newUserInfo') !== -1) {
    if (obj.data) {
      obj.data.myPackagePackageZone = {};
      if (obj.data.userInfoData) {
        if (obj.data.userInfoData.trafficVo && Array.isArray(obj.data.userInfoData.trafficVo.pageList)) {
          obj.data.userInfoData.trafficVo.pageList = [];
        }
      }
    }
  } else if (url.indexOf('getDeviceInfo') !== -1) {
    if (obj.data) {
      if (Array.isArray(obj.data.rightData)) obj.data.rightData = [];
      obj.data.leftData = {};
    }
  } else if (url.indexOf('precisionKeyAndActivity') !== -1) {
    if (obj.data) {
      if (Array.isArray(obj.data.goods)) obj.data.goods = [];
      obj.data.precisionKeyAndActivityMoveOut = "1";
    }
  } else if (url.indexOf('aggregateFloorData') !== -1) {
    obj.data = {};
  } else if (url.indexOf('mall-access/homePage/v25/query/brandZone') !== -1) {
    obj.data = {};
  } else if (url.indexOf('mall-access/query/terminalGoods/region') !== -1) {
    obj.data = {};
  } else if (url.indexOf('aggregateFloorConfig') !== -1) {
    obj.data = {
      moduleFlag: false,
      moduleConfigFlag: true,
      browsingHistory: { configFlag: false },
      couponCollectionCenter: { configFlag: false },
      myOrder: { configFlag: false },
      myPacks: { configFlag: false },
      shoppingCart: { configFlag: false }
    };
  } else if (url.indexOf('queryUserInfoSeven') !== -1) {
    if (obj.data && Array.isArray(obj.data.dataList)) {
      obj.data.dataList = obj.data.dataList.filter(function (it) {
        return it.type === 'fee' || it.type === 'flow' || it.type === 'voice';
      });
    }
  } else if (url.indexOf('mobileserviceNine/api/v1/index/queryCfig') !== -1) {
    if (obj.data) obj.data.pageListItem = Array.isArray(obj.data.pageListItem) ? [] : {};
  } else if (url.indexOf('queryIndexCfig') !== -1) {
    if (obj.data) {
      if (obj.data.indexHeadTab && Array.isArray(obj.data.indexHeadTab.tabCfgArray)) {
        obj.data.indexHeadTab.tabCfgArray = obj.data.indexHeadTab.tabCfgArray.filter(function (it) { return it.title === '首页'; });
        obj.data.indexHeadTab.img = '';
        obj.data.indexHeadTab.tabCfgArray.push({ title: '精简开关', url: 'https://m.client.10010.com/yisa-clean-settings', miniProgramUrl: '' });
      }
      obj.data.signImg = '';
      obj.data.signedImg = '';
      obj.data.signUrl = '';
      obj.data.signDiffImg = '';
      if (obj.data.indexSelectedTab && Array.isArray(obj.data.indexSelectedTab.tabCfgArray)) {
        obj.data.indexSelectedTab.tabCfgArray = obj.data.indexSelectedTab.tabCfgArray.filter(function (it) { return it.navName === '推荐'; });
      }
    }
  } else if (url.indexOf('queryBroadbandRenewalData') !== -1) {
    obj.data = null;
  } else if (url.indexOf('mall-access/homePage/v25/query/smartHome') !== -1) {
    obj.data = {};
  } else if (url.indexOf('mall-access/homePage/v25/query/tabs') !== -1) {
    obj.data = [];
  } else if (url.indexOf('mall-access/homePage/v25/query/unicomCulture') !== -1) {
    obj.data = {};
  } else if (url.indexOf('mall-access/homePage/v25/topBanner') !== -1) {
    obj.data = {};
  } else if (url.indexOf('mall-access/homePage/v25/topTab/activityShow') !== -1) {
    if (obj.data) {
      if (Array.isArray(obj.data.tabList)) obj.data.tabList = [];
      if (Array.isArray(obj.data.activityShowList)) obj.data.activityShowList = [];
    }
  } else if (url.indexOf('mall-access/homePage/v25/topTerminalShow') !== -1) {
    obj.data = [];
  } else if (url.indexOf('mall-access/mall/homePage/brandFloor') !== -1) {
    obj.data = [];
  } else if (url.indexOf('mall-access/query/FlowWindowAndBanner') !== -1) {
    obj.data = {};
  } else if (url.indexOf('naviService/navMenuList') !== -1) {
    var NAV_BLOCK = ['百亿补贴', '更多套餐', '流量专区', '装宽带', '宽带新装', '宽带升级', '腾讯王卡', '选靓号', '流量特惠', '1元1GB', '宽带办理', '全屋光宽带', '附近闪送', '闪送'];
    if (obj.data && obj.data.value && Array.isArray(obj.data.value.list)) {
      obj.data.value.list = obj.data.value.list.filter(function (it) {
        return NAV_BLOCK.indexOf(it.title) === -1 && NAV_BLOCK.indexOf(it.menuAliasName) === -1;
      });
    }
  } else if (url.indexOf('mall-access/searchRecommend') !== -1) {
    obj.data = [];
  }
  $done({ body: JSON.stringify(obj) });
} else {
  $done({});
}
}

}
}
