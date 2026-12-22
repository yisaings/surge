let o;try{o=JSON.parse($response.body)}catch(e){$done({})}
let walk=x=>{if(Array.isArray(x))return x.filter(i=>!(i&&typeof i==='object'&&(/banner|advert|popup/i.test(i.type||i.cardType||i.moduleType||'')))).map(walk);if(x&&typeof x==='object'){for(let k in x){if(/banner|advert|popup|floatLayer|splash/i.test(k))x[k]=Array.isArray(x[k])?[]:null;else x[k]=walk(x[k])}return x}return x};
$done({body:JSON.stringify(walk(o))});
