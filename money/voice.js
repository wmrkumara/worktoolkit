/* Money Compass voice commands.
   Speak (or type) a short command: add an expense or income, search entries, open a page, change language.
   Nothing is saved until the person confirms. Works in English, Sinhala and Tamil. */
(function(){
  var KEY="moneyCompass_voiceOk";
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;

  /* ---------- numbers ---------- */
  var UNITS={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
  var MULT={thousand:1e3,lakh:1e5,lakhs:1e5,lac:1e5,million:1e6};
  function wordNumber(tokens){
    /* first run of number words, e.g. "two thousand five hundred" */
    for(var i=0;i<tokens.length;i++){
      if(!(tokens[i] in UNITS)&&tokens[i]!=="hundred"&&!(tokens[i] in MULT))continue;
      var total=0,cur=0,j=i,used=false;
      for(;j<tokens.length;j++){
        var w=tokens[j];
        if(w==="and"&&used)continue;
        if(w in UNITS){cur+=UNITS[w];used=true}
        else if(w==="hundred"){cur=(cur||1)*100;used=true}
        else if(w in MULT){total+=(cur||1)*MULT[w];cur=0;used=true}
        else break;
      }
      if(used&&total+cur>0)return total+cur;
    }
    return 0;
  }
  function parseAmount(t){
    var s=t.toLowerCase().replace(/(\d),(?=\d{3})/g,"$1");
    var m=/(\d+(?:\.\d+)?)\s*(k|thousand|lakhs?|lac|million|m)?(?![a-z0-9])/.exec(s);
    if(m){
      var v=parseFloat(m[1]),u=m[2];
      if(u==="k"||u==="thousand")v*=1e3;else if(u==="lakh"||u==="lakhs"||u==="lac")v*=1e5;else if(u==="million"||u==="m")v*=1e6;
      if(v>0)return v;
    }
    return wordNumber(s.replace(/[^a-z\s-]/g," ").replace(/-/g," ").split(/\s+/));
  }

  /* ---------- words people use (English, Sinhala, Tamil) ---------- */
  var INCOME=["received","receive","earned","earn","got paid","salary","income","paid me","credited","ලැබුණා","ලැබුනා","ලැබුණු","ආදායම","වැටුප","උපයා","கிடைத்தது","கிடைத்த","வருமானம்","சம்பளம்","சம்பாதித்"];
  var NAV={
    reports:["report","reports","වාර්තා","அறிக்கை"],
    budget:["budget","අයවැය","பட்ஜெட்"],
    future:["future","forecast","inflation","අනාගත","எதிர்கால"],
    plan:["plan","bills","goals","loans","සැලසුම","බිල්","ඉලක්ක","ණය","திட்டம்","பில்","இலக்கு","கடன்"],
    setup:["setup","set up","settings","සැකසුම","අමතර සැකසුම","அமைப்பு"],
    home:["this month","home","main page","මෙම මාසය","මුල් පිටුව","இந்த மாதம்","முகப்பு"]
  };
  var SEARCH=["search","find","look for","look up","සොයන්න","සොයා","தேடு","தேடுங்கள்","தேட"];
  var LANGS={english:"en",ඉංග්‍රීසි:"en",ஆங்கிலம்:"en",sinhala:"si",සිංහල:"si",சிங்களம்:"si",tamil:"ta",දෙමළ:"ta",தமிழ்:"ta"};
  var LANGWORD=["language","switch","change","භාෂාව","භාෂා","මාරු","மொழி","மாற்று"];
  var FILLER=["spent","spend","paid","pay","bought","buy","gave","give","cost","expense","received","receive","earned","earn","got","get","for","on","in","to","the","a","an","my","of","from","rupees","rupee","rs","lkr","today","yesterday","and","salary","income","was","is","i","me","paid","sent","ශ්‍රී","ලංකා","රුපියල්","රුපියල","වියදම්","වියදම","ලැබුණා","ගෙව්වා","ගත්තා","අද","ඊයේ","செலவு","செலவழித்தேன்","ரூபாய்","இன்று","நேற்று","கிடைத்தது","வருமானம்"];
  var SYN={
    "Housing / rent":"rent house housing lease boarding කුලිය නිවාස வாடகை வீடு",
    "Food & groceries":"food grocery groceries lunch dinner breakfast tea rice vegetables vegetable milk bread meal meals supermarket keells arpico ආහාර කෑම බඩු සිල්ලර උදේ රාත්‍රී මාළු එළවළු மளிகை உணவு சாப்பாடு காய்கறி",
    "Transport":"transport bus train fuel petrol diesel taxi uber pickme tuk ride vehicle parking ඉන්ධන පෙට්‍රල් බස් දුම්රිය ප්‍රවාහන ගමන් பெட்ரோல் பேருந்து ரயில் போக்குவரத்து எரிபொருள்",
    "Electricity, water, phone":"electricity water phone internet wifi dialog mobitel airtel ceb recharge reload විදුලිය ජලය දුරකථන ඉන්ටර්නෙට් රීලෝඩ් மின்சாரம் தண்ணீர் தொலைபேசி இணையம்",
    "Loans / EMI":"loan emi installment instalment ණය වාරිකය கடன் தவணை",
    "Money sent home":"home parents mother father family remittance අම්මා තාත්තා ගෙදර දෙමාපිය அம்மா அப்பா வீட்டுக்கு பெற்றோர்",
    "Children & education":"school tuition class fees education children child kids books uniform පාසල් ටියුෂන් ළමා අධ්‍යාපන පොත් பள்ளி டியூஷன் குழந்தை கல்வி",
    "Health":"doctor medicine medicines pharmacy hospital health dental clinic drugs tablets රෝහල ඔසුසල වෛද්‍ය සෞඛ්‍ය බෙහෙත් மருந்து மருத்துவர் மருத்துவமனை ஆரோக்கியம்",
    "Shopping & personal":"clothes clothing shopping shoes dress salon haircut personal shirt ඇඳුම් සාප්පු සැලූන් உடை ஷாப்பிங் சலூன்",
    "Fun & eating out":"movie cinema restaurant eating party fun outing trip hotel kottu pizza burger takeaway coffee සිනමා විනෝද ආපනශාලා රෙස්ටුරන්ට් சினிமா பொழுதுபோக்கு உணவகம்"
  };
  var SRC={
    "Salary":"salary wage wages පඩිය වැටුප சம்பளம்",
    "Web development":"web website freelance fiverr upwork client developer වෙබ් வலை",
    "Part-time job":"part time parttime part-time අර්ධ பகுதிநேர",
    "Side business":"business sales sold shop ව්‍යාපාර වෙළඳ வணிகம் விற்பனை"
  };

  function has(t,w){
    if(/^[a-z0-9 \-]+$/.test(w))return new RegExp("(^|[^a-z])"+w.replace(/-/g,"[- ]?")+"(s|es)?([^a-z]|$)").test(t);
    return t.indexOf(w)>-1;
  }
  function anyHas(t,list){for(var i=0;i<list.length;i++)if(has(t,list[i]))return list[i];return ""}
  function isoShift(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}

  function pickCat(t,cats){
    var best=null,score=0;
    cats.forEach(function(c){
      var sc=0,name=(c.name||"").toLowerCase();
      name.split(/[^a-z඀-෿஀-௿]+/).forEach(function(w){if(w.length>=3&&w!=="and"&&has(t,w))sc+=3});
      var syn=SYN[c.name]||"";syn.split(" ").forEach(function(w){if(w&&has(t,w))sc+=2});
      if(sc>score){score=sc;best=c}
    });
    if(best)return best;
    for(var i=0;i<cats.length;i++)if(cats[i].name==="Other")return cats[i];
    return cats[cats.length-1]||null;
  }
  function pickSrc(t,srcs){
    var names=srcs.map(function(s){return s.name});
    for(var i=0;i<names.length;i++){var n=names[i].toLowerCase();if(n.length>=3&&has(t,n))return names[i]}
    var keys=Object.keys(SRC);
    for(var k=0;k<keys.length;k++){if(names.indexOf(keys[k])<0)continue;var syn=SRC[keys[k]].split(" ");for(var j=0;j<syn.length;j++)if(syn[j]&&has(t,syn[j]))return keys[k]}
    return names.indexOf("Other income")>-1?"Other income":names[0];
  }
  function leftover(raw){
    var s=raw.toLowerCase().replace(/(\d),(?=\d{3})/g,"$1").replace(/\d+(\.\d+)?\s*(k|thousand|lakhs?|lac|million)?/g," ");
    s=s.split(/\s+/).filter(function(w){return w&&FILLER.indexOf(w)<0&&!(w in UNITS)&&w!=="hundred"&&!(w in MULT)}).join(" ").trim();
    return s?s.charAt(0).toUpperCase()+s.slice(1):"";
  }

  /* what did the person say? returns {type:'add'|'nav'|'search'|'lang'|'none', ...} */
  function parseVoice(text,ctx){
    var raw=String(text||"").trim();if(!raw)return {type:"none"};
    var t=raw.toLowerCase().replace(/[.,!?"“”']/g,function(c){return c==="."?".":" "}).replace(/\s+/g," ").trim();
    var cats=(ctx&&ctx.cats)||[],srcs=(ctx&&ctx.incomeSrc)||[];
    /* language */
    if(anyHas(t,LANGWORD)){for(var lw in LANGS)if(has(t,lw.toLowerCase()))return {type:"lang",code:LANGS[lw]}}
    /* search */
    var sv=anyHas(t,SEARCH);
    if(sv){
      var q=t;SEARCH.forEach(function(w){q=q.split(w).join(" ")});
      q=q.replace(/\b(for|entries|entry|my|the|please)\b/g," ").replace(/\s+/g," ").trim();
      return {type:"search",q:q};
    }
    var amount=parseAmount(raw);
    /* open a page (only when no amount was said) */
    if(!amount){
      var order=["reports","budget","future","setup","home","plan"];
      for(var i=0;i<order.length;i++){if(anyHas(t,NAV[order[i]]))return {type:"nav",tab:order[i]}}
      if(/(^| )(add|new)( an?)?( entry| expense| income)?$/.test(t))return {type:"open"};
      return {type:"none"};
    }
    var kind=anyHas(t,INCOME)?"inc":"exp";
    var date=isoShift(0);
    if(/day before yesterday|පෙරේදා|நேற்று முன்/.test(t))date=isoShift(-2);
    else if(/yesterday|ඊයේ|நேற்று/.test(t))date=isoShift(-1);
    var cat=kind==="inc"?pickSrc(t,srcs):(function(){var c=pickCat(t,cats);return c?c.id:""})();
    return {type:"add",kind:kind,amount:amount,cat:cat,date:date,note:leftover(raw)};
  }

  /* ---------- the screen ---------- */
  var TABS={home:"This month",budget:"Budget",reports:"Reports",plan:"Plan",future:"Future",setup:"Setup"};
  function recLang(){return {en:"en-GB",si:"si-LK",ta:"ta-LK"}[(window.I18N&&I18N.lang)||"en"]||"en-GB"}
  var examples=function(){return 'Try: “Spent 1,500 on groceries” · “Received 25,000 salary” · “Show reports” · “Search petrol”'};

  var tick=function(){return new Promise(function(r){setTimeout(r,80)})}; /* let the previous dialog finish closing */
  async function consent(){
    try{if(localStorage.getItem(KEY)==="1")return true}catch(e){}
    var ok=await modal('<h2>🎤 Use your voice</h2><p class="muted">Your browser turns your voice into words. On Chrome and Android this is done by Google, so your voice may be sent to them. Money Compass never keeps your voice, and nothing is saved until you confirm it. You can also type your command.</p><div class="dlg-acts"><div class="right"><button type="button" class="btn ghost" data-no>Cancel</button><button class="btn">Continue</button></div></div>');
    if(ok){try{localStorage.setItem(KEY,"1")}catch(e){}}
    return !!ok;
  }

  async function openVoice(){
    if(!(await consent()))return;
    await tick();
    var rec=null,status;
    var html='<h2>🎤 Say a command</h2><p class="muted" id="vStatus" role="status" aria-live="polite">Listening…</p>'+
      '<div class="field"><input id="vText" aria-label="Type your command" placeholder="Or type your command here" autocomplete="off"></div>'+
      '<p class="muted" style="font-size:.88rem;margin:0 0 6px">'+examples()+'</p>'+
      '<div class="dlg-acts"><div class="right"><button type="button" class="btn ghost" data-no>Cancel</button><button class="btn">Go</button></div></div>';
    var done=modal(html,function(f){return f.querySelector("#vText").value.trim()});
    var f=document.getElementById("dlg2Form");status=f.querySelector("#vStatus");var input=f.querySelector("#vText");
    var say=function(m){status.textContent=m};
    if(!SR){say("Voice is not available in this browser. Type your command below.");input.focus()}
    else{
      try{
        rec=new SR();rec.lang=recLang();rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
        var got=false;
        rec.onresult=function(e){var s="",fin=false;for(var i=e.resultIndex;i<e.results.length;i++){s+=e.results[i][0].transcript;if(e.results[i].isFinal)fin=true}
          input.value=s.trim();if(fin){got=true;say("Got it.");setTimeout(function(){try{f.requestSubmit()}catch(x){}},450)}};
        rec.onerror=function(e){var r=e&&e.error;
          say(r==="not-allowed"||r==="service-not-allowed"?"The microphone is blocked. Allow it in your browser, or type below.":
            r==="no-speech"?"I did not hear anything. Try again, or type below.":
            r==="network"?"Voice needs an internet connection. Type your command below.":
            r==="language-not-supported"?"Voice is not available for this language here. Type your command below.":
            "Voice did not work here. Type your command below.");input.focus()};
        rec.onend=function(){if(!got&&status.textContent==="Listening…"){say("Stopped listening. Tap the microphone to try again, or type below.");input.focus()}};
        rec.start();
      }catch(err){say("Voice did not work here. Type your command below.")}
    }
    var text=await done;
    try{if(rec)rec.abort()}catch(e){}
    await tick();
    if(text)await runVoice(text);
  }

  async function runVoice(text){
    var r=parseVoice(text,{cats:db.cats,incomeSrc:db.incomeSrc});
    if(r.type==="nav"){tab=r.tab;render();window.scrollTo(0,0);toast("Opening "+TABS[r.tab]);return}
    if(r.type==="open"){editTx();return}
    if(r.type==="lang"){I18N.set(r.code);return}
    if(r.type==="search"){
      tab="home";q=r.q;render();window.scrollTo(0,0);var qi=document.getElementById("q");if(qi)qi.value=q;
      toast(r.q?"Showing entries matching "+r.q:"Type what to search for");return}
    if(r.type==="add"){await confirmAdd(r,text);return}
    await modal('<h2>Sorry, I did not catch that</h2><p class="muted">'+examples()+'</p><div class="dlg-acts"><div class="right"><button type="button" class="btn" data-no>OK</button></div></div>');
  }

  async function confirmAdd(r,said){
    var isInc=r.kind==="inc";
    var opts=isInc?db.incomeSrc.map(function(s){return '<option '+(s.name===r.cat?"selected":"")+'>'+esc(s.name)+'</option>'}).join("")
                  :db.cats.map(function(c){return '<option value="'+c.id+'" '+(c.id===r.cat?"selected":"")+'>'+esc(c.name)+'</option>'}).join("");
    var v=await modal('<h2>'+(isInc?"Add this income?":"Add this expense?")+'</h2><p class="muted" style="margin-top:-6px">You said: “'+esc(said)+'”</p>'+
      '<div class="field"><label for="vAmt">Amount ('+esc(db.settings.currency)+')</label><input id="vAmt" inputmode="decimal" value="'+r.amount+'"></div>'+
      '<div class="row2"><div class="field"><label for="vCat">'+(isInc?"Source":"Category")+'</label><select id="vCat">'+opts+'</select></div>'+
      '<div class="field"><label for="vDate">Date</label><input id="vDate" type="date" value="'+r.date+'"></div></div>'+
      '<div class="field"><label for="vNote">Note</label><input id="vNote" value="'+esc(r.note)+'" placeholder="Optional"></div>'+
      '<div class="dlg-acts"><div class="right"><button type="button" class="btn ghost" data-no>Cancel</button><button class="btn">Save</button></div></div>',
      function(f){return {amount:num(f.querySelector("#vAmt").value),cat:f.querySelector("#vCat").value,date:f.querySelector("#vDate").value||isoToday(),note:f.querySelector("#vNote").value.trim()}});
    if(!v)return;
    if(!(v.amount>0)){toast("Enter an amount");return}
    db.tx.push({id:uid(),type:r.kind,amount:v.amount,cat:v.cat,date:v.date,note:v.note});
    save();render();toast("Saved");
  }

  window.parseVoice=parseVoice;window.openVoice=openVoice;
})();
