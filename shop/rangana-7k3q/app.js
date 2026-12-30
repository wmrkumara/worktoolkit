/* WhatsApp Shop Kit - app.js (Stage 2: catalogue + cart + WhatsApp order)
   Reads config.json and products.json. Nothing shop-specific is written in this file.
   No customer data is stored anywhere: name, phone and address live only in the form
   and in the WhatsApp message the customer chooses to send. */
(function () {
  "use strict";

  var MAX_MESSAGE_LENGTH = 1500;
  var MAX_QTY = 99;
  var CART_KEY = "shopCart";
  var LANG_KEY = "shopLang";

  // Fixed words used by the page itself (not shop details).
  var TEXT = {
    si: {
      add: "එකතු කරන්න",
      added: "එකතු කළා ✓",
      outOfStock: "තොගය අවසන්",
      badgeNew: "අලුත්",
      badgePopular: "ජනප්‍රිය",
      close: "වසන්න",
      loading: "පූරණය වෙමින්…",
      loadError: "සමාවෙන්න, භාණ්ඩ ලැයිස්තුව දැන් පෙන්වන්න බැහැ. පසුව නැවත උත්සාහ කරන්න, නැත්නම් අපට WhatsApp කරන්න.",
      configError: "සමාවෙන්න, කඩේ තොරතුරු පූරණය කරන්න බැහැ. පසුව නැවත උත්සාහ කරන්න.",
      noProducts: "දැනට භාණ්ඩ කිසිවක් නැත.",
      contact: "අමතන්න හෝ WhatsApp කරන්න",
      map: "සිතියමේ බලන්න",
      switchTo: "EN",
      switchLabel: "Switch to English",
      all: "සියල්ල",
      searchLabel: "භාණ්ඩ සොයන්න",
      searchPlaceholder: "නමින් සොයන්න…",
      filterLabel: "වර්ග",
      noMatch: "ඔබ සොයන භාණ්ඩ හමු වුණේ නැහැ. වෙනත් වචනයකින් උත්සාහ කරන්න.",
      viewOrder: "ඇණවුම බලන්න",
      items: "භාණ්ඩ",
      orderTitle: "ඔබේ ඇණවුම",
      cartEmpty: "ඔබේ ඇණවුමේ තාම කිසිවක් නැහැ. භාණ්ඩ එකතු කරන්න.",
      total: "එකතුව",
      optionalNote: "පහත තොරතුරු අත්‍යවශ්‍ය නැහැ (optional). ඒවා කොහේවත් සේව් වෙන්නේ නැහැ — යවන WhatsApp පණිවිඩයට පමණක් එකතු වෙනවා.",
      lblName: "ඔබේ නම (optional)",
      lblPhone: "දුරකථන අංකය (optional)",
      lblAddress: "බෙදාහැරීමේ ලිපිනය (optional)",
      plus: "එකක් වැඩි කරන්න",
      minus: "එකක් අඩු කරන්න",
      remove: "ඉවත් කරන්න",
      send: "WhatsApp හරහා ඇණවුම යවන්න",
      tooLong: "ඇණවුම ඉතා දිගයි. කරුණාකර එය කොටස් දෙකකට බෙදා වෙන වෙනම යවන්න.",
      waNotReady: "WhatsApp ඇණවුම් තවම සකසා නැහැ. කරුණාකර කඩේට කෙලින්ම අමතන්න.",
      msgGreeting: "ආයුබෝවන් {shop}! මට මේ order එක දාන්න ඕනේ:",
      msgTotal: "එකතුව",
      msgName: "නම",
      msgPhone: "දුරකථන අංකය",
      msgAddress: "ලිපිනය",
      sizeLabel: "ප්‍රමාණය",
      colourLabel: "වර්ණය",
      chooseSize: "ප්‍රමාණය…",
      chooseColour: "වර්ණය…",
      needSize: "කරුණාකර ප්‍රමාණය තෝරන්න.",
      needColour: "කරුණාකර වර්ණය තෝරන්න.",
      priceFrom: "{price} සිට",
      lblNote: "කඩේට සටහනක් (optional)",
      lblWhen: "කවදාද අවශ්‍ය? (optional)",
      whenHint: "උදා: අද හවස 6.30",
      lblOrderType: "ඇණවුම ගන්නා ආකාරය",
      type_pickup: "කඩෙන් ගන්නවා (Pickup)",
      type_delivery: "ගෙදරටම ගෙන්වාගන්නවා (Delivery)",
      type_dinein: "කඩේ ඉඳගෙන (Dine-in)",
      msgType: "ඇණවුම් ආකාරය",
      msgWhen: "වේලාව",
      msgNote: "සටහන"
    },
    en: {
      add: "Add",
      added: "Added ✓",
      outOfStock: "Out of stock",
      badgeNew: "New",
      badgePopular: "Popular",
      close: "Close",
      loading: "Loading…",
      loadError: "Sorry, we cannot show the products right now. Please try again later, or send us a WhatsApp message.",
      configError: "Sorry, the shop details could not be loaded. Please try again later.",
      noProducts: "There are no products yet.",
      contact: "Call or WhatsApp us",
      map: "See our location on the map",
      switchTo: "සිං",
      switchLabel: "සිංහලට මාරු වන්න",
      all: "All",
      searchLabel: "Search products",
      searchPlaceholder: "Search by name…",
      filterLabel: "Categories",
      noMatch: "No products found. Please try a different word.",
      viewOrder: "View order",
      items: "items",
      orderTitle: "Your order",
      cartEmpty: "Your order is empty. Please add some products.",
      total: "Total",
      optionalNote: "The details below are optional. They are not saved anywhere; they only go into the WhatsApp message you send.",
      lblName: "Your name (optional)",
      lblPhone: "Phone number (optional)",
      lblAddress: "Delivery address (optional)",
      plus: "Add one more",
      minus: "Remove one",
      remove: "Remove",
      send: "Send order on WhatsApp",
      tooLong: "This order is too long for one message. Please split it into two orders and send them separately.",
      waNotReady: "WhatsApp ordering is not set up yet. Please contact the shop directly.",
      msgGreeting: "Hello {shop}! I would like to place this order:",
      msgTotal: "Total",
      msgName: "Name",
      msgPhone: "Phone",
      msgAddress: "Address",
      sizeLabel: "Size",
      colourLabel: "Colour",
      chooseSize: "Choose size",
      chooseColour: "Choose colour",
      needSize: "Please choose a size.",
      needColour: "Please choose a colour.",
      priceFrom: "From {price}",
      lblNote: "Note for the shop (optional)",
      lblWhen: "When do you need it? (optional)",
      whenHint: "e.g. today 6:30 pm",
      lblOrderType: "How would you like your order?",
      type_pickup: "Pickup",
      type_delivery: "Delivery",
      type_dinein: "Dine-in",
      msgType: "Order type",
      msgWhen: "When",
      msgNote: "Note"
    }
  };

  // Ways of getting the order that a shop can switch on in config.json ("orderTypes").
  var ORDER_TYPES = ["pickup", "delivery", "dinein"];

  var state = {
    config: null,
    categories: [],
    products: [],
    lang: "si",
    waOk: false,
    orderTypes: [],   // from config.json "orderTypes" (empty = no pickup/delivery question)
    orderType: "",    // the one the customer has chosen (not stored)
    cart: {},         // cart key (product id, or id~size~colour) -> quantity
    category: "all",  // selected category chip (not stored)
    query: ""         // search text (not stored)
  };

  function $(id) { return document.getElementById(id); }

  // ---------- Safe localStorage (can fail on some phones/browsers) ----------
  function storeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  // ---------- Small helpers ----------
  function t(key) { return TEXT[state.lang][key]; }

  // Picks the Si or En version of a field, falls back to the other language if empty.
  function pick(obj, base) {
    var si = obj[base + "Si"], en = obj[base + "En"];
    if (state.lang === "si") return si || en || "";
    return en || si || "";
  }

  function formatNumber(n) {
    return String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function formatPrice(n) {
    var num = Math.round(Number(n));
    if (!isFinite(num)) return "";
    return (state.config.currencyLabel || "Rs.") + " " + (num < 0 ? "-" : "") + formatNumber(num);
  }

  function showStatus(message, isError) {
    var el = $("status");
    el.textContent = message;
    el.className = "status" + (isError ? " error" : "");
    el.hidden = false;
  }
  function hideStatus() { $("status").hidden = true; }

  function fetchJson(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(url + " returned status " + res.status);
      return res.json();
    });
  }

  function findProduct(id) {
    for (var i = 0; i < state.products.length; i++) {
      if (state.products[i].id === id) return state.products[i];
    }
    return null;
  }

  // ---------- Variants: optional sizes and colours on a product ----------
  var MAX_OPTIONS = 12;
  var MAX_OPTION_LENGTH = 30;

  function cleanKey(s) { return String(s).replace(/[~"'\\<>]/g, "").trim(); }

  // Accepts "M" or { "nameSi": "...", "nameEn": "...", "price": 550 } and returns [{ si, en, key, price }].
  // A price is allowed on sizes only. It is the full price of that size (it replaces the product price).
  function normalizeOptions(list, label, pid, allowPrice) {
    var out = [], seen = {};
    if (list === undefined || list === null) return out;
    var where = "products.json (" + pid + ") " + label;
    if (!Array.isArray(list)) { warnOnce(where, where + " must be a list, like [\"S\", \"M\"]. It is ignored."); return out; }
    list.forEach(function (raw) {
      var si, en;
      var price = null;
      if (typeof raw === "string" || typeof raw === "number") { si = en = String(raw); }
      else if (raw && typeof raw === "object") {
        si = String(raw.nameSi || ""); en = String(raw.nameEn || "");
        if (raw.price !== undefined && raw.price !== null && raw.price !== "") {
          var pr = Number(raw.price);
          if (!allowPrice) {
            warnOnce(where + "price" + (en || si), where + ": a price on \"" + (en || si) + "\" is ignored. Prices can only be given to sizes.");
          } else if (!isFinite(pr) || pr < 0 || pr > 100000000) {
            warnOnce(where + "badprice" + (en || si), where + ": the price of \"" + (en || si) + "\" must be a number like 550. The product's own price is used.");
          } else {
            price = Math.round(pr);
          }
        }
      }
      else return;
      si = si.trim(); en = en.trim();
      if (!si && !en) return;
      if (!si) si = en;
      if (!en) en = si;
      if (si.length > MAX_OPTION_LENGTH || en.length > MAX_OPTION_LENGTH) {
        warnOnce(where + si, where + ': "' + si + '" is longer than ' + MAX_OPTION_LENGTH + " letters and is ignored.");
        return;
      }
      var key = cleanKey(en) || cleanKey(si);
      if (!key || seen[key]) { warnOnce(where + key, where + ': "' + en + '" is empty or repeated and is ignored.'); return; }
      if (out.length >= MAX_OPTIONS) { warnOnce(where + "max", where + " has more than " + MAX_OPTIONS + " choices; the extra ones are ignored."); return; }
      seen[key] = true;
      out.push({ si: si, en: en, key: key, price: price });
    });
    return out;
  }

  function prepareProducts() {
    state.products.forEach(function (p) {
      p._sizes = normalizeOptions(p.sizes, "sizes", p.id, true);
      p._colours = normalizeOptions(p.colours, "colours", p.id, false);
      p._priced = p._sizes.some(function (o) { return o.price !== null; });
    });
  }

  function hasOptions(p) { return !!((p._sizes && p._sizes.length) || (p._colours && p._colours.length)); }
  function optionLabel(o) { return state.lang === "si" ? o.si : o.en; }
  function findOption(list, key) {
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }

  // A cart key is the product id, or id~size~colour when the product has choices.
  function cartKey(p, size, colour) {
    if (!hasOptions(p)) return p.id;
    return p.id + "~" + (size ? size.key : "") + "~" + (colour ? colour.key : "");
  }

  // Turns a cart key back into { p, size, colour }, or null if it no longer matches the products.
  function parseKey(key) {
    var parts = String(key).split("~");
    var p = findProduct(parts[0]);
    if (!p) return null;
    var size = null, colour = null;
    if (!hasOptions(p)) return parts.length === 1 ? { p: p, size: null, colour: null } : null;
    if (p._sizes.length) { size = findOption(p._sizes, parts[1] || ""); if (!size) return null; }
    if (p._colours.length) { colour = findOption(p._colours, parts[2] || ""); if (!colour) return null; }
    return { p: p, size: size, colour: colour };
  }

  // ---------- Prices (a size can have its own price) ----------
  function basePrice(p) { return Math.round(Number(p.price) || 0); }
  function sizePrice(p, size) { return size && size.price !== null ? size.price : basePrice(p); }
  // Price of one item of a cart line (parsed with parseKey).
  function unitPrice(v) { return sizePrice(v.p, v.size); }
  function lowestPrice(p) {
    var low = basePrice(p);
    if (p._priced) {
      low = Infinity;
      p._sizes.forEach(function (o) { low = Math.min(low, sizePrice(p, o)); });
    }
    return low;
  }
  // "Rs. 350", or "From Rs. 350" when the sizes cost different amounts.
  function priceText(p) {
    if (!p._priced) return formatPrice(p.price);
    var low = lowestPrice(p);
    var differs = p._sizes.some(function (o) { return sizePrice(p, o) !== low; });
    return differs ? t("priceFrom").replace("{price}", formatPrice(low)) : formatPrice(low);
  }

  function variantText(v) {
    var bits = [];
    if (v.size) bits.push(optionLabel(v.size));
    if (v.colour) bits.push(optionLabel(v.colour));
    return bits.join(", ");
  }

  // ---------- Safe values from the data files ----------
  var warned = {};
  function warnOnce(key, message) {
    if (warned[key]) return;
    warned[key] = true;
    console.error("[Shop Kit] " + message);
  }

  // Pictures must be files inside this site's own "images/" folder.
  // This stops a typo or a copied web address from making customers' phones contact another website.
  function safeImagePath(path, where) {
    var p = String(path || "").trim();
    if (!p) return "";
    if (/^images\/[^:\\]+$/.test(p) && p.indexOf("..") === -1 && p.indexOf("//") === -1) return p;
    warnOnce("img:" + p, where + " problem: the picture path \"" + p + "\" is not allowed. " +
      "It must be a file inside the images folder, like images/p001.webp (no http://, no ../). The picture is hidden.");
    return "";
  }

  // Links to other websites (the map link) must be https:// addresses.
  function safeHttpsUrl(url, where) {
    var u = String(url || "").trim();
    if (!u) return "";
    if (/^https:\/\/[^\s<>"']+$/i.test(u)) return u;
    warnOnce("url:" + u, where + " problem: \"" + u + "\" must be a full web address starting with https://. The link is hidden.");
    return "";
  }

  // Contrast ratio of a #rrggbb colour against white (WCAG: 4.5 or more is readable for normal text).
  function contrastWithWhite(hex) {
    function chan(i) {
      var v = parseInt(hex.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    var lum = 0.2126 * chan(1) + 0.7152 * chan(3) + 0.0722 * chan(5);
    return 1.05 / (lum + 0.05);
  }

  // ---------- Config checks ----------
  function validateConfig(cfg) {
    // WhatsApp number: digits only, with country code, no plus sign.
    var num = String(cfg.whatsappNumber || "");
    if (/^[1-9][0-9]{9,14}$/.test(num)) {
      state.waOk = true;
    } else {
      state.waOk = false;
      console.error(
        "[Shop Kit] config.json problem: \"whatsappNumber\" must be digits only, with the country code and NO plus sign " +
        "(for Sri Lanka: 94 then the number without the first 0, for example 94771234567). Current value: \"" + num + "\". " +
        "The page still works, but ordering by WhatsApp will not."
      );
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(cfg.primaryColor || "")) {
      console.error("[Shop Kit] config.json problem: \"primaryColor\" must look like #8a3b12. Using the default colour.");
    } else {
      var ratio = contrastWithWhite(cfg.primaryColor);
      if (ratio < 4.5) {
        console.error("[Shop Kit] config.json warning: \"primaryColor\" " + cfg.primaryColor + " is too light. White text on it has a contrast of " +
          ratio.toFixed(1) + ":1 and needs at least 4.5:1 to be easy to read. Please choose a darker colour.");
      }
    }
    safeImagePath(cfg.logo, "config.json \"logo\"");
    safeHttpsUrl(cfg.mapLink, "config.json \"mapLink\"");
    if (cfg.defaultLanguage !== "si" && cfg.defaultLanguage !== "en") {
      console.error("[Shop Kit] config.json problem: \"defaultLanguage\" must be \"si\" or \"en\". Using \"si\".");
    }
  }

  // ---------- Cart (kept in localStorage, always inside try/catch) ----------
  function loadCart() {
    var cart = {};
    try {
      var raw = storeGet(CART_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          Object.keys(parsed).forEach(function (id) {
            var v = parseKey(id);
            var q = Math.floor(Number(parsed[id]));
            // Only keep products (and choices) that still exist and are available.
            if (v && v.p.available !== false && q > 0) cart[id] = Math.min(q, MAX_QTY);
          });
        }
      }
    } catch (e) { cart = {}; }
    state.cart = cart;
  }

  function saveCart() {
    try { storeSet(CART_KEY, JSON.stringify(state.cart)); } catch (e) { /* ignore */ }
  }

  function cartCount() {
    var n = 0;
    Object.keys(state.cart).forEach(function (id) { n += state.cart[id]; });
    return n;
  }

  function cartTotal() {
    var sum = 0;
    Object.keys(state.cart).forEach(function (id) {
      var v = parseKey(id);
      if (v) sum += unitPrice(v) * state.cart[id];
    });
    return sum;
  }

  function changeQty(id, delta) {
    var v = parseKey(id);
    if (!v || v.p.available === false) return;
    var q = (state.cart[id] || 0) + delta;
    if (q <= 0) delete state.cart[id];
    else state.cart[id] = Math.min(q, MAX_QTY);
    saveCart();
    updateCartUi();
  }

  function removeItem(id) {
    delete state.cart[id];
    saveCart();
    updateCartUi();
  }

  // ---------- WhatsApp message ----------
  function oneLine(s) { return String(s || "").replace(/\s*[\r\n]+\s*/g, ", ").trim(); }

  function buildMessage() {
    var L = TEXT[state.lang];
    var c = state.config;
    // The shop name in the greeting follows the example in the brief (English name, Sinhala as fallback).
    var shop = c.shopNameEn || c.shopNameSi || "";
    var lines = [L.msgGreeting.replace("{shop}", shop)];

    var ids = Object.keys(state.cart);
    var n = 0;
    ids.forEach(function (id) {
      var v = parseKey(id);
      if (!v) return;
      var p = v.p;
      n += 1;
      var qty = state.cart[id];
      var line = unitPrice(v) * qty;
      var vt = variantText(v);
      lines.push(n + ") " + pick(p, "name") + (vt ? " \u2013 " + vt : "") + " x " + qty + " \u2014 " + formatPrice(line));
    });

    lines.push(L.msgTotal + ": " + formatPrice(cartTotal()));

    var name = oneLine($("inName").value);
    var phone = oneLine($("inPhone").value);
    var address = oneLine($("inAddress").value);
    var when = oneLine($("inWhen").value);
    var note = oneLine($("inNote").value);
    var asksType = state.orderTypes.length > 0;
    if (asksType) lines.push(L.msgType + ": " + L["type_" + state.orderType]);
    lines.push(L.msgName + ": " + (name || "______"));
    if (phone) lines.push(L.msgPhone + ": " + phone);
    if (addressWanted()) lines.push(L.msgAddress + ": " + (address || "______"));
    if (asksType && when) lines.push(L.msgWhen + ": " + when);
    if (note) lines.push(L.msgNote + ": " + note);

    return lines.join("\n");
  }

  function updateSendButton() {
    var btn = $("sendBtn");
    var warn = $("orderWarn");
    btn.textContent = t("send");

    var empty = cartCount() === 0;
    var message = empty ? "" : buildMessage();
    var tooLong = message.length > MAX_MESSAGE_LENGTH;

    var disabled = false;
    warn.hidden = true;

    if (empty) {
      disabled = true;
    } else if (!state.waOk) {
      disabled = true;
      warn.textContent = t("waNotReady");
      warn.hidden = false;
    } else if (tooLong) {
      disabled = true;
      warn.textContent = t("tooLong");
      warn.hidden = false;
    }

    if (disabled) {
      btn.setAttribute("aria-disabled", "true");
      btn.removeAttribute("href");
    } else {
      btn.removeAttribute("aria-disabled");
      btn.setAttribute("href", "https://wa.me/" + state.config.whatsappNumber + "?text=" + encodeURIComponent(message));
    }
  }

  // ---------- Rendering: shop info ----------
  function renderShopInfo() {
    var c = state.config;
    var name = pick(c, "shopName");
    $("shopName").textContent = name;
    $("tagline").textContent = pick(c, "tagline");
    document.title = name;

    var logo = $("logo");
    var logoPath = safeImagePath(c.logo, "config.json \"logo\"");
    if (logoPath) {
      logo.src = logoPath;
      logo.alt = name;
      logo.hidden = false;
    } else {
      logo.hidden = true;
    }

    $("aboutText").textContent = pick(c, "about");
    $("addressLine").textContent = c.address || "";
    $("addressLine").hidden = !c.address;
    $("hoursLine").textContent = c.openingHours || "";
    $("hoursLine").hidden = !c.openingHours;

    var mapUrl = safeHttpsUrl(c.mapLink, "config.json \"mapLink\"");
    if (mapUrl) {
      $("mapLink").href = mapUrl;
      $("mapLink").textContent = t("map");
      $("mapLine").hidden = false;
    } else {
      $("mapLine").hidden = true;
    }

    if (state.waOk) {
      $("contactLink").href = "https://wa.me/" + c.whatsappNumber;
      $("contactLink").textContent = t("contact");
      $("contactLine").hidden = false;
    } else {
      $("contactLine").hidden = true;
    }

    var btn = $("langBtn");
    btn.textContent = t("switchTo");
    btn.setAttribute("aria-label", t("switchTo") + ": " + t("switchLabel"));
    document.documentElement.lang = state.lang;
  }

  // ---------- Rendering: product cards ----------
  function makeCard(p, index) {
    var li = document.createElement("li");
    li.className = "card" + (p.available === false ? " unavailable" : "");

    var name = pick(p, "name");

    var photoBtn = document.createElement("button");
    photoBtn.type = "button";
    photoBtn.className = "photo-btn";
    photoBtn.setAttribute("aria-label", name);
    photoBtn.addEventListener("click", function () { openPhoto(p); });
    var img = document.createElement("img");
    var imgPath = safeImagePath(p.image, "products.json (" + p.id + ")");
    if (imgPath) img.src = imgPath;
    img.alt = name;
    img.width = 480;
    img.height = 480;
    // The first row is on screen straight away, so it loads at once; the rest load when scrolled near.
    img.loading = index < 2 ? "eager" : "lazy";
    img.decoding = "async";
    img.addEventListener("error", function () { img.style.visibility = "hidden"; });
    photoBtn.appendChild(img);
    // A product with no photo (common on food menus) is a plain text card; its description shows on the card.
    if (imgPath) li.appendChild(photoBtn); else li.className += " no-photo";

    if (p.badge === "new" || p.badge === "popular") {
      var badge = document.createElement("span");
      badge.className = "badge " + p.badge;
      badge.textContent = p.badge === "new" ? t("badgeNew") : t("badgePopular");
      li.appendChild(badge);
    }

    var body = document.createElement("div");
    body.className = "card-body";

    var h = document.createElement("h2");
    h.className = "p-name";
    h.textContent = name;
    body.appendChild(h);

    if (!imgPath && pick(p, "description")) {
      var desc = document.createElement("p");
      desc.className = "p-desc";
      desc.textContent = pick(p, "description");
      body.appendChild(desc);
    }

    var price = document.createElement("p");
    price.className = "p-price";
    price.textContent = priceText(p);
    body.appendChild(price);

    if (p.available === false) {
      var stock = document.createElement("p");
      stock.className = "p-stock";
      stock.textContent = t("outOfStock");
      body.appendChild(stock);
    }

    var sizeSel = null, colourSel = null, optWarn = null;
    if (p.available !== false && hasOptions(p)) {
      var opts = document.createElement("div");
      opts.className = "p-opts";
      if (p._sizes.length) { sizeSel = makeSelect(t("chooseSize"), p._sizes, t("sizeLabel") + ": " + name, p); opts.appendChild(sizeSel); }
      if (p._colours.length) { colourSel = makeSelect(t("chooseColour"), p._colours, t("colourLabel") + ": " + name, null); opts.appendChild(colourSel); }
      optWarn = document.createElement("p");
      optWarn.className = "opt-warn";
      optWarn.setAttribute("role", "alert");
      optWarn.hidden = true;
      opts.appendChild(optWarn);
      // The red message goes away as soon as the customer changes a choice.
      [sizeSel, colourSel].forEach(function (sel) {
        if (sel) sel.addEventListener("change", function () { optWarn.hidden = true; });
      });
      // The price shown follows the chosen size.
      if (sizeSel && p._priced) {
        sizeSel.addEventListener("change", function () {
          var chosen = findOption(p._sizes, sizeSel.value);
          price.textContent = chosen ? formatPrice(sizePrice(p, chosen)) : priceText(p);
        });
      }
      body.appendChild(opts);
    }

    var add = document.createElement("button");
    add.type = "button";
    add.className = "add-btn";
    add.textContent = t("add");
    add.setAttribute("aria-label", t("add") + ": " + name);
    if (p.available === false) {
      add.disabled = true;
    } else {
      add.addEventListener("click", function () {
        var size = null, colour = null;
        if (sizeSel) {
          size = findOption(p._sizes, sizeSel.value);
          if (!size) { optWarn.textContent = t("needSize"); optWarn.hidden = false; sizeSel.focus(); return; }
        }
        if (colourSel) {
          colour = findOption(p._colours, colourSel.value);
          if (!colour) { optWarn.textContent = t("needColour"); optWarn.hidden = false; colourSel.focus(); return; }
        }
        if (optWarn) optWarn.hidden = true;
        changeQty(cartKey(p, size, colour), 1);
        flashAdded(add);
      });
    }
    body.appendChild(add);

    li.appendChild(body);
    return li;
  }

  // priceOf: the product when the choices carry prices (sizes), so each choice shows its price.
  function makeSelect(placeholder, options, ariaLabel, priceOf) {
    var sel = document.createElement("select");
    sel.className = "opt-select";
    sel.setAttribute("aria-label", ariaLabel);
    var first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    sel.appendChild(first);
    options.forEach(function (o) {
      var op = document.createElement("option");
      op.value = o.key;
      op.textContent = optionLabel(o) + (priceOf && priceOf._priced ? " \u2013 " + formatPrice(sizePrice(priceOf, o)) : "");
      sel.appendChild(op);
    });
    return sel;
  }

  function flashAdded(btn) {
    btn.textContent = t("added");
    btn.classList.add("added");
    setTimeout(function () {
      btn.textContent = t("add");
      btn.classList.remove("added");
    }, 900);
  }

  // Products that match the chosen category and the search text (both languages).
  function visibleProducts() {
    var q = state.query.trim().toLowerCase();
    return state.products.filter(function (p) {
      if (state.category !== "all" && p.category !== state.category) return false;
      if (!q) return true;
      var hay = ((p.nameSi || "") + " " + (p.nameEn || "")).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderGrid() {
    var grid = $("grid");
    while (grid.firstChild) grid.removeChild(grid.firstChild);
    $("noMatch").hidden = true;
    if (!state.products.length) {
      showStatus(t("noProducts"), false);
      return;
    }
    hideStatus();
    var list = visibleProducts();
    if (!list.length) {
      $("noMatch").textContent = t("noMatch");
      $("noMatch").hidden = false;
      return;
    }
    list.forEach(function (p, i) { grid.appendChild(makeCard(p, i)); });
  }

  function renderChips() {
    var box = $("filters");
    box.hidden = state.products.length === 0;
    $("searchLabel").textContent = t("searchLabel");
    $("searchBox").placeholder = t("searchPlaceholder");
    var chips = $("chips");
    chips.setAttribute("aria-label", t("filterLabel"));
    while (chips.firstChild) chips.removeChild(chips.firstChild);

    function addChip(id, label) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = label;
      b.setAttribute("aria-pressed", state.category === id ? "true" : "false");
      b.addEventListener("click", function () {
        state.category = id;
        renderChips();
        renderGrid();
      });
      chips.appendChild(b);
    }

    addChip("all", t("all"));
    // Only show categories that actually have products.
    state.categories.forEach(function (c) {
      var used = state.products.some(function (p) { return p.category === c.id; });
      if (used) addChip(c.id, pick(c, "name"));
    });
  }

  // ---------- Search-engine data (LocalBusiness) built from config.json ----------
  function addStructuredData(cfg) {
    try {
      var data = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": cfg.shopNameEn || cfg.shopNameSi || "",
        "alternateName": cfg.shopNameSi || undefined,
        "description": cfg.aboutEn || cfg.aboutSi || undefined,
        "url": cfg.siteUrl || undefined,
        "telephone": state.waOk ? "+" + cfg.whatsappNumber : undefined,
        "address": cfg.address ? { "@type": "PostalAddress", "streetAddress": cfg.address, "addressCountry": "LK" } : undefined,
        "hasMap": cfg.mapLink || undefined,
        "image": cfg.siteUrl ? cfg.siteUrl.replace(/\/?$/, "/") + "images/og-image.webp" : undefined
      };
      var s = document.createElement("script");
      s.type = "application/ld+json";
      s.textContent = JSON.stringify(data);   // undefined fields are dropped automatically
      document.head.appendChild(s);
    } catch (e) {
      console.error("[Shop Kit] Could not build the search-engine data:", e);
    }
  }

  function setMetaFromConfig(cfg) {
    var desc = [pick(cfg, "tagline"), pick(cfg, "about")].filter(Boolean).join(". ");
    var m = document.querySelector("meta[name=\"description\"]");
    if (m && desc) m.setAttribute("content", desc);
    var tc = document.querySelector("meta[name=\"theme-color\"]");
    if (tc && /^#[0-9a-fA-F]{6}$/.test(cfg.primaryColor || "")) tc.setAttribute("content", cfg.primaryColor);
  }

  // ---------- Photo dialog ----------
  var currentDialogProduct = null;

  function fillDialog() {
    var p = currentDialogProduct;
    if (!p) return;
    var name = pick(p, "name");
    var dlgPath = safeImagePath(p.image, "products.json (" + p.id + ")");
    if (dlgPath) $("dlgImg").src = dlgPath; else $("dlgImg").removeAttribute("src");
    $("dlgImg").alt = name;
    $("dlgName").textContent = name;
    $("dlgPrice").textContent = priceText(p);
    $("dlgDesc").textContent = pick(p, "description");
    var bits = [];
    if (p._sizes && p._sizes.length) {
      bits.push(t("sizeLabel") + ": " + p._sizes.map(function (o) {
        return optionLabel(o) + (p._priced ? " (" + formatPrice(sizePrice(p, o)) + ")" : "");
      }).join(", "));
    }
    if (p._colours && p._colours.length) bits.push(t("colourLabel") + ": " + p._colours.map(optionLabel).join(", "));
    $("dlgOpts").textContent = bits.join("  \u00b7  ");
    $("dlgOpts").hidden = bits.length === 0;
    $("dlgClose").setAttribute("aria-label", t("close"));
  }

  // ---------- Opening and closing panels (with a fallback for phones without <dialog>) ----------
  var legacyBackdrop = null;
  var legacyDialog = null;

  function openDialog(dlg) {
    if (typeof dlg.showModal === "function") {
      dlg.showModal();
      return;
    }
    // Old browser: show it as a fixed panel over a dark background; Escape and tapping outside close it.
    dlg.setAttribute("open", "");
    dlg.className += " legacy";
    if (!legacyBackdrop) {
      legacyBackdrop = document.createElement("div");
      legacyBackdrop.className = "legacy-backdrop";
      legacyBackdrop.addEventListener("click", function () {
        if (legacyDialog) closeDialog(legacyDialog);
      });
      document.body.appendChild(legacyBackdrop);
    }
    legacyBackdrop.hidden = false;
    legacyDialog = dlg;
  }

  function closeDialog(dlg) {
    if (typeof dlg.close === "function") {
      dlg.close();
      afterDialogClosed(dlg);  // safe to run twice: the native "close" event (Escape key) runs it too
      return;
    }
    dlg.removeAttribute("open");
    dlg.className = dlg.className.replace(/\s*\blegacy\b/, "");
    if (legacyBackdrop) legacyBackdrop.hidden = true;
    legacyDialog = null;
    afterDialogClosed(dlg);
  }

  // Runs after any panel has closed (native or fallback).
  function afterDialogClosed(dlg) {
    if (dlg.id === "orderDialog") {
      document.documentElement.classList.remove("lock");
      restoreFocus();
    } else if (dlg.id === "photoDialog") {
      currentDialogProduct = null;
    }
  }

  // Puts keyboard focus on a control that is really visible.
  function restoreFocus() {
    var order = $("viewOrderBtn");
    var candidates = [order, $("searchBox"), $("langBtn")];
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el && !el.hidden && el.offsetParent !== null) { el.focus(); return; }
    }
  }

  function openPhoto(p) {
    currentDialogProduct = p;
    fillDialog();
    openDialog($("photoDialog"));
    $("dlgClose").focus();
  }

  function closePhoto() {
    closeDialog($("photoDialog"));
  }

  // ---------- Order panel ----------
  function renderOrderStaticText() {
    var c = state.config;
    $("orderTitle").textContent = t("orderTitle");
    $("orderClose").setAttribute("aria-label", t("close"));
    $("optionalNote").textContent = t("optionalNote");
    $("lblName").textContent = t("lblName");
    $("lblPhone").textContent = t("lblPhone");
    $("lblAddress").textContent = t("lblAddress");
    $("lblWhen").textContent = t("lblWhen");
    $("inWhen").placeholder = t("whenHint");
    $("lblNote").textContent = t("lblNote");
    renderOrderTypes();
    var d = pick(c, "deliveryNote");
    var pay = pick(c, "paymentNote");
    $("deliveryNote").textContent = d;
    $("deliveryNote").hidden = !d;
    $("paymentNote").textContent = pay;
    $("paymentNote").hidden = !pay;
  }

  // ---------- Pickup / delivery / dine-in (only when the shop lists "orderTypes" in config.json) ----------
  function prepareOrderTypes(cfg) {
    var out = [], seen = {}, raw = cfg.orderTypes;
    if (raw === undefined || raw === null) return out;
    if (!Array.isArray(raw)) {
      console.error("[Shop Kit] config.json problem: \"orderTypes\" must be a list, like [\"pickup\", \"delivery\"]. It is ignored.");
      return out;
    }
    raw.forEach(function (k) {
      k = String(k);
      if (ORDER_TYPES.indexOf(k) === -1) {
        warnOnce("ot:" + k, "config.json problem: \"orderTypes\" can only contain pickup, delivery and dinein. \"" + k + "\" is ignored.");
        return;
      }
      if (!seen[k]) { seen[k] = true; out.push(k); }
    });
    return out;
  }

  // The address is asked only when it is needed: always if the shop has no order types, otherwise only for delivery.
  function addressWanted() {
    return state.orderTypes.length === 0 || state.orderType === "delivery";
  }

  function syncOrderFields() {
    var asks = state.orderTypes.length > 0;
    $("orderTypeBox").hidden = state.orderTypes.length < 2;   // one choice only: nothing to pick
    $("fldWhen").hidden = !asks;
    $("fldAddress").hidden = !addressWanted();
  }

  function renderOrderTypes() {
    var list = $("orderTypeList");
    while (list.firstChild) list.removeChild(list.firstChild);
    $("lblOrderType").textContent = t("lblOrderType");
    state.orderTypes.forEach(function (k) {
      var label = document.createElement("label");
      label.className = "ot-choice";
      var input = document.createElement("input");
      input.type = "radio";
      input.name = "orderType";
      input.value = k;
      input.checked = state.orderType === k;
      input.addEventListener("change", function () {
        if (input.checked) { state.orderType = k; syncOrderFields(); updateSendButton(); }
      });
      var span = document.createElement("span");
      span.textContent = t("type_" + k);
      label.appendChild(input);
      label.appendChild(span);
      list.appendChild(label);
    });
    syncOrderFields();
  }

  function renderCartList(focusSel) {
    var list = $("cartList");
    while (list.firstChild) list.removeChild(list.firstChild);

    var ids = Object.keys(state.cart).filter(function (id) { return !!parseKey(id); });
    var empty = ids.length === 0;
    $("cartEmpty").textContent = t("cartEmpty");
    $("cartEmpty").hidden = !empty;
    $("customerBox").hidden = empty;
    $("cartTotal").hidden = empty;

    ids.forEach(function (id) {
      var v = parseKey(id);
      var p = v.p;
      var qty = state.cart[id];
      var vt = variantText(v);
      var name = pick(p, "name");
      var label = vt ? name + " \u2013 " + vt : name;

      var li = document.createElement("li");
      li.className = "cart-item";

      var nm = document.createElement("p");
      nm.className = "ci-name";
      nm.textContent = name;
      li.appendChild(nm);

      if (vt) {
        var vp = document.createElement("p");
        vp.className = "ci-variant";
        vp.textContent = vt;
        li.appendChild(vp);
      }

      var unit = document.createElement("p");
      unit.className = "ci-unit";
      unit.textContent = formatPrice(unitPrice(v));
      li.appendChild(unit);

      var row = document.createElement("div");
      row.className = "ci-row";

      var minus = document.createElement("button");
      minus.type = "button";
      minus.className = "qty-btn";
      minus.textContent = "\u2212";
      minus.setAttribute("aria-label", t("minus") + ": " + label);
      minus.setAttribute("data-act", "minus");
      minus.setAttribute("data-id", id);
      minus.addEventListener("click", function () { changeQty(id, -1); });

      var num = document.createElement("span");
      num.className = "qty-num";
      num.textContent = String(qty);

      var plus = document.createElement("button");
      plus.type = "button";
      plus.className = "qty-btn";
      plus.textContent = "+";
      plus.setAttribute("aria-label", t("plus") + ": " + label);
      plus.setAttribute("data-act", "plus");
      plus.setAttribute("data-id", id);
      plus.addEventListener("click", function () { changeQty(id, 1); });

      var line = document.createElement("span");
      line.className = "ci-line";
      line.textContent = formatPrice(unitPrice(v) * qty);

      var rem = document.createElement("button");
      rem.type = "button";
      rem.className = "remove-btn";
      rem.textContent = t("remove");
      rem.setAttribute("aria-label", t("remove") + ": " + label);
      rem.setAttribute("data-act", "remove");
      rem.setAttribute("data-id", id);
      rem.addEventListener("click", function () { removeItem(id); });

      row.appendChild(minus);
      row.appendChild(num);
      row.appendChild(plus);
      row.appendChild(line);
      row.appendChild(rem);
      li.appendChild(row);
      list.appendChild(li);
    });

    $("cartTotal").textContent = "";
    var lbl = document.createElement("span");
    lbl.textContent = t("total");
    var val = document.createElement("span");
    val.textContent = formatPrice(cartTotal());
    $("cartTotal").appendChild(lbl);
    $("cartTotal").appendChild(val);

    // Put keyboard focus back on the same control after the list is redrawn.
    if (focusSel) {
      var el = list.querySelector(focusSel);
      if (el) el.focus();
    }
  }

  function updateViewOrderButton() {
    var count = cartCount();
    var btn = $("viewOrderBtn");
    if (count === 0) {
      btn.hidden = true;
      document.body.classList.remove("has-cart");
      return;
    }
    btn.textContent = t("viewOrder") + " \u00b7 " + count + " " + t("items") + " \u00b7 " + formatPrice(cartTotal());
    btn.hidden = false;
    document.body.classList.add("has-cart");
  }

  function updateCartUi(focusSel) {
    updateViewOrderButton();
    renderCartList(focusSel);
    updateSendButton();
  }

  function orderDialogOpen() { return $("orderDialog").hasAttribute("open"); }

  function openOrder() {
    var dlg = $("orderDialog");
    renderOrderStaticText();
    updateCartUi();
    openDialog(dlg);
    document.documentElement.classList.add("lock");
    $("orderClose").focus();
  }

  function closeOrder() {
    closeDialog($("orderDialog"));
  }

  // Keeps focus on the clicked +/- button when the list is redrawn.
  function wrapQtyFocus() {
    var list = $("cartList");
    list.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-id]") : null;
      if (!b) return;
      var act = b.getAttribute("data-act");
      var id = b.getAttribute("data-id");
      if (act === "plus" || act === "minus") {
        // The button's own click handler runs first and redraws the list; restore focus now.
        var stillThere = state.cart[id] ? "button[data-act=\"" + act + "\"][data-id=\"" + id + "\"]" : null;
        if (stillThere) {
          var el = list.querySelector(stillThere);
          if (el) el.focus();
        }
      }
    });
  }

  // ---------- Language ----------
  function setLanguage(lang) {
    state.lang = lang;
    storeSet(LANG_KEY, lang);
    renderShopInfo();
    setMetaFromConfig(state.config);
    if (state.products.length) { renderChips(); renderGrid(); }
    fillDialog();
    renderOrderStaticText();
    updateCartUi();
  }

  // ---------- Start ----------
  function applyColor(cfg) {
    if (/^#[0-9a-fA-F]{6}$/.test(cfg.primaryColor || "")) {
      document.documentElement.style.setProperty("--primary", cfg.primaryColor);
    }
  }

  function start() {
    var saved = storeGet(LANG_KEY);
    state.lang = (saved === "si" || saved === "en") ? saved : "si";

    $("langBtn").addEventListener("click", function () {
      setLanguage(state.lang === "si" ? "en" : "si");
    });
    $("dlgClose").addEventListener("click", closePhoto);
    $("photoDialog").addEventListener("click", function (e) {
      if (e.target === $("photoDialog")) closePhoto();
    });

    $("viewOrderBtn").addEventListener("click", openOrder);
    $("orderClose").addEventListener("click", closeOrder);
    $("orderDialog").addEventListener("click", function (e) {
      if (e.target === $("orderDialog")) closeOrder();
    });
    // Native panels fire "close" (also when the customer presses Escape or the Back gesture).
    $("orderDialog").addEventListener("close", function () { afterDialogClosed($("orderDialog")); });
    $("photoDialog").addEventListener("close", function () { afterDialogClosed($("photoDialog")); });
    // Fallback panels (old browsers) close with Escape too.
    document.addEventListener("keydown", function (e) {
      if ((e.key === "Escape" || e.key === "Esc") && legacyDialog) closeDialog(legacyDialog);
    });
    ["inName", "inPhone", "inAddress", "inWhen", "inNote"].forEach(function (id) {
      $(id).addEventListener("input", updateSendButton);
    });
    $("sendBtn").addEventListener("click", function (e) {
      if ($("sendBtn").getAttribute("aria-disabled") === "true") e.preventDefault();
    });
    wrapQtyFocus();
    $("searchBox").addEventListener("input", function () {
      state.query = $("searchBox").value;
      renderGrid();
    });

    showStatus(t("loading"), false);

    // Ask for both data files at the same moment (faster on slow connections).
    var productsRequest = fetchJson("products.json");
    productsRequest.catch(function () { /* handled below */ });

    fetchJson("config.json").then(function (cfg) {
      state.config = cfg;
      if (!(saved === "si" || saved === "en")) {
        state.lang = cfg.defaultLanguage === "en" ? "en" : "si";
      }
      validateConfig(cfg);
      state.orderTypes = prepareOrderTypes(cfg);
      state.orderType = state.orderTypes[0] || "";
      applyColor(cfg);
      renderShopInfo();
      setMetaFromConfig(cfg);
      addStructuredData(cfg);
      return productsRequest.then(function (data) {
        state.categories = Array.isArray(data.categories) ? data.categories : [];
        state.products = Array.isArray(data.products) ? data.products : [];
        prepareProducts();
        loadCart();
        renderChips();
        renderGrid();
        renderOrderStaticText();
        updateCartUi();
      }, function (err) {
        console.error("[Shop Kit] Could not load products.json:", err);
        showStatus(t("loadError"), true);
      });
    }).catch(function (err) {
      console.error("[Shop Kit] Could not load config.json:", err);
      $("shopName").textContent = "";
      showStatus(TEXT.si.configError + " / " + TEXT.en.configError, true);
    });
  }

  start();
})();
