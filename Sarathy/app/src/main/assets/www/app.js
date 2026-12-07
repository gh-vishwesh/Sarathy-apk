/* SARATHY for Android - offline, picture-led civic and legal help.
   Port of SARATHY.py (Tkinter) to a phone UI. All content ships inside the app;
   the only things that need internet are the official websites it can open. */
(function () {
  "use strict";
  var D = window.SARATHY_DATA;
  var N = window.SarathyNative || null;            // Android bridge (absent in a browser preview)
  var view = document.getElementById("view");
  var LANG_CODE = { English: "en-IN", Tamil: "ta-IN", Hindi: "hi-IN" };
  var PALETTE = ["#1d5fd1", "#8a5a12", "#c2185b", "#0f8a7a", "#6a4fb3", "#e07000", "#2e7d32"];

  // Small line icons (replace the large emoji that were used before).
  var ICONS = {
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    stopsq: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
    speaker: '<path d="M4 10v4h4l5 4V6L8 10H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    file: '<path d="M14 3H6v18h12V7l-4-4z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
    pin: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
  };
  function icon(n, cls) { return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>'; }

  var AREA_LABEL = {
    Tamil: { "Police / FIR": "காவல் / FIR", "Land / Patta": "நிலம் / பட்டா", "Women Safety": "பெண்கள் பாதுகாப்பு",
      "Student Help": "மாணவர் உதவி", "Government Schemes": "அரசு திட்டங்கள்", "Salary / Work": "சம்பளம் / வேலை", "Legal Guidance": "சட்ட வழிகாட்டல்" },
    Hindi: { "Police / FIR": "पुलिस / FIR", "Land / Patta": "ज़मीन / पट्टा", "Women Safety": "महिला सुरक्षा",
      "Student Help": "छात्र सहायता", "Government Schemes": "सरकारी योजनाएँ", "Salary / Work": "वेतन / काम", "Legal Guidance": "कानूनी मार्गदर्शन" }
  };
  var UI = {
    English: { speak: "Speak your problem", listening: "Listening… speak now", processing: "Understanding…", tapStop: "Tap the mic again to stop",
      status: "Tap the mic and speak in English", brand: "A guide when you need direction", categories: "Choose a help area",
      prev: "Previous", next: "Next", sits: "Situations", of: "of", listen: "Listen to solution", stop: "Stop audio",
      official: "Official website", copy: "Copy helpline", emergency: "Emergency 112", women: "Women safety",
      heard: "SARATHY heard:", touchMatch: "Touch the matching problem:", close: "Close", cancel: "Cancel", call: "Call",
      dialQ: "Open the phone dialler for", copied: "Copied. You can paste this information.",
      offlineNote: "Works without internet. Official websites need internet.",
      noHelpline: "No direct national helpline number listed for this situation.",
      webQ: "The official website will open in your browser. Internet access is required. For immediate danger, call 112.",
      open: "Open", touchArea: "Touch a situation to see the help.", hlTitle: "IMPORTANT HELPLINES (INDIA)",
      hl: { "112": "Emergency", "181": "Women", "1930": "Cyber fraud", "1098": "Child", "15100": "Legal aid" },
      vf: {
        nomatch: "I could not catch that. Please tap the mic and speak again, a little slowly.",
        offline: "Voice input for this language needs internet, or the phone's offline speech pack. Connect to internet and try again, or download the pack once: Settings > Google > Voice (or Search, Assistant & Voice) > Offline speech recognition.",
        audio: "The microphone could not be used. Close other apps that use the mic (calls, recorders) and try again.",
        busy: "Voice input is busy. Wait a moment and try again.",
        unavailable: "Voice input is not available on this phone. Install or update the Google app, or use the pictures and search box.",
        permission: "Please allow the microphone for SARATHY (Settings > Apps > SARATHY > Permissions) to use voice." } },
    Tamil: { speak: "உங்கள் பிரச்சினையைப் பேசுங்கள்", listening: "கேட்கிறது… இப்போது பேசுங்கள்", processing: "புரிந்துகொள்கிறது…", tapStop: "நிறுத்த மைக்கை மீண்டும் தொடவும்",
      status: "மைக்கைத் தொட்டு தமிழில் பேசுங்கள்", brand: "வழி தேவைப்படும்போது ஒரு வழிகாட்டி", categories: "உதவிப் பிரிவைத் தேர்ந்தெடுக்கவும்",
      prev: "முந்தைய", next: "அடுத்து", sits: "சூழ்நிலைகள்", of: "/", listen: "தீர்வைக் கேளுங்கள்", stop: "ஒலியை நிறுத்து",
      official: "அதிகாரப்பூர்வ இணையதளம்", copy: "உதவி எண்ணை நகலெடு", emergency: "அவசரம் 112", women: "பெண்கள் பாதுகாப்பு",
      heard: "SARATHY கேட்டது:", touchMatch: "பொருத்தமான பிரச்சினையைத் தொடவும்:", close: "மூடு", cancel: "ரத்து", call: "அழை",
      dialQ: "இந்த எண்ணுக்கு டயலரைத் திறக்கவா:", copied: "நகலெடுக்கப்பட்டது.",
      offlineNote: "இணையம் இல்லாமலேயே செயல்படும். அதிகாரப்பூர்வ இணையதளங்களுக்கு மட்டும் இணையம் தேவை.",
      noHelpline: "இந்தச் சூழ்நிலைக்கு நேரடி தேசிய உதவி எண் இல்லை.",
      webQ: "அதிகாரப்பூர்வ இணையதளம் உலாவியில் திறக்கும். இணையம் தேவை. உடனடி ஆபத்தில் 112-ஐ அழைக்கவும்.",
      open: "திற", touchArea: "உதவியைக் காண ஒரு சூழ்நிலையைத் தொடவும்.", hlTitle: "முக்கிய உதவி எண்கள் (இந்தியா)",
      hl: { "112": "அவசரம்", "181": "பெண்கள்", "1930": "சைபர் மோசடி", "1098": "குழந்தை", "15100": "சட்ட உதவி" },
      vf: {
        nomatch: "சரியாகக் கேட்கவில்லை. மைக்கைத் தொட்டு மீண்டும் மெதுவாகப் பேசுங்கள்.",
        offline: "தமிழ்க் குரல் உள்ளீட்டுக்கு இணையம் அல்லது தொலைபேசியின் ஆஃப்லைன் தமிழ் பேச்சுத் தொகுப்பு தேவை. இணையத்தை இணைத்து மீண்டும் முயலவும், அல்லது ஒருமுறை பதிவிறக்கவும்: Settings > Google > Voice > Offline speech recognition > தமிழ்.",
        audio: "மைக்கைப் பயன்படுத்த முடியவில்லை. மைக்கைப் பயன்படுத்தும் மற்ற செயலிகளை மூடிவிட்டு மீண்டும் முயலவும்.",
        busy: "குரல் உள்ளீடு பிஸியாக உள்ளது. சிறிது நேரம் கழித்து முயலவும்.",
        unavailable: "இந்தத் தொலைபேசியில் குரல் உள்ளீடு இல்லை. Google செயலியை நிறுவவும்/புதுப்பிக்கவும், அல்லது படங்களையும் தேடலையும் பயன்படுத்தவும்.",
        permission: "குரலுக்கு SARATHY-க்கு மைக் அனுமதி தேவை (Settings > Apps > SARATHY > Permissions)." } },
    Hindi: { speak: "अपनी समस्या बोलें", listening: "सुन रहा है… अब बोलिए", processing: "समझ रहा है…", tapStop: "रोकने के लिए माइक फिर छुएँ",
      status: "माइक छुएँ और हिन्दी में बोलें", brand: "जब दिशा चाहिए, तब मार्गदर्शक", categories: "सहायता क्षेत्र चुनें",
      prev: "पिछला", next: "अगला", sits: "स्थितियाँ", of: "/", listen: "समाधान सुनें", stop: "आवाज़ रोकें",
      official: "आधिकारिक वेबसाइट", copy: "हेल्पलाइन कॉपी करें", emergency: "आपातकाल 112", women: "महिला सुरक्षा",
      heard: "SARATHY ने सुना:", touchMatch: "मिलती-जुलती समस्या छुएँ:", close: "बंद करें", cancel: "रद्द करें", call: "कॉल",
      dialQ: "इस नंबर के लिए डायलर खोलें:", copied: "कॉपी हो गया।",
      offlineNote: "बिना इंटरनेट के काम करता है। आधिकारिक वेबसाइटों के लिए इंटरनेट चाहिए।",
      noHelpline: "इस स्थिति के लिए कोई सीधा राष्ट्रीय हेल्पलाइन नंबर नहीं है।",
      webQ: "आधिकारिक वेबसाइट ब्राउज़र में खुलेगी। इंटरनेट चाहिए। तत्काल खतरे में 112 पर कॉल करें।",
      open: "खोलें", touchArea: "मदद देखने के लिए कोई स्थिति छुएँ।", hlTitle: "महत्वपूर्ण हेल्पलाइन (भारत)",
      hl: { "112": "आपातकाल", "181": "महिला", "1930": "साइबर धोखा", "1098": "बच्चे", "15100": "कानूनी मदद" },
      vf: {
        nomatch: "ठीक से सुनाई नहीं दिया। माइक छूकर फिर से धीरे बोलें।",
        offline: "हिन्दी आवाज़ के लिए इंटरनेट या फ़ोन का ऑफ़लाइन हिन्दी स्पीच पैक चाहिए। इंटरनेट चालू करके फिर कोशिश करें, या एक बार डाउनलोड करें: Settings > Google > Voice > Offline speech recognition > हिन्दी।",
        audio: "माइक का उपयोग नहीं हो सका। माइक इस्तेमाल करने वाले दूसरे ऐप बंद करके फिर कोशिश करें।",
        busy: "आवाज़ इनपुट व्यस्त है। थोड़ी देर बाद कोशिश करें।",
        unavailable: "इस फ़ोन पर आवाज़ इनपुट उपलब्ध नहीं है। Google ऐप इंस्टॉल/अपडेट करें, या चित्र और खोज का उपयोग करें।",
        permission: "आवाज़ के लिए SARATHY को माइक की अनुमति दें (Settings > Apps > SARATHY > Permissions)।" } }
  };
  var KNOWN = ["112", "181", "1930", "1098", "15100"];
  var ALIASES = {
    "Police / FIR": ["police","fir","complaint","stolen","theft","missing","accident","காவல்","போலீஸ்","புகார்","கம்ப்ளைன்ட்","திருட்டு","திருடு","காணவில்லை","காணாமல்","விபத்து","ஆக்சிடென்ட்","எஃப்ஐஆர்","पुलिस","थाना","शिकायत","एफआईआर","चोरी","लापता","गुम","दुर्घटना","एक्सीडेंट"],
    "Land / Patta": ["land","patta","survey","boundary","property","பட்டா","நிலம்","நில","சர்வே","எல்லை","சொத்து","जमीन","ज़मीन","पट्टा","भूमि","सीमा","सर्वे","प्रॉपर्टी","संपत्ति"],
    "Women Safety": ["women","woman","safety","harassment","stalking","violence","threat","blackmail","fraud","பெண்கள்","பெண்","பாதுகாப்பு","துன்புறுத்தல்","தொந்தரவு","மிரட்டல்","மிரட்ட","தாக்குதல்","அடித்","பின்தொடர்","குடும்ப வன்முறை","வன்முறை","மோசடி","பணம் போச்சு","ஆன்லைன்","महिला","औरत","सुरक्षा","छेड़छाड़","परेशान","धमकी","हिंसा","घरेलू","मारपीट","पीछा","ब्लैकमेल","पीटना","धोखा","धोखाधड़ी","फ्रॉड","ऑनलाइन"],
    "Student Help": ["student","school","child","education","scholarship","fee","குழந்தை","மாணவர்","மாணவி","பள்ளி","கல்லூரி","கல்வி","உதவித்தொகை","கட்டணம்","பீஸ்","बच्चा","बच्चे","छात्र","स्कूल","कॉलेज","शिक्षा","पढ़ाई","छात्रवृत्ति","स्कॉलरशिप","फीस"],
    "Government Schemes": ["government","scheme","ration","pension","benefit","disability","அரசு","திட்டம்","ரேஷன்","ஓய்வூதியம்","பென்ஷன்","மாற்றுத்திறனாளி","ஊனம்","सरकारी","योजना","राशन","पेंशन","बुज़ुर्ग","विकलांग","दिव्यांग"],
    "Salary / Work": ["salary","wage","employer","work","job","worker","சம்பளம்","வேலை","கூலி","முதலாளி","ஊதியம்","சாலரி","वेतन","तनख्वाह","सैलरी","काम","नौकरी","मजदूरी","मालिक"],
    "Legal Guidance": ["lawyer","legal","court","rights","law","notice","வழக்கறிஞர்","வக்கீல்","சட்டம்","நீதிமன்றம்","கோர்ட்","உரிமை","நோட்டீஸ்","वकील","कानून","कानूनी","अदालत","कोर्ट","अधिकार","नोटिस"]
  };

  // ---------- state ----------
  var lang = "Tamil";
  try { lang = localStorage.getItem("sarathy_lang") || "Tamil"; } catch (e) {}
  if (!D.tr[lang]) lang = "Tamil";
  var stack = [];          // navigation history of screens
  var current = { name: "home" };
  var speaking = false;
  var listening = false;

  function tr(k) { return (D.tr[lang] && D.tr[lang][k]) || D.tr.English[k] || k; }
  function ui(k) { return UI[lang][k] !== undefined ? UI[lang][k] : UI.English[k]; }
  function areaLabel(a) { return (AREA_LABEL[lang] && AREA_LABEL[lang][a]) || a; }
  function areaColor(name) { for (var i = 0; i < D.areas.length; i++) if (D.areas[i].name === name) return PALETTE[i % PALETTE.length]; return PALETTE[0]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function area(name) { for (var i = 0; i < D.areas.length; i++) if (D.areas[i].name === name) return D.areas[i]; return null; }
  function localizedIn(L0, areaName, item) {
    var L = D.localized[areaName + "||" + item.title + "||" + L0];
    var o = { img: item.img, title: item.title, action: item.action, steps: item.steps, keep: item.keep, where: item.where, contact: item.contact, avoid: item.avoid };
    if (L) { o.title = L.title || o.title; ["action", "steps", "keep", "where", "contact", "avoid"].forEach(function (k) { if (L[k]) o[k] = L[k]; }); }
    return o;
  }
  function localized(areaName, item) { return localizedIn(lang, areaName, item); }
  function toast(msg) { var t = document.getElementById("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2600); }

  function modal(bodyHtml, buttons) {
    var m = document.getElementById("modal");
    document.getElementById("modal-body").innerHTML = bodyHtml;
    var acts = document.getElementById("modal-actions"); acts.innerHTML = "";
    buttons.forEach(function (b) {
      var x = document.createElement("button"); x.className = "btn " + (b.cls || "");
      x.innerHTML = (b.icon ? icon(b.icon, "sm") : "") + esc(b.label);
      x.onclick = function () { closeModal(); if (b.run) b.run(); }; acts.appendChild(x);
    });
    m.hidden = false;
  }
  function closeModal() { document.getElementById("modal").hidden = true; }

  // ---------- navigation ----------
  function go(screen, push) {
    stopSpeaking(); stopListening();
    if (push !== false) stack.push(current);
    current = screen;
    render();
    window.scrollTo(0, 0);
  }
  function back() {
    if (!document.getElementById("modal").hidden) { closeModal(); return true; }
    if (!stack.length) return false;
    stopSpeaking(); stopListening();
    current = stack.pop(); render(); window.scrollTo(0, 0); return true;
  }
  window.sarathyBack = function () { return back() ? "1" : "0"; };   // called by Android back button

  function renderChrome() {
    document.documentElement.lang = { Tamil: "ta", English: "en", Hindi: "hi" }[lang];
    document.querySelectorAll(".lang").forEach(function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false");
    });
    document.getElementById("brandTag").textContent = ui("brand");
    document.getElementById("hlTitle").textContent = ui("hlTitle");
    var hl = ui("hl");
    document.getElementById("hlRow").innerHTML = KNOWN.map(function (n) {
      return '<button class="hl' + (n === "112" ? " red" : "") + '" data-dial="' + n + '">' + n + '<span>' + esc(hl[n]) + '</span></button>';
    }).join("");
  }

  function render() {
    renderChrome();
    if (current.name === "home") renderHome();
    else if (current.name === "area") renderArea(current.area, current.page || 0);
    else if (current.name === "solution") renderSolution(current.area, current.index);
  }

  // ---------- home ----------
  function renderHome() {
    var h = '<h1>' + esc(tr("home")) + '</h1><p class="sub">' + esc(tr("select")) + '</p>' +
      '<div class="voice" id="voiceCard"><button class="mic" id="speakBtn" aria-label="' + esc(ui("speak")) + '">' + icon("mic") + '</button>' +
      '<div class="voice-txt"><div class="voice-t" id="voiceTitle">' + esc(ui("speak")) + '</div>' +
      '<div class="voice-s" id="voiceStatus">' + esc(ui("status")) + '</div><div class="voice-live" id="voiceLive"></div></div></div>' +
      '<div class="searchbox">' + icon("search") + '<input class="search" id="search" type="search" placeholder="' + esc(tr("search")) + '"></div>' +
      '<div id="results"></div><div id="catWrap"><div class="section-t">' + esc(ui("categories")) + '</div><div class="cats">';
    D.areas.forEach(function (a, i) {
      h += '<button class="cat" style="--c:' + PALETTE[i % PALETTE.length] + '" data-area="' + esc(a.name) + '"><img loading="lazy" src="img/' + esc(D.categoryArt[a.name]) + '" alt="">' +
        '<span>' + esc(areaLabel(a.name)) + '</span></button>';
    });
    h += '</div></div><div class="quick">' +
      '<button class="btn red" id="q112">' + icon("alert", "sm") + esc(ui("emergency")) + '</button>' +
      '<button class="btn teal" id="qWomen">' + icon("shield", "sm") + esc(ui("women")) + '</button></div>' +
      '<p class="tiny">' + icon("info", "sm") + '<span>' + esc(ui("offlineNote")) + '</span></p>';
    view.innerHTML = h;
    view.querySelectorAll("[data-area]").forEach(function (b) { b.onclick = function () { go({ name: "area", area: b.dataset.area, page: 0 }); }; });
    document.getElementById("speakBtn").onclick = function () { if (listening) stopListening(true); else startVoice(); };
    document.getElementById("q112").onclick = function () { dial("112"); };
    document.getElementById("qWomen").onclick = function () { go({ name: "area", area: "Women Safety", page: 0 }); };
    document.getElementById("search").oninput = function (e) { runSearch(e.target.value); };
  }

  function runSearch(q) {
    var box = document.getElementById("results"), cats = document.getElementById("catWrap");
    q = (q || "").trim().toLowerCase();
    if (!q) { box.innerHTML = ""; cats.style.display = ""; return; }
    var hits = [];
    D.areas.forEach(function (a) {
      a.items.forEach(function (it, idx) {
        var L = localized(a.name, it);
        var hay = (it.title + " " + L.title + " " + a.name + " " + areaLabel(a.name)).toLowerCase();
        if (hay.indexOf(q) >= 0) hits.push({ area: a.name, idx: idx, it: it, L: L });
      });
    });
    cats.style.display = "none";
    if (!hits.length) { box.innerHTML = '<div class="empty">' + esc(tr("notfound")) + '</div>'; return; }
    box.innerHTML = '<div class="list" style="margin-top:10px">' + hits.map(situationRow).join("") + '</div>';
    bindSituationRows(box);
  }

  function situationRow(h) {
    return '<button class="row" data-sarea="' + esc(h.area) + '" data-idx="' + h.idx + '"><img loading="lazy" src="img/' + esc(h.it.img) + '" alt="">' +
      '<span class="t">' + esc(h.L.title) + '</span><span class="chev">' + icon("chev") + '</span></button>';
  }
  function bindSituationRows(root) {
    root.querySelectorAll("[data-sarea]").forEach(function (b) {
      b.onclick = function () { closeModal(); go({ name: "solution", area: b.dataset.sarea, index: +b.dataset.idx }); };
    });
  }

  // ---------- situations in one area ----------
  function renderArea(name, page) {
    var a = area(name); if (!a) { current = { name: "home" }; return render(); }
    var size = 8, total = a.items.length, pages = Math.max(1, Math.ceil(total / size));
    page = Math.max(0, Math.min(page, pages - 1));
    var first = page * size, vis = a.items.slice(first, first + size);
    var h = '<div class="bar"><button class="back" id="bk" aria-label="back">' + icon("back") + '</button>' +
      '<img class="bar-img" src="img/' + esc(D.categoryArt[name]) + '" alt="" style="box-shadow:0 0 0 2px ' + areaColor(name) + '"><h2>' + esc(areaLabel(name)) + '</h2></div>' +
      '<p class="sub">' + esc(ui("touchArea")) + '</p><div class="list">' +
      vis.map(function (it, i) { return situationRow({ area: name, idx: first + i, it: it, L: localized(name, it) }); }).join("") + '</div>';
    if (pages > 1) {
      h += '<div class="pager"><button class="btn ghost" id="pv"' + (page ? '' : ' disabled') + '>' + icon("back", "sm") + esc(ui("prev")) + '</button>' +
        '<span class="info">' + esc(ui("sits")) + ' ' + (first + 1) + '–' + Math.min(first + size, total) + ' ' + esc(ui("of")) + ' ' + total + '</span>' +
        '<button class="btn" id="nx"' + (page < pages - 1 ? '' : ' disabled') + '>' + esc(ui("next")) + icon("chev", "sm") + '</button></div>';
    }
    view.innerHTML = h;
    document.getElementById("bk").onclick = back;
    bindSituationRows(view);
    var pv = document.getElementById("pv"), nx = document.getElementById("nx");
    if (pv) pv.onclick = function () { current.page = page - 1; render(); window.scrollTo(0, 0); };
    if (nx) nx.onclick = function () { current.page = page + 1; render(); window.scrollTo(0, 0); };
  }

  // ---------- one solution ----------
  function chooseStepPhoto(areaName, text, used, hero) {
    var t = String(text).toLowerCase(), cands = [];
    Object.keys(D.stepKeywords).forEach(function (k) { if (t.indexOf(k) >= 0) cands = cands.concat(D.stepKeywords[k]); });
    cands = cands.concat(D.stepPools[areaName] || []);
    for (var i = 0; i < cands.length; i++) if (!used[cands[i]] && cands[i] !== hero) { used[cands[i]] = 1; return cands[i]; }
    return null;
  }
  function officialUrl(areaName, title) {
    var low = title.toLowerCase();
    if (/cyber|online|blackmail|financial fraud|stalking/.test(low)) return "https://cybercrime.gov.in/";
    if (/child|abuse/.test(low)) return "https://www.wcd.gov.in/child/child-helpline";
    if (/workplace|harassment at work/.test(low)) return "https://shebox.wcd.gov.in/";
    if (areaName === "Women Safety" || low.indexOf("domestic violence") >= 0) return "https://missionshakti.wcd.gov.in/";
    return "https://www.india.gov.in/";
  }

  function renderSolution(areaName, index) {
    var a = area(areaName), item = a && a.items[index];
    if (!item) { current = { name: "home" }; return render(); }
    var s = localized(areaName, item), used = {};
    // English step text decides the step photos so they match the original app in every language.
    var photoSteps = item.steps;
    var h = '<div class="bar"><button class="back" id="bk" aria-label="back">' + icon("back") + '</button><h2>' + esc(s.title) + '</h2></div>' +
      '<div class="hero"><img src="img/' + esc(s.img) + '" alt=""><div class="box"><div class="sec-h" style="color:#b35f00">' + icon("check", "sm") + esc(tr("what")) + '</div>' + esc(s.action) + '</div></div>' +
      '<div class="sec-h" style="color:var(--primary);margin-left:2px">' + icon("grid", "sm") + esc(tr("steps")) + '</div><div class="steps">';
    s.steps.forEach(function (st, i) {
      var p = chooseStepPhoto(areaName, photoSteps[i] || st, used, s.img);
      h += '<div class="step"><span class="num">' + (i + 1) + '</span><div class="tx">' + esc(st) + '</div>' + (p ? '<img loading="lazy" src="img/' + esc(p) + '" alt="">' : '') + '</div>';
    });
    h += '</div><div class="panels">' +
      '<div class="panel" style="--c:#b77912"><div class="sec-h">' + icon("file", "sm") + esc(tr("keep")) + '</div>' + esc(s.keep) + '</div>' +
      '<div class="panel" style="--c:#0f8a7a"><div class="sec-h">' + icon("pin", "sm") + esc(tr("where")) + '</div>' + esc(s.where) + '</div>' +
      '<div class="panel" style="--c:#c62f3f"><div class="sec-h">' + icon("alert", "sm") + esc(tr("avoid")) + '</div>' + esc(s.avoid) + '</div></div>' +
      '<div class="helpbox"><div class="sec-h">' + icon("phone", "sm") + esc(tr("helpline")) + '</div><div class="contact">' + esc(s.contact) + '</div><div class="callrow">';
    var found = KNOWN.filter(function (n) { return new RegExp("(^|\\D)" + n + "(\\D|$)").test(s.contact); }), hl = ui("hl");
    found.forEach(function (n) {
      h += '<button class="btn ' + (n === "112" ? "red" : "green") + '" data-dial="' + n + '">' + icon("phone", "sm") + n + ' · ' + esc(hl[n]) + '</button>';
    });
    if (!found.length) h += '<div class="note">' + esc(ui("noHelpline")) + '</div>';
    h += '</div></div><p class="note">' + esc(tr("note")) + '</p><div class="actions">' +
      '<button class="btn listen wide" id="listenBtn"></button>' +
      '<button class="btn red" id="em">' + icon("alert", "sm") + esc(ui("emergency")) + '</button>' +
      '<button class="btn purple" id="off">' + icon("globe", "sm") + esc(ui("official")) + '</button>' +
      '<button class="btn ghost wide" id="cp">' + icon("copy", "sm") + esc(ui("copy")) + '</button></div>';
    view.innerHTML = h;
    setListenButton();
    document.getElementById("bk").onclick = back;
    document.getElementById("em").onclick = function () { dial("112"); };
    document.getElementById("cp").onclick = function () { copyText(s.contact); };
    document.getElementById("off").onclick = function () {
      var url = officialUrl(areaName, item.title);
      modal('<p>' + esc(ui("webQ")) + '</p><p><b>' + esc(url) + '</b></p>', [{ label: ui("cancel"), cls: "ghost" }, { label: ui("open"), icon: "globe", run: function () { openUrl(url); } }]);
    };
    document.getElementById("listenBtn").onclick = function () {
      if (speaking) stopSpeaking(); else startSpeaking(speechText(s));
    };
  }

  function speechText(s) {
    var L = D.speechLabels[lang], contact = s.contact;
    if (lang === "Tamil") D.taNumbers.forEach(function (p) { contact = contact.split(p[0]).join(p[1]); });
    return [L[0] + ": " + s.title, L[1] + ": " + s.action,
      L[2] + ": " + s.steps.map(function (v, i) { return (i + 1) + ". " + v; }).join(" "),
      L[3] + ": " + s.keep, L[4] + ": " + s.where, L[5] + ": " + contact, L[6] + ": " + s.avoid].join("\n");
  }

  // ---------- device features: speech out ----------
  function setListenButton() {
    var b = document.getElementById("listenBtn"); if (!b) return;
    b.classList.toggle("on", speaking);
    b.innerHTML = speaking ? icon("stopsq") + esc(ui("stop")) : icon("speaker") + esc(ui("listen"));
  }
  window.sarathyOnSpeechState = function (playing, message) {
    speaking = !!playing; setListenButton();
    if (message) modal('<p>' + esc(message) + '</p>', [{ label: ui("close") }]);
  };
  function startSpeaking(text) {
    speaking = true; setListenButton();
    if (N) { N.speak(text, LANG_CODE[lang]); return; }
    if (!("speechSynthesis" in window)) { window.sarathyOnSpeechState(false, "Text-to-speech is not available here."); return; }
    var loop = function () {                                  // repeat until STOP, like the desktop app
      if (!speaking) return;
      var u = new SpeechSynthesisUtterance(text); u.lang = LANG_CODE[lang]; u.rate = 0.9;
      u.onend = function () { setTimeout(loop, 400); };
      u.onerror = function () { speaking = false; setListenButton(); };
      speechSynthesis.speak(u);
    };
    speechSynthesis.cancel(); loop();
  }
  function stopSpeaking() {
    if (!speaking) return;
    speaking = false; setListenButton();
    if (N) N.stopSpeaking(); else if ("speechSynthesis" in window) speechSynthesis.cancel();
  }

  // ---------- device features: voice in ----------
  var webRec = null;
  function voiceUi(state, live) {
    var card = document.getElementById("voiceCard"), st = document.getElementById("voiceStatus"),
      t = document.getElementById("voiceTitle"), lv = document.getElementById("voiceLive");
    listening = state === "listening" || state === "processing";
    if (!card) return;
    card.classList.toggle("on", listening);
    document.getElementById("speakBtn").innerHTML = listening ? icon("stopsq") : icon("mic");
    if (t) t.textContent = state === "listening" ? ui("listening") : state === "processing" ? ui("processing") : ui("speak");
    if (st) st.textContent = listening ? ui("tapStop") : ui("status");
    if (lv) lv.textContent = live || "";
  }
  function startVoice() {
    stopSpeaking();
    voiceUi("listening");
    if (N) { N.listen(LANG_CODE[lang]); return; }
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { window.sarathyOnVoiceFail("unavailable"); return; }
    webRec = new R(); webRec.lang = LANG_CODE[lang]; webRec.interimResults = true; webRec.maxAlternatives = 3;
    webRec.onresult = function (e) {
      var r = e.results[e.results.length - 1];
      if (!r.isFinal) { window.sarathyOnVoicePartial(r[0].transcript); return; }
      var alts = []; for (var i = 0; i < r.length; i++) alts.push(r[i].transcript);
      window.sarathyOnVoiceResult(r[0].transcript, alts);
    };
    webRec.onerror = function (e) {
      var map = { "no-speech": "nomatch", "network": "offline", "audio-capture": "audio", "not-allowed": "permission", "aborted": "cancel" };
      window.sarathyOnVoiceFail(map[e.error] || "nomatch");
    };
    webRec.onend = function () { if (listening) voiceUi("idle"); };
    try { webRec.start(); } catch (err) { window.sarathyOnVoiceFail("unavailable"); }
  }
  function stopListening(user) {
    if (!listening) return;
    voiceUi("idle");
    if (N && N.stopListening) N.stopListening();
    else if (webRec) { try { webRec.abort(); } catch (e) {} }
  }
  window.sarathyOnVoiceState = function (state) {
    if (state === "listening" || state === "hearing" || state === "starting") voiceUi("listening", (document.getElementById("voiceLive") || {}).textContent);
    else if (state === "processing") voiceUi("processing", (document.getElementById("voiceLive") || {}).textContent);
    else if (state === "dialog") voiceUi("idle");
  };
  window.sarathyOnVoicePartial = function (text) {
    var lv = document.getElementById("voiceLive"); if (lv) lv.textContent = "“" + text + "”";
  };
  window.sarathyOnVoiceFail = function (code) {
    voiceUi("idle");
    if (!code || code === "cancel") return;
    var msg = ui("vf")[code] || ui("vf").nomatch;
    modal('<p>' + esc(msg) + '</p>', [{ label: ui("close") }]);
  };
  // kept for the native side's other messages (dialler, links)
  window.sarathyOnVoiceError = function (msg) { voiceUi("idle"); if (msg) modal('<p>' + esc(msg) + '</p>', [{ label: ui("close") }]); };

  // Strip the final vowel sign / virama so "புகார்" also matches "புகாரை", "शिकायत" matches "शिकायतें".
  var MARK = /[ஂா-்ௗऀ-ःऺ-ॏॢॣ]+$/;
  function stem(w) { var s = w.replace(MARK, ""); return s.length >= 3 ? s : w; }
  function has(spoken, w) { return w.length >= 2 && (spoken.indexOf(w) >= 0 || spoken.indexOf(stem(w)) >= 0); }

  window.sarathyOnVoiceResult = function (transcript, alternatives) {
    voiceUi("idle");
    var all = [transcript].concat(alternatives || []);
    var spoken = all.join(" | ").toLowerCase(), matches = [];
    D.areas.forEach(function (a) {
      var aScore = (ALIASES[a.name] || []).reduce(function (n, t) { return n + (has(spoken, t) ? 3 : 0); }, 0);
      a.items.forEach(function (it, idx) {
        var tScore = 0;
        (it.title.toLowerCase().match(/[a-z]{4,}/g) || []).forEach(function (w) { if (spoken.indexOf(w) >= 0) tScore += 2; });
        // also match the translated title words (Tamil/Hindi speakers), in every language
        ["Tamil", "Hindi"].forEach(function (L0) {
          localizedIn(L0, a.name, it).title.toLowerCase().split(/[\s,.\/]+/).forEach(function (w) { if (w.length >= 3 && has(spoken, w)) tScore += 2; });
        });
        if (aScore + tScore) matches.push({ s: aScore + tScore, area: a.name, idx: idx, it: it });
      });
    });
    matches.sort(function (x, y) { return y.s - x.s; });
    matches = matches.slice(0, 6);
    var h = '<h2>' + esc(ui("heard")) + '</h2><div class="heard">' + esc(transcript) + '</div><p class="sub">' + esc(ui("touchMatch")) + '</p>';
    if (matches.length) h += '<div class="list">' + matches.map(function (m) { return situationRow({ area: m.area, idx: m.idx, it: m.it, L: localized(m.area, m.it) }); }).join("") + '</div>';
    else h += '<div class="cats">' + D.areas.map(function (a, i) {
      return '<button class="cat" style="--c:' + PALETTE[i % PALETTE.length] + '" data-area="' + esc(a.name) + '"><img src="img/' + esc(D.categoryArt[a.name]) + '" alt=""><span>' + esc(areaLabel(a.name)) + '</span></button>';
    }).join("") + '</div>';
    modal(h, [{ label: ui("close"), cls: "ghost" }, { label: ui("speak"), icon: "mic", run: function () { startVoice(); } }]);
    var body = document.getElementById("modal-body");
    bindSituationRows(body);
    body.querySelectorAll("[data-area]").forEach(function (b) { b.onclick = function () { closeModal(); go({ name: "area", area: b.dataset.area, page: 0 }); }; });
  };

  // ---------- device features: phone, links, clipboard ----------
  function dial(number) {
    number = String(number).replace(/\D/g, ""); if (!number) return;
    modal('<p>' + esc(ui("dialQ")) + ' <b style="font-size:22px">' + number + '</b>?</p>',
      [{ label: ui("cancel"), cls: "ghost" }, { label: ui("call") + " " + number, icon: "phone", cls: number === "112" ? "red" : "green",
        run: function () { if (N) N.dial(number); else location.href = "tel:" + number; } }]);
  }
  function openUrl(url) { if (N) N.openUrl(url); else window.open(url, "_blank"); }
  function copyText(text) {
    if (N) { N.copy(text); toast(ui("copied")); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast(ui("copied")); });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-dial]");
    if (t) dial(t.getAttribute("data-dial"));
    var l = e.target.closest && e.target.closest("[data-lang]");
    if (l && l.getAttribute("data-lang") !== lang) {
      stopSpeaking(); stopListening(); lang = l.getAttribute("data-lang");
      try { localStorage.setItem("sarathy_lang", lang); } catch (err) {}
      render();
    }
  });
  document.getElementById("modal").addEventListener("click", function (e) { if (e.target.id === "modal") closeModal(); });

  render();
})();
