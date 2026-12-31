/* 同事名單和管貨分配：只改這一份，其他頁會自動跟著變。
   讀這份的頁面：管貨責任分配表（promotion/owner.html）、點名頁的屆期提醒（expday.js）、戰報（別名）
   每天誰上班、站哪裡：仍然看當月點名檔（rollcall_YYYYMM.html 的 R1／R2），戰報和今晚直接讀那裡。
   換人：把下面的名字改掉就好。one 是一組、two 是二組；一格有兩個人就寫 ["甲","乙"]。
   多一個品牌：在 label 加上品牌名稱；brands 是折扣圖用的英文代號，沒有折扣圖就不用寫。 */
window.STAFF={
 upd:"2026-12-29",
 brands:[
  {k:0, one:"陳雨彤", two:"何祐銓", label:"Anthon Berg、Belgian、Brown & Haley", brands:["Anthon Berg", "Belgian"]},
  {k:1, one:"朱韋任", two:"林雅雯", label:"Butlers、Storck", brands:["Butlers", "Storck"]},
  {k:2, one:"黃家伶", two:"林軒弘", label:"Chupa Chups、DAIKO、Haribo", brands:["Chupa Chups", "Haribo"]},
  {k:3, one:"陳世傑", two:"賴姿伶", label:"F.N.A、FAZER", brands:["Fazer", "Lotus"]},
  {k:4, one:"黃琮友", two:"孟憲鴻", label:"Ferrero、Guylian、Himan", brands:["Kinder", "Guylian"]},
  {k:5, one:"李承屏", two:"麥嘉琪", label:"Godiva", brands:["Godiva"]},
  {k:6, one:"沙上智", two:"梁雅棋", label:"Kobe Fugetsudo、Modernline", brands:[]},
  {k:7, one:"蔡亞璇", two:"李郁欣", label:"LINDT", brands:["Lindt"]},
  {k:8, one:"林洧盈", two:"沈嘉翎", label:"M&M'S、北壽心、名鐵協商", brands:["Mars", "AGF"]},
  {k:9, one:"吳慶鴻", two:"李欣", label:"Nestle、PEZ、Shi Le Po", brands:["Nestle", "Shi Le Po"]},
  {k:10, one:"陳思諭", two:"羅羽希", label:"Venchi、Loc Maria、Lotte", brands:["Venchi", "Loc Marie"]},
  {k:11, one:"陳芷琳", two:"張語昕", label:"時思、10 大類", brands:[]},
  {k:12, one:"湯文愷", two:"郭瑋玲", label:"Hawaiian Host、Hershey、Mondelez", brands:["Hawaiian Host", "Hershey's", "Toblerone", "Cadbury", "Milka", "OREO"]}
 ],
 /* 其他分工 */
 other:[
  {label:"09 大類", one:"當日值日生（全部）", two:"當日值日生（全部）"},
  {label:"08 大類", one:"陳泂圖、謝宛茹", two:"蔡宗樺、黃珮筑"},
  {label:"樂高、贈品", one:"吳佩珊、吳信宜", two:"陳建吉、高玉嵐"}
 ],
 /* 戰報原站寫法和本名不同的 */
 alias:{"陳怡（人予）":"陳怡伃"}
};
(function(S){
 function L(x){return x instanceof Array?x:[x];}
 /* 給分配表用：和原本的格式一樣 */
 S.team=[];[1,2].forEach(function(g){S.brands.forEach(function(b){S.team.push({g:g,names:L(g===1?b.one:b.two),label:b.label,brands:b.brands,k:b.k});});});
 S.etc={1:[],2:[]};S.other.forEach(function(o){S.etc[1].push([o.label,o.one]);S.etc[2].push([o.label,o.two]);});
 /* 給屆期提醒用：[組別, 名字, 負責] */
 S.duty=[];S.team.forEach(function(t){t.names.forEach(function(n){S.duty.push([t.g,n,t.label,t.brands]);});});
 [1,2].forEach(function(g){S.etc[g].forEach(function(x){if(/^08/.test(x[0]))x[1].split("、").forEach(function(n){S.duty.push([g,n,"08 菸類"]);});});});
 /* 屆期表的一批貨歸誰管：點名的屆期提醒和今晚共用這一段。
    先看品牌欄；沒填品牌就用品名猜。負責的品牌＝label 和 brands 兩邊都算（例：Mondelez 底下有 OREO、Milka、Cadbury）。 */
 function nb(s){return String(s||"").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g,"");}
 S.brandOf=function(l){if(l.cat==="08")return "08 菸類";if(l.brand)return l.brand;var n=l.name;return /kit ?kat/i.test(n)?"Nestle":/kinder|nutella|hanuta|健達/i.test(n)?"Ferrero":/lind(t|or)/i.test(n)?"LINDT":/[rp]ifai/i.test(n)?"Himan":/godiva/i.test(n)?"Godiva":"";};
 S.hit=function(t,l){var b=nb(S.brandOf(l));return !!b&&String(t[2]).split("、").concat(t[3]||[]).some(function(x){return nb(x)===b;});};
 /* 某個人負責的品牌（沒分到就是空的） */
 S.dutyOf=function(n){return S.duty.filter(function(d){return d[1]===n});};
 /* 有分到工作的人，拿來和班表對 */
 S.has=function(n){return S.duty.some(function(d){return d[1]===n})||S.other.some(function(o){return (o.one+"、"+o.two).split("、").indexOf(n)>=0});};
})(window.STAFF);
