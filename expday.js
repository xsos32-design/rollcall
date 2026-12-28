/* 屆期提醒（資料：營三部 SA 屆期表）；只顯示在畫面、不進點名回報
   條碼申請規則：到期前 3／2／1 個月各申請一次，進入前一週就要申請。下架：剩 30 天（Godiva、總效期 7 個月內剩 15 天） */
(function(){
var API="https://script.google.com/macros/s/AKfycbxwsx9JJLaUBCJdC2WS5k9eKBrx1b5OHH1FhyA9XReiPYkMi2cek3Pvxswy2selR46l/exec?k=sa-exp-2026",SITE="https://xsos32-design.github.io/expiry/";
var LOGS=[],PAN=null,MSG="",PH={},PV=null,LOTS=null,ST="loading",OPEN={},COPY="";
try{LOTS=JSON.parse(localStorage.getItem("rc_exp")||"null")}catch(e){}
function pd(s){var a=s.split("-").map(Number);return new Date(a[0],a[1]-1,a[2]);}
function addM(d,n){var r=new Date(d.getFullYear(),d.getMonth()+n,d.getDate());if(r.getDate()!==d.getDate())r.setDate(0);return r;}
function addD(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);}
function md(d){return (d.getMonth()+1)+"/"+d.getDate();}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]});}
function fx(l){return l.mo?l.exp.slice(0,7).replace("-","/"):l.exp.replace(/-/g,"/");}
function key(l){return l.code||l.name;}
function pkey(l){return l.cat+"_"+(l.code||Array.from(l.name).reduce(function(h,c){return (h*31+c.charCodeAt(0))>>>0},7).toString(36));}
function img(l){var P=window.PIMG||{};return PH[pkey(l)]||(l.code&&P[l.code])||P[pkey(l)]||"";}
function pullD(l){if(l.cat!=="07")return null;var s=/godiva/i.test((l.brand||"")+l.name)||l.sl==="7"||(l.sl!=="8"&&LOTS.some(function(x){return x.sl==="7"&&key(x)===key(l)}));return addD(pd(l.exp),s?-15:-30);}
/* 負責人：讀「管貨責任分配表」（promotion/owner.html），換人改那邊就好；讀不到用下面這份 */
var TEAM=[[1,"陳雨彤","Anthon Berg、Belgian、Brown & Haley"],[1,"朱韋任","Butlers、Storck"],[1,"黃家伶","Chupa Chups、DAIKO、Haribo"],[1,"陳世傑","F.N.A、FAZER"],[1,"黃琮友","Ferrero、Guylian、Himan"],[1,"李承屏","Godiva"],[1,"沙上智","Kobe Fugetsudo、Modernline"],[1,"蔡亞璇","LINDT"],[1,"林洧盈","M&M'S、北壽心、名鐵協商"],[1,"吳慶鴻","Nestle、PEZ、Shi Le Po"],[1,"陳思諭","Venchi、Loc Maria、Lotte"],[1,"陳芷琳","時思、10 大類"],[1,"湯文愷","Hawaiian Host、Hershey"],[2,"何祐銓","Anthon Berg、Belgian、Brown & Haley"],[2,"林雅雯","Butlers、Storck"],[2,"林軒弘","Chupa Chups、DAIKO、Haribo"],[2,"賴姿伶","F.N.A、FAZER"],[2,"孟憲鴻","Ferrero、Guylian、Himan"],[2,"麥嘉琪","Godiva"],[2,"梁雅棋","Kobe Fugetsudo、Modernline"],[2,"李郁欣","LINDT"],[2,"沈嘉翎","M&M'S、北壽心、名鐵協商"],[2,"李欣","Nestle、PEZ、Shi Le Po"],[2,"羅羽希","Venchi、Loc Maria、Lotte"],[2,"張語昕","時思、10 大類"],[2,"郭瑋玲","Hawaiian Host、Hershey"],[1,"陳泂圖","08 菸類"],[1,"謝宛茹","08 菸類"],[2,"蔡宗樺","08 菸類"],[2,"黃珮筑","08 菸類"]],WHO="";
try{WHO=localStorage.getItem("rc_exp_who")||"";TEAM=JSON.parse(localStorage.getItem("rc_exp_team")||"null")||TEAM}catch(e){}
function nb(s){return String(s||"").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g,"");}
function brand(l){if(l.cat==="08")return "08 菸類";if(l.brand)return l.brand;var n=l.name;return /kit ?kat/i.test(n)?"Nestle":/kinder|nutella|hanuta|健達/i.test(n)?"Ferrero":/lind(t|or)/i.test(n)?"LINDT":/[rp]ifai/i.test(n)?"Himan":/godiva/i.test(n)?"Godiva":"";}
function has(t,l){var b=nb(brand(l));return !!b&&t[2].split("、").some(function(x){return nb(x)===b});}
function wt(){return TEAM.find(function(t){return t[0]+"|"+t[1]===WHO});}
function mine(l){if(!WHO)return true;if(WHO==="none")return !TEAM.some(function(t){return has(t,l)});var t=wt();return t?has(t,l):true;}
function team(){fetch("/promotion/owner.html").then(function(r){return r.text()}).then(function(h){var a=h.match(/"team": (\[[\s\S]*?\]), "un"/),b=h.match(/"etc": (\{[\s\S]*?\]\]\})/),T=[];if(!a)return;JSON.parse(a[1]).forEach(function(t){t.names.forEach(function(n){T.push([t.g,n,t.label])})});
 if(b){var o=JSON.parse(b[1]);["1","2"].forEach(function(g){(o[g]||[]).forEach(function(x){if(/^08/.test(x[0]))x[1].split("、").forEach(function(n){T.push([+g,n,"08 菸類"])})})})}
 if(T.length){TEAM=T;try{localStorage.setItem("rc_exp_team",JSON.stringify(T))}catch(e){}draw();}}).catch(function(){});}
function picker(){var h='<label class="xw"><span>負責人</span><select aria-label="選負責人"><option value="">全部人</option>';[1,2].forEach(function(g){h+='<optgroup label="'+(g===1?"一組":"二組")+'">';TEAM.forEach(function(t){if(t[0]===g){var v=t[0]+"|"+t[1];h+='<option value="'+esc(v)+'"'+(v===WHO?" selected":"")+'>'+esc(t[1])+'（'+esc(t[2])+'）</option>';}});h+='</optgroup>';});
 return h+'<option value="none"'+(WHO==="none"?" selected":"")+'>還沒分配負責人的品牌</option></select></label>';}
/* 和屆期表 applyNow 同一套算法，只是把「今天」換成點選的那天 */
function apply(l,base){if(pd(l.exp)<=base)return null;for(var k=1;k<=3;k++){var e=addM(pd(l.exp),-k);if(base>=addD(e,-7))return (l.apply&&l.apply[k])?null:{k:k,by:e,late:base>=e};}return null;}
/* 已經申請過的：目前這一輪（最近的 k 個月）有紀錄就列出來 */
function doneK(l,base){if(pd(l.exp)<=base)return 0;for(var k=1;k<=3;k++)if(base>=addD(addM(pd(l.exp),-k),-7))return l.apply&&l.apply[k]?k:0;return 0;}
function hist(l){return [3,2,1].filter(function(k){return l.apply&&l.apply[k]}).map(function(k){var a=l.apply[k];return '✓ '+k+' 個月條碼 '+md(new Date(a.at))+' 申請'+(a.by?'（'+esc(a.by)+'）':'')}).join('<br>');}
function nextT(l,k){for(var j=k-1;j>=1;j--)if(!(l.apply&&l.apply[j]))return '下次 '+md(addD(addM(pd(l.exp),-j),-7))+' 起申請 '+j+' 個月條碼';return '條碼都申請完了';}
function calc(base){var o={now:[],late:[],pull:[],done:[],rest:[]};(LOTS||[]).forEach(function(l){if(!(l.qty>0)||l.pulled||!l.exp||!mine(l))return;
 var a=apply(l,base);if(a)(a.late?o.late:o.now).push({l:l,k:a.k,by:a.by});
 var dk=doneK(l,base);if(dk)o.done.push({l:l,k:dk,by:new Date(l.apply[dk].at)});
 var p=pullD(l);if(pd(l.exp)<=base||(p&&base>=p))o.pull.push({l:l,p:p||pd(l.exp)});else if(!a&&!dk&&WHO)o.rest.push({l:l,by:pd(l.exp)});});
 function s(x,y){return (x.l.store||"").localeCompare(y.l.store||"")||(x.by||x.p)-(y.by||y.p)||(x.l.exp<y.l.exp?-1:1);}
 o.now.sort(s);o.late.sort(s);o.pull.sort(s);o.rest.sort(s);o.done.sort(function(x,y){return y.by-x.by});return o;}
function rows(a,f,m){var h="",st=null;a.forEach(function(x){var l=x.l,id=esc(l.id);if(m!=="done"&&l.store!==st){st=l.store;h+='<div class="xs">'+esc(st||"店別未填")+'</div>';}
 var im=img(l),hs=hist(l),pk=m+"|"+l.id,act="";
 function bt(kind,t,c){var on=PAN&&PAN.key===pk&&PAN.kind===kind;return '<button type="button" class="xb '+c+(on?" on":"")+'" data-p="'+esc(pk)+'" data-k="'+kind+'" data-n="'+(x.k||0)+'" aria-expanded="'+on+'">'+t+'</button>';}
 if(m==="now"||m==="late")act+=bt("apply","已申請","g");
 if(m==="done")act+=bt("date","改申請日期","g")+bt("undo","取消已申請","");
 if(m==="pull")act+=bt("pull","已下架","r");
 if(m!=="done")act+=bt("sold","售出","");
 h+='<div class="xq"><div class="xr">'+(im?'<button type="button" class="xi" data-i="'+id+'" aria-label="看 '+esc(l.name)+' 大圖"><img src="'+esc(im)+'" alt="" loading="lazy"></button>':'<span class="xi no">無圖</span>')+'<div class="xt"><b>'+esc(l.name)+'</b><span>'+(m==="done"?esc(l.store||"")+'　':'')+'效期 '+fx(l)+'　'+l.qty+' 個　'+f(x)+'</span>'+(hs?'<span class="xy">'+hs+'</span>':'')+'</div></div><div class="xk">'+act+'</div>'+(PAN&&PAN.key===pk?panel(l):'')+'</div>';});return h;}
/* 打勾：先在這裡選日期／數量，按確認才寫進屆期表 */
function ymd(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}
function names(){var a=[];try{[R1,R2].forEach(function(r){r.forEach(function(p){if(a.indexOf(p[1])<0)a.push(p[1])})})}catch(e){}return a;}
function oper(){var b="";try{b=localStorage.getItem("rc_exp_by")||(localStorage.getItem("rc_myname")||"").split("|")[1]||""}catch(e){}return b;}
function byBox(){var c=PAN.by,a=names();if(c&&a.indexOf(c)<0)a.unshift(c);return '<label>記錄人<select data-f="by"><option value="">選名字</option>'+a.map(function(n){return '<option'+(n===c?" selected":"")+'>'+esc(n)+'</option>'}).join("")+'</select></label>';}
function dateBox(t){var d=new Date();return '<label>'+t+'<input type="date" data-f="date" value="'+PAN.date+'" max="'+ymd(d)+'"></label>';}
function panel(l){var k=PAN.kind,h='<div class="xf">',go="";
 if(k==="apply"){h+=dateBox("哪天申請的")+byBox();go="確認已申請";}
 if(k==="all"){h+='<div class="xn">會把這 '+PAN.ids.length+' 批都記成已申請，用同一個日期。</div>'+dateBox("哪天申請的")+byBox();go="確認 "+PAN.ids.length+" 批都已申請";}
 if(k==="date"){h+=dateBox("申請日期改成")+byBox();go="確認修改";}
 if(k==="undo"){h+='<div class="xn">取消後會回到要申請的清單。</div>'+byBox();go="確認取消";}
 if(k==="pull"){h+='<div class="xn">這批 '+l.qty+' 個全部下架，不再提醒。</div>'+byBox();go="確認已下架";}
 if(k==="sold"){h+='<div class="xz"><span>賣出幾個</span><button type="button" data-s="-1" aria-label="少一個">−</button><b>'+PAN.n+'</b><button type="button" data-s="1" aria-label="多一個">＋</button><button type="button" class="w" data-s="all">全部 '+l.qty+' 個</button></div><div class="xn">賣出後剩 '+(l.qty-PAN.n)+' 個'+(l.qty-PAN.n?"":"，這批就不再提醒")+'</div>'+byBox();go="確認售出 "+PAN.n+" 個";}
 return h+(PAN.err?'<div class="xe" role="alert">'+esc(PAN.err)+'</div>':'')+'<div class="xg"><button type="button" class="y" data-go="1"'+(PAN.busy?" disabled":"")+'>'+(PAN.busy?"儲存中…":go)+'</button><button type="button" data-no="1"'+(PAN.busy?" disabled":"")+'>先不要</button></div></div>';}
var MT;function say(t,bad){MSG=(bad?"":"✓ ")+t;draw();clearTimeout(MT);MT=setTimeout(function(){MSG="";var m=document.querySelector("#expbar .xm");if(m)m.style.display="none";},6000);}
function get(){return fetch(API+"&t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw 0;return j;});}
function keep(){try{localStorage.setItem("rc_exp",JSON.stringify(LOTS))}catch(e){}}
/* 先抓最新資料再改，免得蓋掉別人剛改的；ed(批) 回傳 {l:新批,t:紀錄名稱,to:改後數量}，回傳字串＝不能改的原因 */
function save(ids,by,ed,ok){PAN.busy=1;PAN.err="";draw();get().then(function(j){var ops=[],bad="",n=0,at=Date.now(),nl={},lg=[];
  ids.forEach(function(id){var l=j.lots.find(function(x){return String(x.id)===String(id)}),r=l?ed(l):"這批已經不在屆期表了";if(typeof r==="string"){bad=r;return;}n++;nl[id]=r.l;
   var g={id:at.toString(36)+Math.random().toString(36).slice(2,7),t:r.t,lot:l.id,cat:l.cat,name:l.name,exp:l.exp,from:l.qty,to:r.to,by:by,at:at};lg.push(g);ops.push({a:"putLot",d:r.l},{a:"putLog",d:g});});
  LOTS=j.lots;LOGS=j.logs||[];if(!n){PAN.busy=0;PAN.err=bad;keep();draw();if(!document.querySelector("#expbar .xe")){PAN=null;say(bad,1);}return;}
  return fetch(API.split("?")[0],{method:"POST",body:JSON.stringify({k:"sa-exp-2026",ops:ops})}).then(function(r){return r.json()}).then(function(q){if(!q.ok)throw 0;
   LOTS=LOTS.map(function(x){return nl[x.id]||x});LOGS=lg.concat(LOGS);ST="ok";keep();try{localStorage.setItem("rc_exp_by",by)}catch(e){}PAN=null;say(ok(n));});
 }).catch(function(){if(PAN){PAN.busy=0;PAN.err="沒存成功，請看一下網路再按一次";}draw();});}
function commit(){var p=PAN,by=p.by,at=0;if(!by){p.err="請先選記錄人";return draw();}
 if(p.kind==="apply"||p.kind==="all"||p.kind==="date"){if(!p.date){p.err="請選日期";return draw();}if(p.date>ymd(new Date())){p.err="日期不能選還沒到的日子";return draw();}at=p.date===ymd(new Date())?Date.now():pd(p.date).getTime()+432e5;}
 var dt=at?md(new Date(at)):"";
 function put(l,k){var a={};for(var i in l.apply||{})a[i]=l.apply[i];a[k]={by:by,at:at};return Object.assign({},l,{apply:a});}
 if(p.kind==="apply"||p.kind==="all"){var ks=p.ks;return save(p.ids,by,function(l){var k=ks[l.id];if(l.apply&&l.apply[k])return "已經有人記過申請了";if(!(l.qty>0)||l.pulled)return "這批已經賣完或下架了";return {l:put(l,k),t:"申請屆期條碼（"+k+"個月）"+dt+" 申請",to:l.qty};},function(n){return "已記錄 "+n+" 批，"+dt+" 申請";});}
 if(p.kind==="date")return save(p.ids,by,function(l){return {l:put(l,p.k),t:"修改條碼申請日（"+p.k+"個月）→"+dt,to:l.qty};},function(){return "申請日期改成 "+dt;});
 if(p.kind==="undo")return save(p.ids,by,function(l){var a=Object.assign({},l.apply||{});delete a[p.k];return {l:Object.assign({},l,{apply:a}),t:"取消條碼申請（"+p.k+"個月）",to:l.qty};},function(){return "已取消，回到要申請的清單";});
 if(p.kind==="pull")return save(p.ids,by,function(l){if(l.pulled)return "這批已經下架了";return {l:Object.assign({},l,{pulled:{by:by,at:Date.now()}}),t:"下架",to:0};},function(){return "已下架";});
 if(p.kind==="sold")return save(p.ids,by,function(l){if(l.pulled||!(l.qty>0))return "這批已經賣完或下架了";if(p.n>l.qty){p.n=l.qty;return "現在只剩 "+l.qty+" 個，數量已幫你改好，請再按一次";}return {l:Object.assign({},l,{qty:l.qty-p.n}),t:"賣出",to:l.qty-p.n};},function(){return "已售出 "+p.n+" 個";});}
/* 今天售出／下架的，可以復原 */
function today(){var d0=new Date();d0.setHours(0,0,0,0);var a=[];LOGS.filter(function(g){return g&&g.at>=d0.getTime()}).sort(function(x,y){return x.at-y.at}).forEach(function(g){if(g.t==="賣出"||g.t==="下架"){a.push(g);return;}
  var u=/^復原：?(賣出|下架)$/.exec(g.t||"");if(u)for(var i=a.length-1;i>=0;i--)if(a[i].lot===g.lot&&a[i].t===u[1]){a.splice(i,1);break;}});
 return a.reverse().filter(function(g){var l=LOTS.find(function(x){return x.id===g.lot});return l&&mine(l);});}
function todayH(){var a=today();if(!a.length)return "";return '<details class="xd" data-x="today"'+(OPEN.today?" open":"")+'><summary>今天售出、下架的<em>'+a.length+' 筆</em></summary>'+a.map(function(g){var l=LOTS.find(function(x){return x.id===g.lot}),pk="today|"+g.id,on=PAN&&PAN.key===pk;
  return '<div class="xq"><div class="xt"><b>'+esc(g.name)+'</b><span>'+esc(l.store||"")+'　效期 '+fx(l)+'　'+(g.t==="賣出"?"售出 "+(g.from-g.to)+" 個，剩 "+l.qty+" 個":"下架 "+g.from+" 個")+'（'+esc(g.by)+'）</span></div><div class="xk"><button type="button" class="xb'+(on?" on":"")+'" data-u="'+esc(g.id)+'"'+(on&&PAN.busy?" disabled":"")+'>'+(on?(PAN.busy?"儲存中…":"再按一次復原"):"復原")+'</button></div>'+(on&&PAN.err?'<div class="xe" role="alert">'+esc(PAN.err)+'</div>':'')+'</div>';}).join("")+'</details>';}
function undo(id){var g=LOGS.find(function(x){return x.id===id}),pk="today|"+id;if(!g)return;if(!PAN||PAN.key!==pk){PAN={key:pk,kind:"re"};return draw();}
 save([g.lot],oper()||g.by,function(l){if(g.t==="賣出")return {l:Object.assign({},l,{qty:l.qty+(g.from-g.to)}),t:"復原：賣出",to:l.qty+(g.from-g.to)};var x=Object.assign({},l);delete x.pulled;return {l:x,t:"復原：下架",to:l.qty};},function(){return "已復原";});}
function sec(id,cls,t,a,f){if(!a.length)return "";var k=PAN&&PAN.key==="all|"+id;return '<details class="'+cls+'" data-x="'+id+'"'+(OPEN[id]?" open":"")+'><summary>'+t+'<em>'+a.length+' 批</em></summary>'+((id==="now"||id==="late")&&a.length>1?'<button type="button" class="xb g wd'+(k?" on":"")+'" data-all="'+id+'">這 '+a.length+' 批都申請過了，一次打勾</button>'+(k?panel():''):'')+rows(a,f,id)+'</details>';}
function draw(){var el=document.getElementById("expbar");if(!el)return;if(typeof curD==="undefined"||!curD){el.innerHTML="";return;}
 var base=new Date(YEAR,MONTH-1,curD),head='<div class="xh">🏷️ 屆期提醒・'+MONTH+'/'+curD+'<a href="'+SITE+'" target="_blank" rel="noopener">開屆期表</a></div>'+picker();
 function bind(){var s=el.querySelector("select");if(s)s.onchange=function(){WHO=s.value;try{localStorage.setItem("rc_exp_who",WHO)}catch(e){}PAN=null;OPEN=WHO?{now:1,late:1,pull:1,rest:1}:{};draw();};}
 if(!LOTS){el.innerHTML=head+'<div class="xn">'+(ST==="err"?"屆期表連不上，稍後再點日期":"讀取屆期表中…")+'</div>';bind();return;}
 var o=calc(base),t=wt(),nm=t?t[1]:WHO==="none"?"沒有負責人":"";
 COPY=o.now.length?MONTH+"/"+curD+(nm?" "+nm:"")+" 要申請屆期條碼\n"+["2140","2153"].map(function(s){var a=o.now.filter(function(x){return x.l.store===s});return a.length?"\n"+s+"\n"+a.map(function(x){return x.l.name+"\n"+fx(x.l)+"*"+x.l.qty+"｜"+x.k+"個月條碼，"+md(x.by)+"前申請"}).join("\n"):""}).filter(Boolean).join("\n"):"";
 var bs=[];o.now.concat(o.late,o.pull,o.rest).forEach(function(x){var b=brand(x.l)||"沒填品牌";if(bs.indexOf(b)<0)bs.push(b)});
 el.innerHTML=head+(MSG?'<div class="xm" role="status">'+esc(MSG)+'</div>':'')+(WHO==="none"&&bs.length?'<div class="xn">'+esc(bs.join("、"))+'</div>':"")+(o.now.length||o.late.length||o.pull.length?"":'<div class="xn">'+(nm&&!o.rest.length&&!o.done.length?esc(nm)+' 負責的品牌目前沒有登錄在屆期表':'這天沒有要申請條碼或下架的')+'</div>')
  +sec("now","xa","要申請屆期條碼",o.now,function(x){return x.k+' 個月條碼，<i>'+md(x.by)+' 前申請</i>'})
  +(o.now.length?'<button type="button" class="xc">複製條碼申請清單</button>':"")
  +sec("late","xl","過了申請期限、還沒按已申請",o.late,function(x){return x.k+' 個月條碼，'+md(x.by)+' 前要申請'})
  +sec("pull","xp","該下架",o.pull,function(x){return '下架日 '+md(x.p)})
  +sec("done","xd","已申請條碼的",o.done,function(x){return '<i>'+nextT(x.l,x.k)+'</i>'})
  +todayH()
  +sec("rest","xo","其他有登錄效期的",o.rest,function(x){return '還有 '+Math.round((x.by-base)/864e5)+' 天到期'})
  +(ST==="err"?'<div class="xn">屆期表連不上，顯示上次的資料</div>':"");
 el.querySelectorAll("details").forEach(function(d){d.addEventListener("toggle",function(){OPEN[d.dataset.x]=d.open;});});
 bind();
 el.querySelectorAll(".xb[data-k]").forEach(function(b){b.onclick=function(){var pk=b.dataset.p,kd=b.dataset.k,k=+b.dataset.n;if(PAN&&PAN.busy)return;if(PAN&&PAN.key===pk&&PAN.kind===kd){PAN=null;return draw();}
  var id=pk.slice(pk.indexOf("|")+1),l=LOTS.find(function(x){return String(x.id)===id}),ks={};ks[id]=k;PAN={key:pk,kind:kd,ids:[id],ks:ks,k:k,n:1,by:oper(),date:ymd(kd==="date"&&l.apply&&l.apply[k]?new Date(l.apply[k].at):new Date())};draw();};});
 el.querySelectorAll("[data-all]").forEach(function(b){b.onclick=function(){var id=b.dataset.all,ks={};if(PAN&&PAN.busy)return;if(PAN&&PAN.key==="all|"+id){PAN=null;return draw();}o[id].forEach(function(x){ks[x.l.id]=x.k});PAN={key:"all|"+id,kind:"all",ids:o[id].map(function(x){return x.l.id}),ks:ks,by:oper(),date:ymd(new Date())};draw();};});
 el.querySelectorAll("[data-u]").forEach(function(b){b.onclick=function(){if(!(PAN&&PAN.busy))undo(b.dataset.u);};});
 el.querySelectorAll(".xf [data-f]").forEach(function(i){i.onchange=function(){PAN[i.dataset.f]=i.value;};});
 el.querySelectorAll(".xf [data-s]").forEach(function(b){b.onclick=function(){var l=LOTS.find(function(x){return String(x.id)===String(PAN.ids[0])}),s=b.dataset.s;PAN.n=s==="all"?l.qty:Math.min(l.qty,Math.max(1,PAN.n+ +s));draw();};});
 el.querySelectorAll(".xf [data-go]").forEach(function(b){b.onclick=commit;});el.querySelectorAll(".xf [data-no]").forEach(function(b){b.onclick=function(){PAN=null;draw();};});
 el.querySelectorAll(".xi[data-i]").forEach(function(b){b.onclick=function(){var l=LOTS.find(function(x){return String(x.id)===b.dataset.i});if(l)big(l);};b.firstChild.onerror=function(){var s=document.createElement("span");s.className="xi no";s.textContent="無圖";b.replaceWith(s);};});
 var b=el.querySelector(".xc");if(b)b.onclick=function(){function ok(){b.textContent="已複製";setTimeout(function(){b.textContent="複製條碼申請清單"},1600);}
  function old(){var t=document.createElement("textarea");t.value=COPY;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();try{document.execCommand("copy");ok()}catch(e){b.textContent="複製失敗，請再按一次"}t.remove();}
  if(navigator.clipboard)navigator.clipboard.writeText(COPY).then(ok,old);else old();};}
function bind0(){if(WHO)OPEN={now:1,late:1,pull:1,rest:1};}
var LB;function shut(){LB.classList.remove("on");document.documentElement.style.overflow="";}
function big(l){if(!LB){LB=document.createElement("div");LB.id="xlb";LB.setAttribute("role","dialog");LB.setAttribute("aria-modal","true");LB.setAttribute("aria-label","商品大圖");LB.innerHTML='<div class="lh"><div class="lt"></div><button type="button" aria-label="關閉大圖">×</button></div><div class="lv"><img alt=""></div><div class="lp">點圖再放大，點空白處關閉</div>';document.body.appendChild(LB);
  LB.addEventListener("click",function(e){if(e.target.tagName==="IMG"){var v=LB.querySelector(".lv"),r=e.target.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;if(v.classList.toggle("z")){v.scrollLeft=e.target.offsetWidth*fx-v.clientWidth/2;v.scrollTop=e.target.offsetHeight*fy-v.clientHeight/2;}}else if(!e.target.closest(".lt"))shut();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&LB.classList.contains("on"))shut();});}
 LB.querySelector(".lv").classList.remove("z");LB.querySelector("img").src=img(l);LB.querySelector(".lt").innerHTML='<b>'+esc(l.name)+'</b><span>'+esc(l.store||"")+'　效期 '+fx(l)+'　'+l.qty+' 個</span>';LB.classList.add("on");document.documentElement.style.overflow="hidden";}
function pics(pv){if(pv===PV)return;fetch(API+"&photos=1&t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j.ok){PV=j.pv;PH=j.photos||{};if(!PAN)draw();}}).catch(function(){});}
function load(){fetch(API+"&t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw 0;if(PAN)return;LOTS=j.lots;LOGS=j.logs||[];ST="ok";try{localStorage.setItem("rc_exp",JSON.stringify(LOTS))}catch(e){}draw();pics(j.pv);}).catch(function(){ST="err";if(!PAN)draw();});}
var css=document.createElement("style");css.textContent='#expbar{margin:12px 0;border:1.5px solid rgba(94,200,255,.5);border-radius:14px;padding:10px 12px;background:rgba(94,200,255,.05);text-align:left;font-family:"Microsoft JhengHei","微軟正黑體","Noto Sans TC",sans-serif}#expbar:empty{display:none}#expbar .xh{font-weight:900;font-size:14px;color:#8fd6ff;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}#expbar .xh a{font-size:13px;color:#8fd6ff;padding:8px 0 8px 12px}#expbar .xn{font-size:13px;color:#b8c4d2;padding:4px 0}#expbar summary{cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:900;font-size:15px;border-top:1px solid rgba(255,255,255,.1);list-style:none}#expbar summary::-webkit-details-marker{display:none}#expbar summary::before{content:"▸";margin-right:2px}#expbar details[open] summary::before{content:"▾"}#expbar summary em{font-style:normal;margin-left:auto;border-radius:999px;padding:2px 10px;color:#05070a;background:#8fd6ff;white-space:nowrap}#expbar .xa summary{color:#ffd166}#expbar .xa em{background:#ffd166}#expbar .xl summary{color:#c9d3df}#expbar .xl em{background:#c9d3df}#expbar .xp summary{color:#ff9fb2}#expbar .xp em{background:#ff9fb2}#expbar .xs{font-weight:900;font-size:13px;color:#8fd6ff;margin:8px 0 2px}#expbar .xr{display:flex;align-items:center;gap:10px}#expbar .xq{padding:8px 0;border-bottom:1px solid rgba(255,255,255,.09)}#expbar .xr .xy{display:block;color:#7ff0c0;margin-top:2px}#expbar .xk{display:flex;gap:8px;margin-top:8px}#expbar .xk:empty{display:none}#expbar .xb{flex:1;min-height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.06);color:#eef3f8;font-weight:900;font-size:14px;font-family:inherit;padding:0 8px}#expbar .xb.g{border-color:#3ddc97;color:#7ff0c0;background:rgba(61,220,151,.1)}#expbar .xb.r{border-color:#ff9fb2;color:#ff9fb2;background:rgba(255,159,178,.1)}#expbar .xb.on{outline:2px solid currentColor}#expbar .xb.wd{width:100%;margin:2px 0 6px}#expbar .xf{margin-top:8px;padding:10px;border-radius:12px;background:rgba(143,214,255,.09);border:1px solid rgba(143,214,255,.35)}#expbar .xf label{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0 8px;font-weight:900;font-size:14px;color:#eef3f8}#expbar .xf input,#expbar .xf select{width:62%;min-width:0;min-height:44px;box-sizing:border-box;font-size:16px;font-family:inherit;border-radius:10px;border:1px solid rgba(143,214,255,.6);background:#0d1620;color:#eef3f8;color-scheme:dark;padding:0 10px;-webkit-appearance:none;appearance:none}#expbar .xz{display:flex;align-items:center;gap:8px;color:#eef3f8;font-weight:900;font-size:14px;flex-wrap:wrap}#expbar .xz b{min-width:30px;text-align:center;font-size:20px}#expbar .xz button{min-width:44px;min-height:44px;border-radius:10px;border:1px solid rgba(143,214,255,.6);background:#0d1620;color:#eef3f8;font-size:20px;font-weight:900;font-family:inherit}#expbar .xz .w{font-size:14px;padding:0 12px;margin-left:auto}#expbar .xg{display:flex;gap:8px;margin-top:6px}#expbar .xg button{flex:1;min-height:46px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#eef3f8;font-weight:900;font-size:15px;font-family:inherit}#expbar .xg .y{flex:2;background:#3ddc97;border-color:#3ddc97;color:#05140d}#expbar .xg button:disabled{opacity:.6}#expbar .xe{color:#ff9fb2;font-weight:900;font-size:14px;padding:4px 0}#expbar .xm{background:rgba(61,220,151,.16);border:1px solid #3ddc97;color:#7ff0c0;border-radius:10px;padding:10px 12px;font-weight:900;font-size:14px;margin-bottom:8px}#expbar .xd summary{color:#7ff0c0}#expbar .xd em{background:#7ff0c0}#expbar .xr b{display:block;font-size:14px;color:#eef3f8;overflow-wrap:anywhere}#expbar .xr span{font-size:12.5px;color:#b8c4d2}#expbar .xr i{font-style:normal;color:#ffd166}#expbar .xw{display:flex;align-items:center;gap:10px;margin:2px 0 8px}#expbar .xw span{flex:none;font-weight:900;font-size:14px;color:#eef3f8}#expbar .xw select{flex:1;min-width:0;width:100%;min-height:46px;font-size:16px;font-family:inherit;border-radius:10px;border:1px solid rgba(143,214,255,.6);background:#0d1620;color:#eef3f8;padding:0 10px}#expbar .xo summary{color:#8fd6ff}#expbar .xt{min-width:0;flex:1}#expbar .xi{flex:none;width:60px;height:60px;padding:3px;border:0;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:zoom-in}#expbar .xi img{max-width:100%;max-height:100%;object-fit:contain;display:block}#expbar .xi.no{background:rgba(255,255,255,.08);color:#b8c4d2;font-size:12px;cursor:default}#xlb{position:fixed;inset:0;z-index:99999;background:rgba(5,7,10,.96);display:none;flex-direction:column;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);font-family:"Microsoft JhengHei","微軟正黑體","Noto Sans TC",sans-serif}#xlb.on{display:flex}#xlb .lh{display:flex;align-items:flex-start;gap:10px;padding:12px 14px}#xlb .lt{flex:1;min-width:0;text-align:left}#xlb .lt b{display:block;color:#eef3f8;font-size:17px;overflow-wrap:anywhere}#xlb .lt span{color:#c9d3df;font-size:14px}#xlb .lh button{flex:none;width:48px;height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font-size:26px;line-height:1}#xlb .lv{flex:1;min-height:0;overflow:auto;display:flex;align-items:center;justify-content:center;padding:0 10px}#xlb .lv img{width:100%;height:100%;object-fit:contain;cursor:zoom-in}#xlb .lv.z{display:block}#xlb .lv.z img{width:250%;height:auto;max-width:none;cursor:zoom-out}#xlb .lp{text-align:center;color:#b8c4d2;font-size:13px;padding:10px}#expbar .xc{width:100%;min-height:44px;margin:4px 0 8px;border-radius:10px;border:1px solid #ffd166;background:rgba(255,209,102,.12);color:#ffd166;font-weight:900;font-size:14px}';
document.head.appendChild(css);
var lb=document.getElementById("leadbox"),box=document.createElement("div");box.id="expbar";lb.parentNode.insertBefore(box,lb);
var _s=window.sel;window.sel=function(){if(!(PAN&&PAN.busy))PAN=null;_s.apply(this,arguments);draw();};
bind0();draw();load();team();var ps=document.createElement("script");ps.src="/expiry/pimg.js?v=1";ps.onload=draw;document.head.appendChild(ps);document.addEventListener("visibilitychange",function(){if(!document.hidden)load();});
window.__exp={pan:function(){return PAN},logs:function(){return LOGS},mine:mine,brand:brand,team:function(){return TEAM},who:function(w){WHO=w},calc:calc,set:function(x){LOTS=x},draw:draw};
})();
