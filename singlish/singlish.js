/* Singlish (Sinhala typed with English letters) -> Sinhala Unicode. Runs fully in the browser. */
(function(root){
  var HAL='\u0DCA',ZWJ='\u200D';
  /* Whole-word exceptions (lowercase key) */
  var WORDS={ayubowan:'ආයුබෝවන්',kohomada:'කොහොමද',sri:'ශ්‍රී',lanka:'ලංකා',sthuthi:'ස්තූති',sinhala:'සිංහල',
    sinhalese:'සිංහල',istuti:'ස්තූති',bohoma:'බොහොම',istuthi:'ස්තූති'};
  /* Consonants, longest first. Capital entries only apply when the word uses capitals on purpose. */
  var CAP=[['Dh','ඪ'],['Th','ඨ'],['T','ට'],['D','ඩ'],['N','ණ'],['L','ළ'],['S','ෂ']];
  var CONS=[['thh','ථ'],['dhh','ධ'],['chh','ඡ'],['kh','ඛ'],['gh','ඝ'],['jh','ඣ'],['ch','ච'],['ph','ඵ'],['bh','භ'],['sh','ශ'],
    ['th','ත'],['dh','ද'],['ng','ඟ'],['nd','ඳ'],['mb','ඹ'],['gn','ඥ'],
    ['k','ක'],['g','ග'],['c','ච'],['j','ජ'],['t','ත'],['d','ද'],['n','න'],['p','ප'],['b','බ'],['m','ම'],['y','ය'],
    ['r','ර'],['l','ල'],['v','ව'],['w','ව'],['s','ස'],['h','හ'],['f','ෆ'],['z','ස']];
  /* Vowels, longest first: [typed, independent letter, sign after a consonant] */
  var VOW=[['aae','ඈ','ෑ'],['aa','ආ','ා'],['ae','ඇ','ැ'],['ai','ඓ','ෛ'],['au','ඖ','ෞ'],['ei','ඒ','ේ'],['ea','ඒ','ේ'],
    ['ee','ඊ','ී'],['ii','ඊ','ී'],['oo','ඕ','ෝ'],['uu','ඌ','ූ'],
    ['a','අ',''],['i','ඉ','ි'],['u','උ','ු'],['e','එ','ෙ'],['o','ඔ','ො']];

  function vowelAt(s,i){
    for(var k=0;k<VOW.length;k++)if(s.substr(i,VOW[k][0].length)===VOW[k][0])return VOW[k];
    return null;
  }
  function consAt(s,orig,i,caps){
    var k;
    if(caps)for(k=0;k<CAP.length;k++)if(orig.substr(i,CAP[k][0].length)===CAP[k][0])return CAP[k];
    for(k=0;k<CONS.length;k++)if(s.substr(i,CONS[k][0].length)===CONS[k][0])return CONS[k];
    return null;
  }
  function word(w){
    var low=w.toLowerCase();
    if(WORDS[low])return WORDS[low];
    var caps=/[A-Z]/.test(w.slice(1));
    var out='',i=0,n=low.length,v,c;
    while(i<n){
      v=vowelAt(low,i);
      if(v){out+=v[1];i+=v[0].length;continue}
      if(low.charAt(i)==='x'){out+='ං';i++;continue}
      /* n before k: anusvara, as in lanka -> ලංක */
      if(low.charAt(i)==='n'&&low.charAt(i+1)==='k'&&out){out+='ං';i++;continue}
      c=consAt(low,w,i,caps);
      if(!c){out+=w.charAt(i);i++;continue}
      i+=c[0].length;
      v=vowelAt(low,i);
      if(v){out+=c[1]+v[2];i+=v[0].length;continue}
      /* consonant + r/y + vowel makes a joined form (kra, kya) */
      var nx=low.charAt(i);
      if((nx==='r'||nx==='y')&&vowelAt(low,i+1)&&c[1]!=='ය'&&c[1]!=='ර'){
        var v2=vowelAt(low,i+1);
        out+=c[1]+HAL+ZWJ+(nx==='r'?'ර':'ය')+v2[2];i+=1+v2[0].length;continue;
      }
      out+=c[1]+HAL;
    }
    return out;
  }
  function convert(text){
    return text.replace(/[A-Za-z]+/g,function(w){
      if(w.length>1&&w===w.toUpperCase())return w; /* acronyms such as AI, CV stay English */
      return word(w);
    });
  }
  root.Singlish={convert:convert};
  if(typeof module!=='undefined')module.exports=root.Singlish;
})(typeof window!=='undefined'?window:this);
