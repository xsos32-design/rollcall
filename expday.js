/* 屆期提醒（資料：營三部 SA 屆期表）；只顯示在畫面、不進點名回報
   條碼申請規則：到期前 3／2／1 個月各申請一次，進入前一週就要申請。下架：剩 30 天（Godiva、總效期 7 個月內剩 15 天） */
(function(){
var API="https://script.google.com/macros/s/AKfycbxwsx9JJLaUBCJdC2WS5k9eKBrx1b5OHH1FhyA9XReiPYkMi2cek3Pvxswy2selR46l/exec?k=sa-exp-2026",SITE="https://xsos32-design.github.io/expiry/";
var LOTS=null,ST="loading",OPEN={},COPY="";
try{LOTS=JSON.parse(localStorage.getItem("rc_exp")||"null")}catch(e){}
function pd(s){var a=s.split("-").map(Number);return new Date(a[0],a[1]-1,a[2]);}
function addM(d,n){var r=new Date(d.getFullYear(),d.getMonth()+n,d.getDate());if(r.getDate()!==d.getDate())r.setDate(0);return r;}
function addD(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);}
function md(d){return (d.getMonth()+1)+"/"+d.getDate();}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]});}
function fx(l){return l.mo?l.exp.slice(0,7).replace("-","/"):l.exp.replace(/-/g,"/");}
function key(l){return l.code||l.name;}
function pullD(l){if(l.cat!=="07")return null;var s=/godiva/i.test((l.brand||"")+l.name)||l.sl==="7"||(l.sl!=="8"&&LOTS.some(function(x){return x.sl==="7"&&key(x)===key(l)}));return addD(pd(l.exp),s?-15:-30);}
/* 和屆期表 applyNow 同一套算法，只是把「今天」換成點選的那天 */
function apply(l,base){if(pd(l.exp)<=base)return null;for(var k=1;k<=3;k++){var e=addM(pd(l.exp),-k);if(base>=addD(e,-7))return (l.apply&&l.apply[k])?null:{k:k,by:e,late:base>=e};}return null;}
function calc(base){var o={now:[],late:[],pull:[]};(LOTS||[]).forEach(function(l){if(!(l.qty>0)||l.pulled||!l.exp)return;
 var a=apply(l,base);if(a)(a.late?o.late:o.now).push({l:l,k:a.k,by:a.by});
 var p=pullD(l);if(pd(l.exp)<=base||(p&&base>=p))o.pull.push({l:l,p:p||pd(l.exp)});});
 function s(x,y){return (x.l.store||"").localeCompare(y.l.store||"")||(x.by||x.p)-(y.by||y.p)||(x.l.exp<y.l.exp?-1:1);}
 o.now.sort(s);o.late.sort(s);o.pull.sort(s);return o;}
function rows(a,f){var h="",st=null;a.forEach(function(x){if(x.l.store!==st){st=x.l.store;h+='<div class="xs">'+esc(st||"店別未填")+'</div>';}
 h+='<div class="xr"><b>'+esc(x.l.name)+'</b><span>效期 '+fx(x.l)+'　'+x.l.qty+' 個　'+f(x)+'</span></div>';});return h;}
function sec(id,cls,t,a,f){if(!a.length)return "";return '<details class="'+cls+'" data-x="'+id+'"'+(OPEN[id]?" open":"")+'><summary>'+t+'<em>'+a.length+' 批</em></summary>'+rows(a,f)+'</details>';}
function draw(){var el=document.getElementById("expbar");if(!el)return;if(typeof curD==="undefined"||!curD){el.innerHTML="";return;}
 var base=new Date(YEAR,MONTH-1,curD),head='<div class="xh">🏷️ 屆期提醒・'+MONTH+'/'+curD+'<a href="'+SITE+'" target="_blank" rel="noopener">開屆期表</a></div>';
 if(!LOTS){el.innerHTML=head+'<div class="xn">'+(ST==="err"?"屆期表連不上，稍後再點日期":"讀取屆期表中…")+'</div>';return;}
 var o=calc(base);
 COPY=o.now.length?MONTH+"/"+curD+" 要申請屆期條碼\n"+["2140","2153"].map(function(s){var a=o.now.filter(function(x){return x.l.store===s});return a.length?"\n"+s+"\n"+a.map(function(x){return x.l.name+"\n"+fx(x.l)+"*"+x.l.qty+"｜"+x.k+"個月條碼，"+md(x.by)+"前申請"}).join("\n"):""}).filter(Boolean).join("\n"):"";
 el.innerHTML=head+(o.now.length||o.late.length||o.pull.length?"":'<div class="xn">這天沒有要申請條碼或下架的</div>')
  +sec("now","xa","要申請屆期條碼",o.now,function(x){return x.k+' 個月條碼，<i>'+md(x.by)+' 前申請</i>'})
  +(o.now.length?'<button type="button" class="xc">複製條碼申請清單</button>':"")
  +sec("late","xl","過了申請期限、還沒按已申請",o.late,function(x){return x.k+' 個月條碼，'+md(x.by)+' 前要申請'})
  +sec("pull","xp","該下架",o.pull,function(x){return '下架日 '+md(x.p)})
  +(ST==="err"?'<div class="xn">屆期表連不上，顯示上次的資料</div>':"");
 el.querySelectorAll("details").forEach(function(d){d.addEventListener("toggle",function(){OPEN[d.dataset.x]=d.open;});});
 var b=el.querySelector(".xc");if(b)b.onclick=function(){function ok(){b.textContent="已複製";setTimeout(function(){b.textContent="複製條碼申請清單"},1600);}
  function old(){var t=document.createElement("textarea");t.value=COPY;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();try{document.execCommand("copy");ok()}catch(e){b.textContent="複製失敗，請再按一次"}t.remove();}
  if(navigator.clipboard)navigator.clipboard.writeText(COPY).then(ok,old);else old();};}
function load(){fetch(API+"&t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw 0;LOTS=j.lots;ST="ok";try{localStorage.setItem("rc_exp",JSON.stringify(LOTS))}catch(e){}draw();}).catch(function(){ST="err";draw();});}
var css=document.createElement("style");css.textContent='#expbar{margin:12px 0;border:1.5px solid rgba(94,200,255,.5);border-radius:14px;padding:10px 12px;background:rgba(94,200,255,.05);text-align:left;font-family:"Microsoft JhengHei","微軟正黑體","Noto Sans TC",sans-serif}#expbar:empty{display:none}#expbar .xh{font-weight:900;font-size:14px;color:#8fd6ff;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}#expbar .xh a{font-size:13px;color:#8fd6ff;padding:8px 0 8px 12px}#expbar .xn{font-size:13px;color:#b8c4d2;padding:4px 0}#expbar summary{cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:900;font-size:15px;border-top:1px solid rgba(255,255,255,.1);list-style:none}#expbar summary::-webkit-details-marker{display:none}#expbar summary::before{content:"▸";margin-right:2px}#expbar details[open] summary::before{content:"▾"}#expbar summary em{font-style:normal;margin-left:auto;border-radius:999px;padding:2px 10px;color:#05070a;background:#8fd6ff;white-space:nowrap}#expbar .xa summary{color:#ffd166}#expbar .xa em{background:#ffd166}#expbar .xl summary{color:#c9d3df}#expbar .xl em{background:#c9d3df}#expbar .xp summary{color:#ff9fb2}#expbar .xp em{background:#ff9fb2}#expbar .xs{font-weight:900;font-size:13px;color:#8fd6ff;margin:8px 0 2px}#expbar .xr{padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07)}#expbar .xr b{display:block;font-size:14px;color:#eef3f8;overflow-wrap:anywhere}#expbar .xr span{font-size:12.5px;color:#b8c4d2}#expbar .xr i{font-style:normal;color:#ffd166}#expbar .xc{width:100%;min-height:44px;margin:4px 0 8px;border-radius:10px;border:1px solid #ffd166;background:rgba(255,209,102,.12);color:#ffd166;font-weight:900;font-size:14px}';
document.head.appendChild(css);
var lb=document.getElementById("leadbox"),box=document.createElement("div");box.id="expbar";lb.parentNode.insertBefore(box,lb);
var _s=window.sel;window.sel=function(){_s.apply(this,arguments);draw();};
draw();load();document.addEventListener("visibilitychange",function(){if(!document.hidden)load();});
window.__exp={calc:calc,set:function(x){LOTS=x},draw:draw};
})();
