// Visit Sri Lanka phrasebook data. PILOT: translations and Sinhala need native-speaker review before wide promotion.
// si = Sinhala script, s = easy sound-out in Latin letters, en/hi/ru/de/zh/fr = meaning in each visitor language.
window.PHRASES = [
 { id:'greet', t:{en:'Greetings',hi:'अभिवादन',ru:'Приветствия',de:'Begrüßung',zh:'问候',fr:'Salutations'}, items:[
  {si:'ආයුබෝවන්', s:'aa-yu-bo-wan', en:'Hello', hi:'नमस्ते', ru:'Здравствуйте', de:'Hallo', zh:'你好', fr:'Bonjour'},
  {si:'ස්තුතියි', s:'sthu-thi-yi', en:'Thank you', hi:'धन्यवाद', ru:'Спасибо', de:'Danke', zh:'谢谢', fr:'Merci'},
  {si:'කරුණාකර', s:'ka-ru-naa-ka-ra', en:'Please', hi:'कृपया', ru:'Пожалуйста', de:'Bitte', zh:'请', fr:'S’il vous plaît'},
  {si:'ඔව් / නැහැ', s:'ow / na-ha', en:'Yes / No', hi:'हाँ / नहीं', ru:'Да / Нет', de:'Ja / Nein', zh:'是 / 不是', fr:'Oui / Non'},
  {si:'සමාවෙන්න', s:'sa-maa-wen-na', en:'Excuse me / Sorry', hi:'माफ़ कीजिए', ru:'Извините', de:'Entschuldigung', zh:'不好意思 / 对不起', fr:'Excusez-moi / Pardon'},
  {si:'මගේ නම …', s:'ma-ge na-ma …', en:'My name is …', hi:'मेरा नाम … है', ru:'Меня зовут …', de:'Ich heiße …', zh:'我叫……', fr:'Je m’appelle …'}]},
 { id:'taxi', t:{en:'Taxi and tuk-tuk',hi:'टैक्सी और टुक-टुक',ru:'Такси и тук-тук',de:'Taxi und Tuk-Tuk',zh:'出租车和嘟嘟车',fr:'Taxi et tuk-tuk'}, items:[
  {si:'මාව හෝටලයට අරන් යන්න', s:'maa-wa ho-ta-la-yata a-ran yan-na', en:'Please take me to the hotel', hi:'कृपया मुझे होटल ले चलिए', ru:'Отвезите меня в отель, пожалуйста', de:'Bitte bringen Sie mich zum Hotel', zh:'请带我去酒店', fr:'Emmenez-moi à l’hôtel, s’il vous plaît'},
  {si:'මීටරය දාන්න', s:'mee-ta-ra-ya daan-na', en:'Please use the meter', hi:'कृपया मीटर चालू कीजिए', ru:'Включите, пожалуйста, счётчик', de:'Bitte schalten Sie das Taxameter ein', zh:'请打表', fr:'Mettez le compteur, s’il vous plaît'},
  {si:'… යන්න කීයද?', s:'… yan-na kee-ya-da?', en:'How much to go to …?', hi:'… तक कितना लगेगा?', ru:'Сколько стоит поездка до …?', de:'Was kostet die Fahrt nach …?', zh:'去……多少钱？', fr:'Combien pour aller à … ?'},
  {si:'මෙතන නවත්තන්න', s:'me-tha-na na-wath-than-na', en:'Stop here, please', hi:'यहाँ रोकिए', ru:'Остановитесь здесь, пожалуйста', de:'Bitte halten Sie hier', zh:'请在这里停车', fr:'Arrêtez-vous ici, s’il vous plaît'},
  {si:'වමට / දකුණට / කෙලින්ම', s:'wa-ma-ta / da-ku-na-ta / ke-lin-ma', en:'Left / right / straight', hi:'बाएँ / दाएँ / सीधे', ru:'Налево / направо / прямо', de:'Links / rechts / geradeaus', zh:'左转 / 右转 / 直走', fr:'À gauche / à droite / tout droit'},
  {si:'හෙමින් යන්න', s:'he-min yan-na', en:'Please go slowly', hi:'कृपया धीरे चलिए', ru:'Пожалуйста, медленнее', de:'Bitte langsam fahren', zh:'请开慢一点', fr:'Roulez doucement, s’il vous plaît'}]},
 { id:'food', t:{en:'Food and drink',hi:'खाना-पीना',ru:'Еда и напитки',de:'Essen und Trinken',zh:'餐饮',fr:'Manger et boire'}, items:[
  {si:'මට වතුර ඕනේ', s:'ma-ta wa-thu-ra o-ne', en:'I would like water', hi:'मुझे पानी चाहिए', ru:'Мне нужна вода', de:'Ich möchte Wasser', zh:'我想要水', fr:'Je voudrais de l’eau'},
  {si:'සැර අඩුවෙන් දාන්න', s:'sa-ra a-du-wen daan-na', en:'Less spicy, please', hi:'कम मसालेदार, कृपया', ru:'Поменьше остроты, пожалуйста', de:'Bitte weniger scharf', zh:'请少放辣', fr:'Moins épicé, s’il vous plaît'},
  {si:'මම නිර්මාංශයි', s:'ma-ma nir-maam-sa-yi', en:'I am vegetarian', hi:'मैं शाकाहारी हूँ', ru:'Я вегетарианец (вегетарианка)', de:'Ich bin Vegetarier(in)', zh:'我吃素', fr:'Je suis végétarien(ne)'},
  {si:'බිල දෙන්න', s:'bi-la den-na', en:'The bill, please', hi:'बिल दीजिए', ru:'Счёт, пожалуйста', de:'Die Rechnung, bitte', zh:'请结账', fr:'L’addition, s’il vous plaît'},
  {si:'ගොඩක් රසයි', s:'go-dak ra-sa-yi', en:'Very tasty!', hi:'बहुत स्वादिष्ट!', ru:'Очень вкусно!', de:'Sehr lecker!', zh:'很好吃！', fr:'Très bon !'}]},
 { id:'hotel', t:{en:'Hotel',hi:'होटल',ru:'Отель',de:'Hotel',zh:'酒店',fr:'Hôtel'}, items:[
  {si:'කාමරයක් තියෙනවද?', s:'kaa-ma-ra-yak thi-ye-na-wa-da?', en:'Do you have a room?', hi:'क्या कमरा खाली है?', ru:'У вас есть свободный номер?', de:'Haben Sie ein Zimmer frei?', zh:'有空房间吗？', fr:'Avez-vous une chambre libre ?'},
  {si:'Wi-Fi password එක මොකක්ද?', s:'wi-fi pass-word e-ka mo-kak-da?', en:'What is the Wi-Fi password?', hi:'वाई-फ़ाई का पासवर्ड क्या है?', ru:'Какой пароль от Wi-Fi?', de:'Wie lautet das WLAN-Passwort?', zh:'Wi-Fi 密码是多少？', fr:'Quel est le mot de passe du Wi-Fi ?'},
  {si:'උණු වතුර නැහැ', s:'u-nu wa-thu-ra na-ha', en:'There is no hot water', hi:'गर्म पानी नहीं आ रहा है', ru:'Нет горячей воды', de:'Es gibt kein warmes Wasser', zh:'没有热水', fr:'Il n’y a pas d’eau chaude'}]},
 { id:'shop', t:{en:'Shopping',hi:'खरीदारी',ru:'Покупки',de:'Einkaufen',zh:'购物',fr:'Achats'}, items:[
  {si:'මේකට කීයද?', s:'me-ka-ta kee-ya-da?', en:'How much is this?', hi:'यह कितने का है?', ru:'Сколько это стоит?', de:'Was kostet das?', zh:'这个多少钱？', fr:'Combien ça coûte ?'},
  {si:'ගොඩක් මිල වැඩියි', s:'go-dak mi-la wa-di-yi', en:'That is too expensive', hi:'यह बहुत महँगा है', ru:'Это слишком дорого', de:'Das ist zu teuer', zh:'太贵了', fr:'C’est trop cher'},
  {si:'මිල අඩු කරන්න පුළුවන්ද?', s:'mi-la a-du ka-ran-na pu-lu-wan-da?', en:'Can you reduce the price?', hi:'क्या आप दाम कम कर सकते हैं?', ru:'Можно сделать скидку?', de:'Geht es etwas billiger?', zh:'能便宜一点吗？', fr:'Vous pouvez baisser le prix ?'},
  {si:'මට එපා, ස්තුතියි', s:'ma-ta e-paa, sthu-thi-yi', en:'No, thank you', hi:'नहीं, धन्यवाद', ru:'Нет, спасибо', de:'Nein, danke', zh:'不用了，谢谢', fr:'Non, merci'}]},
 { id:'where', t:{en:'Directions',hi:'रास्ता पूछना',ru:'Как пройти',de:'Wegbeschreibung',zh:'问路',fr:'Itinéraire'}, items:[
  {si:'වැසිකිළිය කොහෙද?', s:'wa-si-ki-li-ya ko-he-da?', en:'Where is the toilet?', hi:'शौचालय कहाँ है?', ru:'Где туалет?', de:'Wo ist die Toilette?', zh:'厕所在哪里？', fr:'Où sont les toilettes ?'},
  {si:'බස් නැවතුම කොහෙද?', s:'bas na-wa-thu-ma ko-he-da?', en:'Where is the bus stop?', hi:'बस स्टॉप कहाँ है?', ru:'Где автобусная остановка?', de:'Wo ist die Bushaltestelle?', zh:'公交车站在哪里？', fr:'Où est l’arrêt de bus ?'},
  {si:'දුම්රිය ස්ථානය කොහෙද?', s:'dum-ri-ya sthaa-na-ya ko-he-da?', en:'Where is the railway station?', hi:'रेलवे स्टेशन कहाँ है?', ru:'Где железнодорожный вокзал?', de:'Wo ist der Bahnhof?', zh:'火车站在哪里？', fr:'Où est la gare ?'},
  {si:'ඈතද?', s:'aa-tha-da?', en:'Is it far?', hi:'क्या यह दूर है?', ru:'Это далеко?', de:'Ist es weit?', zh:'远吗？', fr:'C’est loin ?'}]},
 { id:'help', t:{en:'Health and emergency',hi:'स्वास्थ्य और आपातकाल',ru:'Здоровье и экстренные случаи',de:'Gesundheit und Notfall',zh:'健康与紧急情况',fr:'Santé et urgences'}, items:[
  {si:'මට වෛද්‍යවරයෙක් ඕනේ', s:'ma-ta wai-dya-wa-ra-yek o-ne', en:'I need a doctor', hi:'मुझे डॉक्टर चाहिए', ru:'Мне нужен врач', de:'Ich brauche einen Arzt', zh:'我需要看医生', fr:'J’ai besoin d’un médecin'},
  {si:'රෝහල කොහෙද?', s:'ro-ha-la ko-he-da?', en:'Where is the hospital?', hi:'अस्पताल कहाँ है?', ru:'Где больница?', de:'Wo ist das Krankenhaus?', zh:'医院在哪里？', fr:'Où est l’hôpital ?'},
  {si:'පොලීසියට කතා කරන්න', s:'po-lee-si-ya-ta ka-thaa ka-ran-na', en:'Please call the police', hi:'कृपया पुलिस को बुलाइए', ru:'Вызовите полицию, пожалуйста', de:'Bitte rufen Sie die Polizei', zh:'请报警', fr:'Appelez la police, s’il vous plaît'},
  {si:'උදව් කරන්න!', s:'u-dawu ka-ran-na!', en:'Help!', hi:'मदद कीजिए!', ru:'Помогите!', de:'Hilfe!', zh:'救命！', fr:'Au secours !'},
  {si:'මට පාර නැතිවුණා', s:'ma-ta paa-ra na-thi-wu-naa', en:'I am lost', hi:'मैं रास्ता भटक गया/गई हूँ', ru:'Я заблудился (заблудилась)', de:'Ich habe mich verlaufen', zh:'我迷路了', fr:'Je suis perdu(e)'},
  {si:'මට … ඇලර්ජියි', s:'ma-ta … a-lar-ji-yi', en:'I am allergic to …', hi:'मुझे … से एलर्जी है', ru:'У меня аллергия на …', de:'Ich bin allergisch gegen …', zh:'我对……过敏', fr:'Je suis allergique à …'}]}
];
