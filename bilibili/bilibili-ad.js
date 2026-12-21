function gzipDyn(d){
 var LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
 var LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
 var DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
 var DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 var toks=[],table={},i=0;
 while(i<d.length){var bl=0,bd=0;
  if(i+2<d.length){var key=(d[i]<<16)|(d[i+1]<<8)|d[i+2],cand=table[key]||[];
   for(var c=cand.length-1;c>=0&&c>=cand.length-16;c--){var p=cand[c],dist=i-p;if(dist>32768)break;var l=0;while(l<258&&i+l<d.length&&d[p+l]===d[i+l])l++;if(l>bl){bl=l;bd=dist}}
   cand.push(i);if(cand.length>128)cand.shift();table[key]=cand}
  if(bl>=3){toks.push([bl,bd]);for(var j=1;j<bl;j++){var q=i+j;if(q+2<d.length){var k2=(d[q]<<16)|(d[q+1]<<8)|d[q+2],a=table[k2]||[];a.push(q);if(a.length>128)a.shift();table[k2]=a}}i+=bl}
  else{toks.push(d[i]);i++}}
 toks.push(256);
 function lens(freq,n){var items=[];for(var s=0;s<n;s++)if(freq[s])items.push([freq[s],s]);
  if(items.length===1){var L=new Array(n).fill(0);L[items[0][1]]=1;return L}
  var L=new Array(n).fill(0),nodes=items.map(function(x){return{w:x[0],syms:[x[1]]}});
  while(nodes.length>1){nodes.sort(function(a,b){return a.w-b.w});var a=nodes.shift(),b=nodes.shift();
   a.syms.concat(b.syms).forEach(function(s){L[s]++});nodes.push({w:a.w+b.w,syms:a.syms.concat(b.syms)})}
  for(var s2=0;s2<n;s2++)if(L[s2]>15)L[s2]=15;
  var over=0;for(var s3=0;s3<n;s3++)if(L[s3])over+=Math.pow(2,15-L[s3]);
  while(over>32768){var best=-1;for(var s4=0;s4<n;s4++)if(L[s4]>0&&L[s4]<15&&(best<0||freq[s4]<freq[best]))best=s4;over-=Math.pow(2,15-L[best]);L[best]++;over+=Math.pow(2,15-L[best])}
  return L}
 function codes(L){var blc=new Array(16).fill(0);L.forEach(function(l){if(l)blc[l]++});var next=new Array(16).fill(0),code=0;
  for(var b=1;b<16;b++){code=(code+blc[b-1])<<1;next[b]=code}
  return L.map(function(l){return l?next[l]++:0})}
 var lf=new Array(288).fill(0),df=new Array(32).fill(0);
 toks.forEach(function(t){if(Array.isArray(t)){var li=0;while(li<28&&LB[li+1]<=t[0])li++;lf[257+li]++;var di=0;while(di<29&&DB[di+1]<=t[1])di++;df[di]++}else lf[t]++});
 var ll=lens(lf,288),dl=lens(df,32),lc=codes(ll),dc=codes(dl);
 var bytes=[],bits=0,nb=0;
 function put(v,n){bits|=v<<nb;nb+=n;while(nb>=8){bytes.push(bits&255);bits>>=8;nb-=8}}
 function rev(v,n){var r=0;for(var x=0;x<n;x++)r=(r<<1)|((v>>x)&1);return r}
 put(1,1);put(2,2);
 var hlit=288;while(hlit>257&&!ll[hlit-1])hlit--;
 var hdist=32;while(hdist>1&&!dl[hdist-1])hdist--;
 put(hlit-257,5);put(hdist-1,5);
 var seq=ll.slice(0,hlit).concat(dl.slice(0,hdist)),rle=[],x=0;
 while(x<seq.length){var v=seq[x],run=1;while(x+run<seq.length&&seq[x+run]===v)run++;
  if(v===0){var r=run;while(r>=11){var take=Math.min(r,138);rle.push([18,take-11,7]);r-=take}if(r>=3)rle.push([17,r-3,3]),r=0;while(r-->0)rle.push([0,0,0])}
  else{rle.push([v,0,0]);var r2=run-1;while(r2>=3){var take2=Math.min(r2,6);rle.push([16,take2-3,2]);r2-=take2}while(r2-->0)rle.push([v,0,0])}
  x+=run}
 var cf=new Array(19).fill(0);rle.forEach(function(t){cf[t[0]]++});
 var cl=lens(cf,19),cc=codes(cl),order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
 var hclen=19;while(hclen>4&&!cl[order[hclen-1]])hclen--;
 put(hclen-4,4);
 for(var o=0;o<hclen;o++)put(cl[order[o]],3);
 rle.forEach(function(t){put(rev(cc[t[0]],cl[t[0]]),cl[t[0]]);if(t[2])put(t[1],t[2])});
 toks.forEach(function(t){if(Array.isArray(t)){var li=0;while(li<28&&LB[li+1]<=t[0])li++;put(rev(lc[257+li],ll[257+li]),ll[257+li]);if(LE[li])put(t[0]-LB[li],LE[li]);
  var di=0;while(di<29&&DB[di+1]<=t[1])di++;put(rev(dc[di],dl[di]),dl[di]);if(DE[di])put(t[1]-DB[di],DE[di])}
  else put(rev(lc[t],ll[t]),ll[t])});
 if(nb>0)bytes.push(bits&255);
 var crc=0xffffffff;for(var i2=0;i2<d.length;i2++){crc^=d[i2];for(var k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(crc^0xffffffff)>>>0;
 var tail=[crc&255,(crc>>8)&255,(crc>>16)&255,(crc>>24)&255,d.length&255,(d.length>>8)&255,(d.length>>16)&255,(d.length>>24)&255];
 return new Uint8Array([31,139,8,0,0,0,0,0,0,255].concat(bytes).concat(tail));
}
function gzipDeflate(d){
 var out=[31,139,8,0,0,0,0,0,0,255],bits=0,nb=0,bytes=[];
 function put(v,n){bits|=v<<nb;nb+=n;while(nb>=8){bytes.push(bits&255);bits>>=8;nb-=8}}
 function rev(v,n){var r=0;for(var i=0;i<n;i++){r=(r<<1)|((v>>i)&1)}return r}
 function lit(c){if(c<144)put(rev(0x30+c,8),8);else if(c<256)put(rev(0x190+c-144,9),9);else if(c<280)put(rev(c-256,7),7);else put(rev(0xc0+c-280,8),8)}
 var LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
 var LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
 var DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
 var DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 var table={};
 put(1,1);put(1,2);
 var i=0;
 while(i<d.length){
  var bestLen=0,bestDist=0;
  if(i+2<d.length){var key=(d[i]<<16)|(d[i+1]<<8)|d[i+2];var cand=table[key]||[];
   for(var c=cand.length-1;c>=0&&c>=cand.length-8;c--){var p=cand[c],dist=i-p;if(dist>32768)break;var l=0;while(l<258&&i+l<d.length&&d[p+l]===d[i+l])l++;if(l>bestLen){bestLen=l;bestDist=dist}}
   cand.push(i);if(cand.length>64)cand.shift();table[key]=cand;}
  if(bestLen>=3){
   var li=0;while(li<28&&LB[li+1]<=bestLen)li++;
   lit(257+li);if(LE[li])put(bestLen-LB[li],LE[li]);
   var di=0;while(di<29&&DB[di+1]<=bestDist)di++;
   put(rev(di,5),5);if(DE[di])put(bestDist-DB[di],DE[di]);
   for(var j=1;j<bestLen;j++){var q=i+j;if(q+2<d.length){var k2=(d[q]<<16)|(d[q+1]<<8)|d[q+2];var a=table[k2]||[];a.push(q);if(a.length>64)a.shift();table[k2]=a}}
   i+=bestLen;
  }else{lit(d[i]);i++}
 }
 lit(256);if(nb>0)bytes.push(bits&255);
 var crc=0xffffffff;for(var i2=0;i2<d.length;i2++){crc^=d[i2];for(var k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(crc^0xffffffff)>>>0;
 var tail=[crc&255,(crc>>8)&255,(crc>>16)&255,(crc>>24)&255,d.length&255,(d.length>>8)&255,(d.length>>16)&255,(d.length>>24)&255];
 return new Uint8Array(out.concat(bytes).concat(tail));
}
function gzipStore(d){var out=[31,139,8,0,0,0,0,0,0,255];var p=0;while(p<d.length||p===0){var n=Math.min(65535,d.length-p);var last=(p+n>=d.length)?1:0;out.push(last,n&255,(n>>8)&255,(~n)&255,((~n)>>8)&255);for(var i=0;i<n;i++)out.push(d[p+i]);p+=n;if(last)break}
var crc=0xffffffff;for(var i=0;i<d.length;i++){crc^=d[i];for(var k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(crc^0xffffffff)>>>0;
out.push(crc&255,(crc>>8)&255,(crc>>16)&255,(crc>>24)&255,d.length&255,(d.length>>8)&255,(d.length>>16)&255,(d.length>>24)&255);return new Uint8Array(out)}
function inflateRaw(d){var p=0,b=0,n=0;function bits(c){while(n<c){b|=d[p++]<<n;n+=8}var v=b&((1<<c)-1);b>>=c;n-=c;return v}
function huff(lens){var max=Math.max.apply(null,lens),cnt=new Array(max+1).fill(0);lens.forEach(function(l){if(l)cnt[l]++});var code=0,next=new Array(max+1).fill(0);for(var i=1;i<=max;i++){code=(code+cnt[i-1])<<1;next[i]=code}var map={};lens.forEach(function(l,s){if(l)map[l+':'+(next[l]++)]=s});return{max:max,map:map}}
function dec(h){var code=0;for(var l=1;l<=h.max;l++){code=(code<<1)|bits(1);var s=h.map[l+':'+code];if(s!==undefined)return s}throw new Error('bad code')}
var LENB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LENE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],
DSTB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DSTE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],
ORD=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
var out=[];var fin=0;
while(!fin){fin=bits(1);var type=bits(2);
if(type===0){b=0;n=0;var len=d[p]|(d[p+1]<<8);p+=4;for(var i=0;i<len;i++)out.push(d[p++]);continue}
var lit,dist;
if(type===1){var ll=[];for(var i=0;i<288;i++)ll.push(i<144?8:i<256?9:i<280?7:8);lit=huff(ll);dist=huff(new Array(32).fill(5))}
else{var hlit=bits(5)+257,hdist=bits(5)+1,hclen=bits(4)+4;var cl=new Array(19).fill(0);for(var i=0;i<hclen;i++)cl[ORD[i]]=bits(3);var ch=huff(cl);var lens=[];while(lens.length<hlit+hdist){var s=dec(ch);if(s<16)lens.push(s);else if(s===16){var r=3+bits(2);for(var i=0;i<r;i++)lens.push(lens[lens.length-1])}else if(s===17){var r=3+bits(3);for(var i=0;i<r;i++)lens.push(0)}else{var r=11+bits(7);for(var i=0;i<r;i++)lens.push(0)}}lit=huff(lens.slice(0,hlit));dist=huff(lens.slice(hlit))}
while(1){var s=dec(lit);if(s<256)out.push(s);else if(s===256)break;else{var li=s-257;var length=LENB[li]+bits(LENE[li]);var ds=dec(dist);var dd=DSTB[ds]+bits(DSTE[ds]);var start=out.length-dd;for(var i=0;i<length;i++)out.push(out[start+i])}}}
return new Uint8Array(out)}
function gunzip(d){var p=10;if(d[3]&4)p+=2+(d[p]|(d[p+1]<<8));if(d[3]&8)while(d[p++]);if(d[3]&16)while(d[p++]);if(d[3]&2)p+=2;return inflateRaw(d.slice(p))}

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
    if (url.includes('/x/push/popup/setting')) {
      if (hide("home_popup", true) && j.data) j.data = {};
      return JSON.stringify(j);
    }
  } catch (e) {}
  return body;
}
const LABELS = { home_splash:'开屏', home_banner:'首页大图', home_game:'右上游戏图标', home_mall:'底栏会员购', home_publish:'底栏发布加号', home_live:'顶栏直播', home_hot:'顶栏热门', home_popup:'推送弹窗', home_feed_live:'首页直播推送', home_search_hot:'搜索热词/热搜', home_tab_anime:'顶栏动画', home_tab_movie:'顶栏影视', home_tab_gala:'顶栏跨年晚会', home_tab_new:'顶栏新征程', home_tab_other:'顶栏其他分区', mine_vip:'大会员横幅', mine_creative:'创作中心整区', mine_service:'我的服务整区', mine_more:'更多服务整区', mine_miniapp:'在用小程序', mine_course:'我的课程', mine_freeflow:'看视频免流量', mine_dress:'个性装扮', mine_wallet:'我的钱包', mine_game:'游戏中心', mine_mallorder:'会员购订单', mine_live:'我的直播', mine_bihuo:'必火推广', mine_community:'社区中心', mine_workshop:'工房', mine_energy:'能量加油站', mine_report:'年度报告' };
const DEF = { home_splash:true, home_banner:true, home_game:true, home_mall:true, home_popup:true, home_feed_live:true, home_search_hot:true };
function settingsPage(onlyFj) {
  const row = k => '<div class="row"><div class="t">' + LABELS[k] + '<div class="s">隐藏' + LABELS[k] + '</div></div><label class="sw"><input type="checkbox" data-k="' + k + '"' + (hide(k, !!DEF[k]) ? ' checked' : '') + '><i></i></label></div>';
  const home = Object.keys(LABELS).filter(k => k.indexOf('home_') === 0).map(row).join('');
  const mine = Object.keys(LABELS).filter(k => k.indexOf('mine_') === 0).map(row).join('');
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
    + (onlyFj ? fj : '<div class="btns"><button onclick="setAll(1)">一键勾选</button><button onclick="setAll(0)">全部取消</button><button onclick="setDef()">重置</button></div><h4>首页</h4><div class="card">' + home + '</div><h4>我的页</h4><div class="card">' + mine + '</div>')
    + '<script>var DEF=' + defs + ';function save(){var o=' + JSON.stringify(saved) + ';document.querySelectorAll("input[data-k]").forEach(function(x){o[x.dataset.k]=x.checked});var f=document.getElementById("fj_on");if(f){o.fj_on=f.checked;o.fj_mode=document.getElementById("fj_mode").value;o.fj_up=document.getElementById("fj_up").value}fetch(location.href,{method:"POST",body:JSON.stringify(o)})}'
    + 'document.querySelectorAll("input,select").forEach(function(c){c.onchange=save});'
    + 'function setAll(v){document.querySelectorAll("input[data-k]").forEach(function(x){x.checked=!!v});save()}'
    + 'function setDef(){document.querySelectorAll("input[data-k]").forEach(function(x){x.checked=!!DEF[x.dataset.k]});save()}<\/script>';
}
if (typeof $request !== 'undefined' && $request.url.includes('/x/v2/search/square')) {
  $done({ response: { status: 200, headers: { 'Content-Type': 'application/json' }, body: '{"code":0,"message":"OK","data":[]}' } });
} else if (typeof $request !== 'undefined' && ($request.url.includes('settings/yisa') || $request.url.includes('settings/jianfang'))) {
  if ($request.method === 'POST') {
    try { $persistentStore.write($request.body || '{}', 'yisaBiliSw'); } catch (e) {}
    $done({ response: { status: 200, headers: { 'Content-Type': 'application/json' }, body: '{"ok":true}' } });
  } else {
    $done({ response: { status: 200, headers: { 'Content-Type': 'text/html;charset=utf-8' }, body: settingsPage($request.url.includes('settings/jianfang')) } });
  }
} else if (typeof $request !== 'undefined' && $request.url.includes('Search/DefaultWords')) {
  var hd2={};try{for(var k2 in $response.headers){if(k2.toLowerCase()!=='content-length')hd2[k2]=$response.headers[k2]}}catch(e){} $done({ body: new Uint8Array([0,0,0,0,0]).buffer, headers: hd2 });
} else if (typeof $request !== 'undefined' && $request.url.includes('viewunite')) {
  try {
    var raw = $response.body instanceof Uint8Array ? $response.body : new Uint8Array($response.body);
    if (raw && raw.length > 5 && raw[0] === 1) {
      var out = filterView(gunzip(raw.slice(5)));
      
      out = gzipDyn(out); var frame = new Uint8Array(5 + out.length); frame[0]=1;
      frame[1] = (out.length >>> 24) & 255; frame[2] = (out.length >>> 16) & 255; frame[3] = (out.length >>> 8) & 255; frame[4] = out.length & 255;
      frame.set(out, 5);
      var hd={};try{for(var k in $response.headers){if(k.toLowerCase()!=='content-length'&&k.toLowerCase()!=='grpc-encoding')hd[k]=$response.headers[k]}}catch(e){} $done({ body: frame.buffer, headers: hd });
    } else $done({});
  } catch (e) { try{$notification.post('哔哩播放页','失败',String(e&&e.stack||e))}catch(x){} $done({}); }
} else if (typeof $request !== 'undefined' && typeof $done === 'function') {
  try {
    var _b = processBili($request.url, $response.body);
    if ($request.url.includes('/x/v2/feed/index') && saved.fj_on !== false) {
      fjMain(_b, $request.url).then(function (b2) { $done({ body: b2 }); }).catch(function () { $done({ body: _b }); });
    } else $done({ body: _b });
  } catch (e) { $done({}); }
}

// ==================== [Fuck茧房] 官方原版纯净满血版 (Web + iPhone + iPad) ====================

let mode = 'popular';
let upmasterName = '';

if (typeof $argument !== 'undefined') {
    let modeMatch = $argument.match(/mode=([a-z]+)/);
    if (modeMatch) mode = modeMatch[1];
    let upMatch = $argument.match(/upmaster_name=([^&]+)/);
    if (upMatch) upmasterName = decodeURIComponent(upMatch[1]).trim();
}

try { var _sw = JSON.parse($persistentStore.read('yisaBiliSw') || '{}'); if (_sw.fj_on !== false) { if (_sw.fj_mode) mode = _sw.fj_mode; if (_sw.fj_up) upmasterName = _sw.fj_up; } } catch (e) {}
// 切换模式或更换UP主时，自动清空旧缓存池，下拉刷新立即生效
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
            let needCount = targetList.filter(card => card.goto === 'av').length;
            if (videoPool.length < needCount + 30) {
                await fillPool();
            }

            for (let i = 0; i < targetList.length; i++) {
                if (targetList[i].goto === 'av' && videoPool.length > 0) {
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


function pbFields(b){var out=[],i=0;function vi(){var r=0,s=0;while(true){var x=b[i++];r+=(x&127)*Math.pow(2,s);if(x<128)return r;s+=7}}while(i<b.length){var st=i,tag=vi(),fn=Math.floor(tag/8),wt=tag%8;if(wt===0){vi()}else if(wt===2){var ln=vi();i+=ln}else if(wt===5){i+=4}else if(wt===1){i+=8}else break;out.push({fn:fn,wt:wt,raw:b.slice(st,i),valStart:st})}return out}
function pbVal(b,f){var i=0;function vi(){var r=0,s=0;while(true){var x=f.raw[i++];r+=(x&127)*Math.pow(2,s);if(x<128)return r;s+=7}}vi();if(f.wt===2){var ln=vi();return f.raw.slice(i,i+ln)}return null}
function pbWrap(fn,payload){var tag=fn*8+2,head=[];var t=tag;do{var x=t%128;t=Math.floor(t/128);head.push(t?x+128:x)}while(t);var ln=payload.length;do{var y=ln%128;ln=Math.floor(ln/128);head.push(ln?y+128:y)}while(ln);var out=new Uint8Array(head.length+payload.length);out.set(head);out.set(payload,head.length);return out}
function pbJoin(parts){var n=0;parts.forEach(function(p){n+=p.length});var out=new Uint8Array(n),o=0;parts.forEach(function(p){out.set(p,o);o+=p.length});return out}
function isPromoted(item){try{var f12=pbFields(item).filter(function(f){return f.fn===12})[0];if(!f12)return false;var v=pbVal(null,f12);if(v.length<200)return true;var f4=pbFields(v).filter(function(f){return f.fn===4})[0];return f4&&pbVal(null,f4).length>500}catch(e){return false}}
function isAdItem(item){try{var f12=pbFields(item).filter(function(f){return f.fn===12})[0];if(!f12)return false;var v=pbVal(null,f12);if(v.length<200)return true;return !pbFields(v).some(function(f){return f.fn===1})}catch(e){return false}}
function filterView(b){
  var top=pbFields(b).filter(function(f){return f.fn!==7&&!(f.fn===1&&isAdItem(pbVal(null,f)))});
  top=top.map(function(f){
    if(f.fn!==5)return f.raw;
    var tabs=pbFields(pbVal(null,f)).map(function(tab){
      var tv=pbVal(null,tab);
      var parts=pbFields(tv).map(function(p){
        if(p.fn!==2)return p.raw;
        var secs=pbFields(pbVal(null,p)).map(function(s){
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

