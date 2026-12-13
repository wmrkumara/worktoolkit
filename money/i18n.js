/* Money Compass language engine: English / Sinhala / Tamil.
   The app is written in English. After every screen is drawn, this walks the page and swaps each
   English phrase for the chosen language using the table in i18n-dict.js.
   Sentences with numbers use templates such as "Due in {0} days". */
(function(){
  var LS="moneyCompass_lang",lang="en";
  try{lang=localStorage.getItem(LS)||(/^si/i.test(navigator.language)?"si":/^ta/i.test(navigator.language)?"ta":"en")}catch(e){}
  if(["en","si","ta"].indexOf(lang)<0)lang="en";
  var IDX={en:-1,si:0,ta:1},LOCS={en:undefined,si:"si-LK",ta:"ta-LK"};
  var exact={},tpls=[],ready=false;
  function esc(s){return s.replace(/[.*+?^$()|[\]\\]/g,"\\$&")}
  function build(){
    if(ready||!window.I18N_DICT)return;ready=true;
    Object.keys(I18N_DICT).forEach(function(k){
      var v=I18N_DICT[k];
      if(/\{#?\d\}/.test(k)){
        var order=[],cap=k.indexOf("<")<0?"([^<]*?)":"([\\s\\S]*?)",src=esc(k).replace(/\\?\{(#?)(\d)\\?\}/g,function(_,h,d){order.push(+d);return h?"(\\d[\\d.,]*)":cap});
        tpls.push({re:new RegExp("^"+src+"$"),order:order,v:v,len:k.length});
      }else exact[k]=v;
    });
    tpls.sort(function(a,b){return b.len-a.len});
  }
  function plain(h){return h.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&nbsp;/g," ")}
  function tr(s,depth){
    if(lang==="en"||!s)return null;build();
    var k=plain(s),i=IDX[lang],hit=exact[k];
    if(hit&&hit[i])return hit[i];
    for(var n=0;n<tpls.length;n++){
      var m=tpls[n].re.exec(k);
      if(m){var out=tpls[n].v[i];if(!out)continue;
        var vals=[];tpls[n].order.forEach(function(d,j){vals[d]=m[j+1]});
        return out.replace(/\{(\d)\}/g,function(_,d){var raw=vals[+d]||"",t=(depth||0)<2?tr(raw,(depth||0)+1):null;if(t==null)t=names(raw);return t!=null?t:raw});
      }
    }
    if(k.indexOf(" · ")>0){
      var parts=k.split(" · "),any=false,res=parts.map(function(p){var t=tr(p,(depth||0)+1);if(t!=null){any=true;return t}return p});
      if(any)return res.join(" · ");
    }
    return null;
  }
  function names(raw){var L=(window.I18N_NAMES||[]).slice().sort(function(a,b){return b.length-a.length}),i=IDX[lang],o=raw,ch=false;
    L.forEach(function(n){var h=exact[n];if(h&&h[i]&&o.indexOf(n)>=0){o=o.split(n).join(h[i]);ch=true}});return ch?o:null}
  function trText(s){var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),t=m[2]?tr(m[2]):null;return t==null?null:m[1]+t+m[3]}
  var INLINE={B:1,SPAN:1,SMALL:1,I:1,EM:1,STRONG:1,BR:1,A:1,CODE:1},SKIP={SCRIPT:1,STYLE:1,SVG:0,INPUT:0,TEXTAREA:1};
  var ATTR=["placeholder","aria-label","title","alt"];
  function leafish(el){for(var i=0;i<el.children.length;i++)if(!INLINE[el.children[i].tagName])return false;return true}
  function walk(el){
    if(!el||el.nodeType!==1||el.tagName==="SCRIPT"||el.tagName==="STYLE")return;
    for(var a=0;a<ATTR.length;a++){var v=el.getAttribute(ATTR[a]);if(v){var t=tr(v);if(t!=null)el.setAttribute(ATTR[a],t)}}
    if(el.tagName==="INPUT"&&el.hasAttribute("data-tv")){var tv=tr(el.value);if(tv!=null)el.value=tv}
    if(el.tagName==="svg"||el.namespaceURI==="http://www.w3.org/2000/svg"){
      if(el.tagName==="text"||el.tagName==="tspan"){var st=trText(el.textContent);if(st!=null)el.textContent=st;return}
    }
    if(!el.children.length){var x=trText(el.textContent);if(x!=null){if(el.childNodes.length===1&&el.firstChild.nodeType===3)el.firstChild.nodeValue=x;else el.textContent=x}return}
    if(leafish(el)&&el.tagName!=="SELECT"){var h=el.innerHTML,mm=/^(\s*)([\s\S]*?)(\s*)$/.exec(h),y=mm[2]?tr(mm[2]):null;if(y!=null){el.innerHTML=mm[1]+y+mm[3];return}}
    var kids=[].slice.call(el.childNodes);
    for(var c=0;c<kids.length;c++){var n=kids[c];
      if(n.nodeType===3){var z=trText(n.nodeValue);if(z!=null)n.nodeValue=z}else if(n.nodeType===1)walk(n)}
  }
  var roots=[],mo=null,busy=false,STAT=[];
  function apply(root){if(lang==="en")return;busy=true;try{walk(root)}finally{busy=false}if(mo)mo.takeRecords()}
  function init(){
    document.documentElement.lang=lang==="en"?"en":lang;
    ["app","dlg","dlg2","toast","tabs","fab","mic"].forEach(function(id){var e=document.getElementById(id);if(e)roots.push(e)});
    /* remember the English of the fixed bar (tabs, + button) so it can be switched back and forth */
    ["tabs","fab","mic"].forEach(function(id){var r=document.getElementById(id);if(!r)return;
      (function rec(e){for(var a=0;a<ATTR.length;a++){var v=e.getAttribute&&e.getAttribute(ATTR[a]);if(v)STAT.push([e,ATTR[a],v])}
        for(var c=e.firstChild;c;c=c.nextSibling){if(c.nodeType===3)STAT.push([c,null,c.nodeValue]);else if(c.nodeType===1)rec(c)}})(r)});
    var pending=false;
    mo=new MutationObserver(function(){if(busy||pending||lang==="en")return;pending=true;
      Promise.resolve().then(function(){pending=false;roots.forEach(apply)})});
    roots.forEach(function(r){mo.observe(r,{childList:true,subtree:true,characterData:true})});
    roots.forEach(apply);
  }
  window.I18N={
    get lang(){return lang},
    t:function(s){var x=tr(s);return x==null?s:x},
    loc:function(){return LOCS[lang]},
    set:function(l){if(!IDX.hasOwnProperty(l))return;lang=l;try{localStorage.setItem(LS,l)}catch(e){}document.documentElement.lang=l;
      STAT.forEach(function(s){if(s[1])s[0].setAttribute(s[1],s[2]);else s[0].nodeValue=s[2]});
      if(window.render)render();["app","dlg","dlg2","toast","tabs","fab","mic"].forEach(function(id){apply(document.getElementById(id))})},
    apply:apply,init:init
  };
  window.LOC=function(){return LOCS[lang]};
  /* month names for Sinhala and Tamil (browsers often lack this data) */
  var MN={si:{l:["ජනවාරි","පෙබරවාරි","මාර්තු","අප්‍රේල්","මැයි","ජූනි","ජූලි","අගෝස්තු","සැප්තැම්බර්","ඔක්තෝබර්","නොවැම්බර්","දෙසැම්බර්"],
      s:["ජන","පෙබ","මාර්","අප්‍රේ","මැයි","ජූනි","ජූලි","අගෝ","සැප්","ඔක්","නොවැ","දෙසැ"]},
    ta:{l:["ஜனவரி","பிப்ரவரி","மார்ச்","ஏப்ரல்","மே","ஜூன்","ஜூலை","ஆகஸ்ட்","செப்டம்பர்","அக்டோபர்","நவம்பர்","டிசம்பர்"],
      s:["ஜன","பிப்","மார்","ஏப்","மே","ஜூன்","ஜூலை","ஆக","செப்","அக்","நவ","டிச"]}};
  var origLD=Date.prototype.toLocaleDateString;
  Date.prototype.toLocaleDateString=function(loc,o){
    var k=loc==="si-LK"?"si":loc==="ta-LK"?"ta":null;if(!k)return origLD.apply(this,arguments);
    o=o||{};var out=[];if(o.day)out.push(this.getDate());if(o.month)out.push(MN[k][o.month==="long"?"l":"s"][this.getMonth()]);if(o.year)out.push(this.getFullYear());return out.join(" ");
  };
  window.T=function(s){return window.I18N.t(s)};
})();
