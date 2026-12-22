(function(){
  var $=function(i){return document.getElementById(i)};
  var DAY=864e5;
  function easter(y){ // Meeus/Jones/Butcher
    var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
        h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),
        mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;
    return new Date(y,mo-1,da).getTime();
  }
  var RULES={
    christmas:function(y){return new Date(y,11,25).getTime()},
    newyear:function(y){return new Date(y,0,1).getTime()},
    thanksgiving:function(y){var d=new Date(y,10,1),off=(4-d.getDay()+7)%7;return new Date(y,10,1+off+21).getTime()},
    easter:easter,
    valentines:function(y){return new Date(y,1,14).getTime()},
    stpatricks:function(y){return new Date(y,2,17).getTime()},
    july4:function(y){return new Date(y,6,4).getTime()},
    halloween:function(y){return new Date(y,9,31).getTime()},
    mothersday:function(y){return new Date(y,4,1+(7-new Date(y,4,1).getDay())%7+7).getTime()},
    fathersday:function(y){return new Date(y,5,1+(7-new Date(y,5,1).getDay())%7+14).getTime()},
    memorial:function(y){return new Date(y,4,31-(new Date(y,4,31).getDay()+6)%7).getTime()},
    laborday:function(y){return new Date(y,8,1+(8-new Date(y,8,1).getDay())%7).getTime()},
    blackfriday:function(y){var d=new Date(y,10,1),off=(4-d.getDay()+7)%7;return new Date(y,10,1+off+22).getTime()},
    lunar:function(y){var m={2026:[1,17],2027:[1,6],2028:[0,26],2029:[1,13],2030:[1,3],2031:[0,23],2032:[1,11]}[y];return m?new Date(y,m[0],m[1]).getTime():0},
    avurudu:function(y){return Date.UTC(y,3,13,18,30)} // Apr 14 00:00 Sri Lanka (UTC+5:30)
  };
  function parse(t){
    if(!t)return null;
    if(t.indexOf('RULE:')===0){
      var f=RULES[t.slice(5)],y=new Date().getFullYear();if(!f)return null;
      for(var yy=y-1;yy<=y+2;yy++){var v=f(yy);if(v+DAY>Date.now())return v} // keep "it's here" for the whole day
      return null;
    }
    if(t.indexOf('LOCAL:')===0){var p=t.slice(6).split(/[-T:]/).map(Number);return new Date(p[0],p[1]-1,p[2],p[3]||0,p[4]||0).getTime()}
    var v=new Date(t).getTime();return isNaN(v)?null:v;
  }
  var sorted=false;
  function sortGrid(){ // soonest event first
    var grids=document.querySelectorAll('.grid');
    for(var g=0;g<grids.length;g++){
      var as=[].slice.call(grids[g].querySelectorAll('a')).filter(function(a){return a.querySelector('[data-days]')});
      if(as.length<2)continue;
      as.sort(function(a,b){return (parse(a.querySelector('[data-days]').getAttribute('data-days'))||1e15)-(parse(b.querySelector('[data-days]').getAttribute('data-days'))||1e15)});
      as.forEach(function(a){grids[g].appendChild(a)});
    }
  }
  function fillGrid(){
    if(!sorted){sorted=true;sortGrid()}
    var els=document.querySelectorAll('[data-days]');
    for(var i=0;i<els.length;i++){
      var t=parse(els[i].getAttribute('data-days'));if(t===null)continue;
      var left=t-Date.now();
      els[i].textContent=left<=0?'Happening now':(Math.ceil(left/DAY)+(Math.ceil(left/DAY)===1?' day to go':' days to go'));
    }
  }
  var timer=$('timer'),target=null,iv=null;
  function pad(n){return n<10?'0'+n:''+n}
  function tick(){
    var left=target-Date.now();
    if(left<=0){
      timer.classList.add('done');$('d').textContent='It’s here! 🎉';$('dl').textContent='';
      $('h').textContent=$('m').textContent=$('s').textContent='00';clearInterval(iv);return;
    }
    var s=Math.floor(left/1000),d=Math.floor(s/86400);
    $('d').textContent=d;$('dl').textContent=d===1?'day to go':'days to go';
    $('h').textContent=pad(Math.floor(s%86400/3600));$('m').textContent=pad(Math.floor(s%3600/60));$('s').textContent=pad(s%60);
    cities();
  }
  function cities(){
    var tb=$('cities');if(!tb)return;
    var rows=tb.querySelectorAll('tr'),y=new Date(target).getFullYear();
    for(var i=0;i<rows.length;i++){
      var off=parseFloat(rows[i].getAttribute('data-off')),t=Date.UTC(y,0,1)-off*36e5,left=t-Date.now();
      var c=rows[i].cells[1];
      if(left<=0){c.textContent='Already happened 🎉';continue}
      var s=Math.floor(left/1000);
      c.textContent=Math.floor(s/86400)+'d '+pad(Math.floor(s%86400/3600))+'h '+pad(Math.floor(s%3600/60))+'m '+pad(s%60)+'s';
    }
  }
  function start(t,label){
    target=t;if(label)$('evl').textContent=label;
    timer.hidden=false;clearInterval(iv);iv=setInterval(tick,1000);tick();
  }
  fillGrid();setInterval(fillGrid,60000);
  if(!timer)return;

  function ymd(ms,tz,add){
    var dt=new Date(ms+(add||0)*DAY);
    return new Intl.DateTimeFormat('en-CA',{timeZone:tz||undefined,year:'numeric',month:'2-digit',day:'2-digit'}).format(dt).replace(/-/g,'');
  }
  function utc(ms){return new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}
  function setupActions(){
    var D=timer.dataset,name=D.name||'Countdown',allday=D.allday==='1',tz=D.tz||'';
    var s,e;
    if(allday){s=ymd(target,tz);e=ymd(target,tz,1)}else{s=utc(target);e=utc(target+3*36e5)}
    var desc=D.desc||'',url=location.href.split('#')[0];
    $('gcal').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(name)+'&dates='+s+'/'+e+'&details='+encodeURIComponent(desc+' '+url);
    $('ics').onclick=function(){
      var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Work Toolkit//Countdown//EN','BEGIN:VEVENT',
        'UID:'+s+'-'+name.replace(/\W+/g,'')+'@worktoolkit.app','DTSTAMP:'+utc(Date.now()),
        allday?'DTSTART;VALUE=DATE:'+s:'DTSTART:'+s, allday?'DTEND;VALUE=DATE:'+e:'DTEND:'+e,
        'SUMMARY:'+name,'DESCRIPTION:'+(desc+' '+url).replace(/,/g,'\\,'),'END:VEVENT','END:VCALENDAR'];
      var b=new Blob([L.join('\r\n')],{type:'text/calendar'}),a=document.createElement('a');
      a.href=URL.createObjectURL(b);a.download=name.replace(/\W+/g,'-').toLowerCase()+'.ics';document.body.appendChild(a);a.click();a.remove();
    };
    $('shr').onclick=function(){
      var b=this,data={title:document.title,text:name+' countdown',url:url};
      if(navigator.share){navigator.share(data).catch(function(){});return}
      (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){b.textContent='Link copied ✓'},function(){window.prompt('Copy this link',url)});
      setTimeout(function(){b.textContent='🔗 Share this countdown'},2000);
    };
  }
  if(timer.dataset.custom){
    var q=new URLSearchParams(location.search),n=q.get('n'),d=q.get('d'),mk=$('mk');
    function url(){
      var name=$('mn').value.trim(),date=$('md').value,time=$('mt').value||'00:00';
      return location.origin+location.pathname.replace(/(my\/)?(index\.html)?$/,'my/')+'?n='+encodeURIComponent(name)+'&d='+encodeURIComponent(date+'T'+time);
    }
    if(n&&d){
      var t0=parse('LOCAL:'+d);
      if(t0!==null){
        $('mn').value=n.slice(0,60);var p=d.split('T');$('md').value=p[0];$('mt').value=p[1]||'00:00';
        start(t0,'Until '+n.slice(0,60));document.title=n.slice(0,60)+' countdown – Work Toolkit';
        document.querySelector('h1').textContent=n.slice(0,60)+' – Countdown';
      }
    }
    mk.addEventListener('submit',function(e){
      e.preventDefault();
      var t=parse('LOCAL:'+$('md').value+'T'+($('mt').value||'00:00'));if(t===null)return;
      history.replaceState(null,'',url());
      start(t,'Until '+$('mn').value.trim());
      document.querySelector('h1').textContent=$('mn').value.trim()+' – Countdown';
      timer.scrollIntoView({behavior:'smooth',block:'center'});
    });
    $('mcopy').addEventListener('click',function(){
      if(!$('mn').value.trim()||!$('md').value){$('mn').reportValidity();$('md').reportValidity();return}
      var u=url(),b=this;
      (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){b.textContent='Link copied ✓'},function(){window.prompt('Copy this link',u)});
      setTimeout(function(){b.textContent='Copy share link'},2000);
    });
  }else{
    var t=parse(timer.dataset.target);
    if(t!==null){
      var tz=timer.dataset.tz||undefined,lbl=timer.dataset.label||'';
      var dt=new Intl.DateTimeFormat('en-US',{timeZone:tz,weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(new Date(t));
      start(t,lbl+(timer.dataset.allday==='1'?': '+dt:': '+dt));
      setupActions();
    }
  }
})();
