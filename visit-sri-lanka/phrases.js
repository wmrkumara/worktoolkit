// Visit Sri Lanka phrasebook data. PILOT: translations and Sinhala need native-speaker review before wide promotion.
// si = Sinhala script, s = easy sound-out in Latin letters, en/hi/ru = meaning in each visitor language.
window.PHRASES = [
 { id:'greet', t:{en:'Greetings',hi:'अभिवादन',ru:'Приветствия'}, items:[
  {si:'ආයුබෝවන්', s:'aa-yu-bo-wan', en:'Hello', hi:'नमस्ते', ru:'Здравствуйте'},
  {si:'ස්තුතියි', s:'sthu-thi-yi', en:'Thank you', hi:'धन्यवाद', ru:'Спасибо'},
  {si:'කරුණාකර', s:'ka-ru-naa-ka-ra', en:'Please', hi:'कृपया', ru:'Пожалуйста'},
  {si:'ඔව් / නැහැ', s:'ow / na-ha', en:'Yes / No', hi:'हाँ / नहीं', ru:'Да / Нет'},
  {si:'සමාවෙන්න', s:'sa-maa-wen-na', en:'Excuse me / Sorry', hi:'माफ़ कीजिए', ru:'Извините'},
  {si:'මගේ නම …', s:'ma-ge na-ma …', en:'My name is …', hi:'मेरा नाम … है', ru:'Меня зовут …'}]},
 { id:'taxi', t:{en:'Taxi and tuk-tuk',hi:'टैक्सी और टुक-टुक',ru:'Такси и тук-тук'}, items:[
  {si:'මාව හෝටලයට අරන් යන්න', s:'maa-wa ho-ta-la-yata a-ran yan-na', en:'Please take me to the hotel', hi:'कृपया मुझे होटल ले चलिए', ru:'Отвезите меня в отель, пожалуйста'},
  {si:'මීටරය දාන්න', s:'mee-ta-ra-ya daan-na', en:'Please use the meter', hi:'कृपया मीटर चालू कीजिए', ru:'Включите, пожалуйста, счётчик'},
  {si:'… යන්න කීයද?', s:'… yan-na kee-ya-da?', en:'How much to go to …?', hi:'… तक कितना लगेगा?', ru:'Сколько стоит поездка до …?'},
  {si:'මෙතන නවත්තන්න', s:'me-tha-na na-wath-than-na', en:'Stop here, please', hi:'यहाँ रोकिए', ru:'Остановитесь здесь, пожалуйста'},
  {si:'වමට / දකුණට / කෙලින්ම', s:'wa-ma-ta / da-ku-na-ta / ke-lin-ma', en:'Left / right / straight', hi:'बाएँ / दाएँ / सीधे', ru:'Налево / направо / прямо'},
  {si:'හෙමින් යන්න', s:'he-min yan-na', en:'Please go slowly', hi:'कृपया धीरे चलिए', ru:'Пожалуйста, медленнее'}]},
 { id:'food', t:{en:'Food and drink',hi:'खाना-पीना',ru:'Еда и напитки'}, items:[
  {si:'මට වතුර ඕනේ', s:'ma-ta wa-thu-ra o-ne', en:'I would like water', hi:'मुझे पानी चाहिए', ru:'Мне нужна вода'},
  {si:'සැර අඩුවෙන් දාන්න', s:'sa-ra a-du-wen daan-na', en:'Less spicy, please', hi:'कम मसालेदार, कृपया', ru:'Поменьше остроты, пожалуйста'},
  {si:'මම නිර්මාංශයි', s:'ma-ma nir-maam-sa-yi', en:'I am vegetarian', hi:'मैं शाकाहारी हूँ', ru:'Я вегетарианец (вегетарианка)'},
  {si:'බිල දෙන්න', s:'bi-la den-na', en:'The bill, please', hi:'बिल दीजिए', ru:'Счёт, пожалуйста'},
  {si:'ගොඩක් රසයි', s:'go-dak ra-sa-yi', en:'Very tasty!', hi:'बहुत स्वादिष्ट!', ru:'Очень вкусно!'}]},
 { id:'hotel', t:{en:'Hotel',hi:'होटल',ru:'Отель'}, items:[
  {si:'කාමරයක් තියෙනවද?', s:'kaa-ma-ra-yak thi-ye-na-wa-da?', en:'Do you have a room?', hi:'क्या कमरा खाली है?', ru:'У вас есть свободный номер?'},
  {si:'Wi-Fi password එක මොකක්ද?', s:'wi-fi pass-word e-ka mo-kak-da?', en:'What is the Wi-Fi password?', hi:'वाई-फ़ाई का पासवर्ड क्या है?', ru:'Какой пароль от Wi-Fi?'},
  {si:'උණු වතුර නැහැ', s:'u-nu wa-thu-ra na-ha', en:'There is no hot water', hi:'गर्म पानी नहीं आ रहा है', ru:'Нет горячей воды'}]},
 { id:'shop', t:{en:'Shopping',hi:'खरीदारी',ru:'Покупки'}, items:[
  {si:'මේකට කීයද?', s:'me-ka-ta kee-ya-da?', en:'How much is this?', hi:'यह कितने का है?', ru:'Сколько это стоит?'},
  {si:'ගොඩක් මිල වැඩියි', s:'go-dak mi-la wa-di-yi', en:'That is too expensive', hi:'यह बहुत महँगा है', ru:'Это слишком дорого'},
  {si:'මිල අඩු කරන්න පුළුවන්ද?', s:'mi-la a-du ka-ran-na pu-lu-wan-da?', en:'Can you reduce the price?', hi:'क्या आप दाम कम कर सकते हैं?', ru:'Можно сделать скидку?'},
  {si:'මට එපා, ස්තුතියි', s:'ma-ta e-paa, sthu-thi-yi', en:'No, thank you', hi:'नहीं, धन्यवाद', ru:'Нет, спасибо'}]},
 { id:'where', t:{en:'Directions',hi:'रास्ता पूछना',ru:'Как пройти'}, items:[
  {si:'වැසිකිළිය කොහෙද?', s:'wa-si-ki-li-ya ko-he-da?', en:'Where is the toilet?', hi:'शौचालय कहाँ है?', ru:'Где туалет?'},
  {si:'බස් නැවතුම කොහෙද?', s:'bas na-wa-thu-ma ko-he-da?', en:'Where is the bus stop?', hi:'बस स्टॉप कहाँ है?', ru:'Где автобусная остановка?'},
  {si:'දුම්රිය ස්ථානය කොහෙද?', s:'dum-ri-ya sthaa-na-ya ko-he-da?', en:'Where is the railway station?', hi:'रेलवे स्टेशन कहाँ है?', ru:'Где железнодорожный вокзал?'},
  {si:'ඈතද?', s:'aa-tha-da?', en:'Is it far?', hi:'क्या यह दूर है?', ru:'Это далеко?'}]},
 { id:'help', t:{en:'Health and emergency',hi:'स्वास्थ्य और आपातकाल',ru:'Здоровье и экстренные случаи'}, items:[
  {si:'මට වෛද්‍යවරයෙක් ඕනේ', s:'ma-ta wai-dya-wa-ra-yek o-ne', en:'I need a doctor', hi:'मुझे डॉक्टर चाहिए', ru:'Мне нужен врач'},
  {si:'රෝහල කොහෙද?', s:'ro-ha-la ko-he-da?', en:'Where is the hospital?', hi:'अस्पताल कहाँ है?', ru:'Где больница?'},
  {si:'පොලීසියට කතා කරන්න', s:'po-lee-si-ya-ta ka-thaa ka-ran-na', en:'Please call the police', hi:'कृपया पुलिस को बुलाइए', ru:'Вызовите полицию, пожалуйста'},
  {si:'උදව් කරන්න!', s:'u-dawu ka-ran-na!', en:'Help!', hi:'मदद कीजिए!', ru:'Помогите!'},
  {si:'මට පාර නැතිවුණා', s:'ma-ta paa-ra na-thi-wu-naa', en:'I am lost', hi:'मैं रास्ता भटक गया/गई हूँ', ru:'Я заблудился (заблудилась)'},
  {si:'මට … ඇලර්ජියි', s:'ma-ta … a-lar-ji-yi', en:'I am allergic to …', hi:'मुझे … से एलर्जी है', ru:'У меня аллергия на …'}]}
];
