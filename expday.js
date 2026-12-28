/* 屆期提醒（資料：營三部 SA 屆期表）；只顯示在畫面、不進點名回報
   條碼申請規則：到期前 3／2／1 個月各申請一次，進入前一週就要申請。下架：剩 30 天（Godiva、總效期 7 個月內剩 15 天） */
(function(){
var API="https://script.google.com/macros/s/AKfycbxwsx9JJLaUBCJdC2WS5k9eKBrx1b5OHH1FhyA9XReiPYkMi2cek3Pvxswy2selR46l/exec?k=sa-exp-2026",SITE="https://xsos32-design.github.io/expiry/";
var PH={},PV=null,LOTS=null,ST="loading",OPEN={},COPY="";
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
function calc(base){var o={now:[],late:[],pull:[],rest:[]};(LOTS||[]).forEach(function(l){if(!(l.qty>0)||l.pulled||!l.exp||!mine(l))return;
 var a=apply(l,base);if(a)(a.late?o.late:o.now).push({l:l,k:a.k,by:a.by});
 var p=pullD(l);if(pd(l.exp)<=base||(p&&base>=p))o.pull.push({l:l,p:p||pd(l.exp)});else if(!a&&WHO)o.rest.push({l:l,by:pd(l.exp)});});
 function s(x,y){return (x.l.store||"").localeCompare(y.l.store||"")||(x.by||x.p)-(y.by||y.p)||(x.l.exp<y.l.exp?-1:1);}
 o.now.sort(s);o.late.sort(s);o.pull.sort(s);o.rest.sort(s);return o;}
function rows(a,f){var h="",st=null;a.forEach(function(x){if(x.l.store!==st){st=x.l.store;h+='<div class="xs">'+esc(st||"店別未填")+'</div>';}
 var im=img(x.l);h+='<div class="xr">'+(im?'<button type="button" class="xi" data-i="'+esc(x.l.id)+'" aria-label="看 '+esc(x.l.name)+' 大圖"><img src="'+esc(im)+'" alt="" loading="lazy"></button>':'<span class="xi no">無圖</span>')+'<div class="xt"><b>'+esc(x.l.name)+'</b><span>效期 '+fx(x.l)+'　'+x.l.qty+' 個　'+f(x)+'</span></div></div>';});return h;}
function sec(id,cls,t,a,f){if(!a.length)return "";return '<details class="'+cls+'" data-x="'+id+'"'+(OPEN[id]?" open":"")+'><summary>'+t+'<em>'+a.length+' 批</em></summary>'+rows(a,f)+'</details>';}
function draw(){var el=document.getElementById("expbar");if(!el)return;if(typeof curD==="undefined"||!curD){el.innerHTML="";return;}
 var base=new Date(YEAR,MONTH-1,curD),head='<div class="xh">🏷️ 屆期提醒・'+MONTH+'/'+curD+'<a href="'+SITE+'" target="_blank" rel="noopener">開屆期表</a></div>'+picker();
 function bind(){var s=el.querySelector("select");if(s)s.onchange=function(){WHO=s.value;try{localStorage.setItem("rc_exp_who",WHO)}catch(e){}OPEN=WHO?{now:1,late:1,pull:1,rest:1}:{};draw();};}
 if(!LOTS){el.innerHTML=head+'<div class="xn">'+(ST==="err"?"屆期表連不上，稍後再點日期":"讀取屆期表中…")+'</div>';bind();return;}
 var o=calc(base),t=wt(),nm=t?t[1]:WHO==="none"?"沒有負責人":"";
 COPY=o.now.length?MONTH+"/"+curD+(nm?" "+nm:"")+" 要申請屆期條碼\n"+["2140","2153"].map(function(s){var a=o.now.filter(function(x){return x.l.store===s});return a.length?"\n"+s+"\n"+a.map(function(x){return x.l.name+"\n"+fx(x.l)+"*"+x.l.qty+"｜"+x.k+"個月條碼，"+md(x.by)+"前申請"}).join("\n"):""}).filter(Boolean).join("\n"):"";
 var bs=[];o.now.concat(o.late,o.pull,o.rest).forEach(function(x){var b=brand(x.l)||"沒填品牌";if(bs.indexOf(b)<0)bs.push(b)});
 el.innerHTML=head+(WHO==="none"&&bs.length?'<div class="xn">'+esc(bs.join("、"))+'</div>':"")+(o.now.length||o.late.length||o.pull.length?"":'<div class="xn">'+(nm&&!o.rest.length?esc(nm)+' 負責的品牌目前沒有登錄在屆期表':'這天沒有要申請條碼或下架的')+'</div>')
  +sec("now","xa","要申請屆期條碼",o.now,function(x){return x.k+' 個月條碼，<i>'+md(x.by)+' 前申請</i>'})
  +(o.now.length?'<button type="button" class="xc">複製條碼申請清單</button>':"")
  +sec("late","xl","過了申請期限、還沒按已申請",o.late,function(x){return x.k+' 個月條碼，'+md(x.by)+' 前要申請'})
  +sec("pull","xp","該下架",o.pull,function(x){return '下架日 '+md(x.p)})
  +sec("rest","xo","其他有登錄效期的",o.rest,function(x){return '還有 '+Math.round((x.by-base)/864e5)+' 天到期'})
  +(ST==="err"?'<div class="xn">屆期表連不上，顯示上次的資料</div>':"");
 el.querySelectorAll("details").forEach(function(d){d.addEventListener("toggle",function(){OPEN[d.dataset.x]=d.open;});});
 bind();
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
function pics(pv){if(pv===PV)return;fetch(API+"&photos=1&t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j.ok){PV=j.pv;PH=j.photos||{};draw();}}).catch(function(){});}
function load(){fetch(API+"&t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw 0;LOTS=j.lots;ST="ok";try{localStorage.setItem("rc_exp",JSON.stringify(LOTS))}catch(e){}draw();pics(j.pv);}).catch(function(){ST="err";draw();});}
var css=document.createElement("style");css.textContent='#expbar{margin:12px 0;border:1.5px solid rgba(94,200,255,.5);border-radius:14px;padding:10px 12px;background:rgba(94,200,255,.05);text-align:left;font-family:"Microsoft JhengHei","微軟正黑體","Noto Sans TC",sans-serif}#expbar:empty{display:none}#expbar .xh{font-weight:900;font-size:14px;color:#8fd6ff;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}#expbar .xh a{font-size:13px;color:#8fd6ff;padding:8px 0 8px 12px}#expbar .xn{font-size:13px;color:#b8c4d2;padding:4px 0}#expbar summary{cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:900;font-size:15px;border-top:1px solid rgba(255,255,255,.1);list-style:none}#expbar summary::-webkit-details-marker{display:none}#expbar summary::before{content:"▸";margin-right:2px}#expbar details[open] summary::before{content:"▾"}#expbar summary em{font-style:normal;margin-left:auto;border-radius:999px;padding:2px 10px;color:#05070a;background:#8fd6ff;white-space:nowrap}#expbar .xa summary{color:#ffd166}#expbar .xa em{background:#ffd166}#expbar .xl summary{color:#c9d3df}#expbar .xl em{background:#c9d3df}#expbar .xp summary{color:#ff9fb2}#expbar .xp em{background:#ff9fb2}#expbar .xs{font-weight:900;font-size:13px;color:#8fd6ff;margin:8px 0 2px}#expbar .xr{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07)}#expbar .xr b{display:block;font-size:14px;color:#eef3f8;overflow-wrap:anywhere}#expbar .xr span{font-size:12.5px;color:#b8c4d2}#expbar .xr i{font-style:normal;color:#ffd166}#expbar .xw{display:flex;align-items:center;gap:10px;margin:2px 0 8px}#expbar .xw span{flex:none;font-weight:900;font-size:14px;color:#eef3f8}#expbar .xw select{flex:1;min-width:0;width:100%;min-height:46px;font-size:16px;font-family:inherit;border-radius:10px;border:1px solid rgba(143,214,255,.6);background:#0d1620;color:#eef3f8;padding:0 10px}#expbar .xo summary{color:#8fd6ff}#expbar .xt{min-width:0;flex:1}#expbar .xi{flex:none;width:60px;height:60px;padding:3px;border:0;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:zoom-in}#expbar .xi img{max-width:100%;max-height:100%;object-fit:contain;display:block}#expbar .xi.no{background:rgba(255,255,255,.08);color:#b8c4d2;font-size:12px;cursor:default}#xlb{position:fixed;inset:0;z-index:99999;background:rgba(5,7,10,.96);display:none;flex-direction:column;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);font-family:"Microsoft JhengHei","微軟正黑體","Noto Sans TC",sans-serif}#xlb.on{display:flex}#xlb .lh{display:flex;align-items:flex-start;gap:10px;padding:12px 14px}#xlb .lt{flex:1;min-width:0;text-align:left}#xlb .lt b{display:block;color:#eef3f8;font-size:17px;overflow-wrap:anywhere}#xlb .lt span{color:#c9d3df;font-size:14px}#xlb .lh button{flex:none;width:48px;height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font-size:26px;line-height:1}#xlb .lv{flex:1;min-height:0;overflow:auto;display:flex;align-items:center;justify-content:center;padding:0 10px}#xlb .lv img{width:100%;height:100%;object-fit:contain;cursor:zoom-in}#xlb .lv.z{display:block}#xlb .lv.z img{width:250%;height:auto;max-width:none;cursor:zoom-out}#xlb .lp{text-align:center;color:#b8c4d2;font-size:13px;padding:10px}#expbar .xc{width:100%;min-height:44px;margin:4px 0 8px;border-radius:10px;border:1px solid #ffd166;background:rgba(255,209,102,.12);color:#ffd166;font-weight:900;font-size:14px}';
document.head.appendChild(css);
var lb=document.getElementById("leadbox"),box=document.createElement("div");box.id="expbar";lb.parentNode.insertBefore(box,lb);
var _s=window.sel;window.sel=function(){_s.apply(this,arguments);draw();};
bind0();draw();load();team();var ps=document.createElement("script");ps.src="/expiry/pimg.js?v=1";ps.onload=draw;document.head.appendChild(ps);document.addEventListener("visibilitychange",function(){if(!document.hidden)load();});
window.__exp={mine:mine,brand:brand,team:function(){return TEAM},who:function(w){WHO=w},calc:calc,set:function(x){LOTS=x},draw:draw};
})();
