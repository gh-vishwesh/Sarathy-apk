/* SARATHY for Android - offline, picture-led civic and legal help.
   Port of SARATHY.py (Tkinter) to a phone UI. All content ships inside the app;
   the only things that need internet are the official websites it can open. */
(function () {
  "use strict";
  var D = window.SARATHY_DATA;
  var N = window.SarathyNative || null;            // Android bridge (absent in a browser preview)
  var view = document.getElementById("view");
  var langSel = document.getElementById("lang");
  var LANG_CODE = { English: "en-IN", Tamil: "ta-IN", Hindi: "hi-IN" };
  var PALETTE = ["#c2185b", "#1456a0", "#00866a", "#a65312", "#673ab7", "#087f8c", "#2459a8"];
  var AREA_LABEL = {
    Tamil: { "Police / FIR": "காவல் / FIR", "Land / Patta": "நிலம் / பட்டா", "Women Safety": "பெண்கள் பாதுகாப்பு",
      "Student Help": "மாணவர் உதவி", "Government Schemes": "அரசு திட்டங்கள்", "Salary / Work": "சம்பளம் / வேலை", "Legal Guidance": "சட்ட வழிகாட்டல்" },
    Hindi: { "Police / FIR": "पुलिस / FIR", "Land / Patta": "ज़मीन / पट्टा", "Women Safety": "महिला सुरक्षा",
      "Student Help": "छात्र सहायता", "Government Schemes": "सरकारी योजनाएँ", "Salary / Work": "वेतन / काम", "Legal Guidance": "कानूनी मार्गदर्शन" }
  };
  var UI = {
    English: { speak: "🎙 SPEAK YOUR PROBLEM", listening: "🎙 LISTENING…", status: "Speak in English, தமிழ் or हिन्दी",
      tapPic: "TAP PICTURE", showHelp: "SHOW HELP →", backPics: "← BACK", back: "← BACK", prev: "◀ PREVIOUS", next: "NEXT ▶",
      sits: "Situations", of: "of", listen: "🔊 LISTEN TO SOLUTION", stop: "■ STOP AUDIO", official: "🌐 OFFICIAL WEBSITE",
      copy: "📋 COPY HELPLINE", emergency: "🚨 EMERGENCY 112", women: "🛡 WOMEN SAFETY", pictures: "🖼 ALL PICTURES",
      heard: "SARATHY heard:", touchMatch: "Touch the matching problem:", close: "CLOSE", cancel: "CANCEL", call: "CALL",
      dialQ: "Open the phone dialler for", copied: "Copied. You can paste this information.",
      offlineNote: "Works without internet. Official websites need internet.",
      noHelpline: "No direct national helpline number listed for this situation.",
      webQ: "The official website will open in your browser. Internet access is required. For immediate danger, call 112.",
      open: "OPEN", touchArea: "Touch the picture or the situation name to see the help." },
    Tamil: { speak: "🎙 பேசுங்கள் / SPEAK", listening: "🎙 கேட்கிறது…", status: "தமிழ் • English • हिन्दी",
      tapPic: "படத்தைத் தொடவும்", showHelp: "உதவியைக் காண்க →", backPics: "← பின்செல்", back: "← பின்செல்", prev: "◀ முந்தைய", next: "அடுத்து ▶",
      sits: "சூழ்நிலைகள்", of: "/", listen: "🔊 தீர்வைக் கேளுங்கள்", stop: "■ ஒலியை நிறுத்து", official: "🌐 அதிகாரப்பூர்வ இணையதளம்",
      copy: "📋 உதவி எண்ணை நகலெடு", emergency: "🚨 அவசரம் 112", women: "🛡 பெண்கள் பாதுகாப்பு", pictures: "🖼 அனைத்து படங்கள்",
      heard: "SARATHY கேட்டது:", touchMatch: "பொருத்தமான பிரச்சினையைத் தொடவும்:", close: "மூடு", cancel: "ரத்து", call: "அழை",
      dialQ: "இந்த எண்ணுக்கு டயலரைத் திறக்கவா:", copied: "நகலெடுக்கப்பட்டது.",
      offlineNote: "இணையம் இல்லாமலேயே செயல்படும். அதிகாரப்பூர்வ இணையதளங்களுக்கு மட்டும் இணையம் தேவை.",
      noHelpline: "இந்தச் சூழ்நிலைக்கு நேரடி தேசிய உதவி எண் இல்லை.",
      webQ: "அதிகாரப்பூர்வ இணையதளம் உலாவியில் திறக்கும். இணையம் தேவை. உடனடி ஆபத்தில் 112-ஐ அழைக்கவும்.",
      open: "திற", touchArea: "உதவியைக் காண படத்தை அல்லது பெயரைத் தொடவும்." },
    Hindi: { speak: "🎙 बोलें / SPEAK", listening: "🎙 सुन रहा है…", status: "हिन्दी • English • தமிழ்",
      tapPic: "चित्र छुएँ", showHelp: "मदद देखें →", backPics: "← वापस", back: "← वापस", prev: "◀ पिछला", next: "अगला ▶",
      sits: "स्थितियाँ", of: "/", listen: "🔊 समाधान सुनें", stop: "■ आवाज़ रोकें", official: "🌐 आधिकारिक वेबसाइट",
      copy: "📋 हेल्पलाइन कॉपी करें", emergency: "🚨 आपातकाल 112", women: "🛡 महिला सुरक्षा", pictures: "🖼 सभी चित्र",
      heard: "SARATHY ने सुना:", touchMatch: "मिलती-जुलती समस्या छुएँ:", close: "बंद करें", cancel: "रद्द करें", call: "कॉल",
      dialQ: "इस नंबर के लिए डायलर खोलें:", copied: "कॉपी हो गया।",
      offlineNote: "बिना इंटरनेट के काम करता है। आधिकारिक वेबसाइटों के लिए इंटरनेट चाहिए।",
      noHelpline: "इस स्थिति के लिए कोई सीधा राष्ट्रीय हेल्पलाइन नंबर नहीं है।",
      webQ: "आधिकारिक वेबसाइट ब्राउज़र में खुलेगी। इंटरनेट चाहिए। तत्काल खतरे में 112 पर कॉल करें।",
      open: "खोलें", touchArea: "मदद देखने के लिए चित्र या नाम छुएँ।" }
  };
  var KNOWN = [["112", "EMERGENCY"], ["181", "WOMEN"], ["1930", "CYBER FRAUD"], ["1098", "CHILD"], ["15100", "FREE LEGAL AID"]];
  var ALIASES = {
    "Police / FIR": ["police","fir","complaint","stolen","theft","missing","accident","காவல்","போலீஸ்","புகார்","திருட்டு","காணவில்லை","விபத்து","पुलिस","शिकायत","चोरी","लापता","दुर्घटना"],
    "Land / Patta": ["land","patta","survey","boundary","property","பட்டா","நிலம்","சர்வே","எல்லை","जमीन","ज़मीन","पट्टा","भूमि","सीमा","सर्वे"],
    "Women Safety": ["women","woman","safety","harassment","stalking","violence","threat","blackmail","பெண்கள்","பெண்","பாதுகாப்பு","துன்புறுத்தல்","மிரட்டல்","மிரட்ட","தாக்குதல்","குடும்ப வன்முறை","महिला","सुरक्षा","छेड़छाड़","धमकी","हिंसा","ब्लैकमेल","पीटना"],
    "Student Help": ["student","school","child","education","குழந்தை","மாணவர்","பள்ளி","கல்வி","बच्चा","छात्र","स्कूल","शिक्षा"],
    "Government Schemes": ["government","scheme","ration","pension","benefit","அரசு","திட்டம்","ரேஷன்","ஓய்வூதியம்","உதவித்தொகை","सरकारी","योजना","राशन","पेंशन"],
    "Salary / Work": ["salary","wage","employer","work","job","worker","சம்பளம்","வேலை","கூலி","முதலாளி","ஊதியம்","वेतन","तनख्वाह","काम","नौकरी","मजदूरी"],
    "Legal Guidance": ["lawyer","legal","court","rights","law","வழக்கறிஞர்","சட்டம்","நீதிமன்றம்","உரிமை","वकील","कानून","अदालत","अधिकार"]
  };

  // ---------- state ----------
  var lang = "Tamil";
  try { lang = localStorage.getItem("sarathy_lang") || "Tamil"; } catch (e) {}
  if (!D.tr[lang]) lang = "Tamil";
  langSel.value = lang;
  var stack = [];          // navigation history of screens
  var current = { name: "home" };
  var speaking = false;

  function tr(k) { return (D.tr[lang] && D.tr[lang][k]) || D.tr.English[k] || k; }
  function ui(k) { return UI[lang][k] || UI.English[k]; }
  function areaLabel(a) { return (AREA_LABEL[lang] && AREA_LABEL[lang][a]) || a; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function area(name) { for (var i = 0; i < D.areas.length; i++) if (D.areas[i].name === name) return D.areas[i]; return null; }
  function localized(areaName, item) {
    var L = D.localized[areaName + "||" + item.title + "||" + lang];
    var o = { img: item.img, title: item.title, action: item.action, steps: item.steps, keep: item.keep, where: item.where, contact: item.contact, avoid: item.avoid };
    if (L) { o.title = L.title || o.title; ["action", "steps", "keep", "where", "contact", "avoid"].forEach(function (k) { if (L[k]) o[k] = L[k]; }); }
    return o;
  }
  function el(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content; }
  function toast(msg) { var t = document.getElementById("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2600); }

  function modal(bodyHtml, buttons) {
    var m = document.getElementById("modal");
    document.getElementById("modal-body").innerHTML = bodyHtml;
    var acts = document.getElementById("modal-actions"); acts.innerHTML = "";
    buttons.forEach(function (b) {
      var x = document.createElement("button"); x.className = "btn"; x.style.background = b.color || "var(--teal)";
      x.textContent = b.label; x.onclick = function () { closeModal(); if (b.run) b.run(); }; acts.appendChild(x);
    });
    m.hidden = false;
  }
  function closeModal() { document.getElementById("modal").hidden = true; }

  // ---------- navigation ----------
  function go(screen, push) {
    stopSpeaking();
    if (push !== false) stack.push(current);
    current = screen;
    render();
    window.scrollTo(0, 0);
  }
  function back() {
    if (!document.getElementById("modal").hidden) { closeModal(); return true; }
    if (!stack.length) return false;
    stopSpeaking();
    current = stack.pop(); render(); window.scrollTo(0, 0); return true;
  }
  window.sarathyBack = function () { return back() ? "1" : "0"; };   // called by Android back button

  function render() {
    document.documentElement.lang = { Tamil: "ta", English: "en", Hindi: "hi" }[lang];
    if (current.name === "home") renderHome();
    else if (current.name === "area") renderArea(current.area, current.page || 0);
    else if (current.name === "solution") renderSolution(current.area, current.index);
  }

  // ---------- home ----------
  function renderHome() {
    var h = '<h1>' + esc(tr("home")) + '</h1><p class="sub">' + esc(tr("select")) + '</p>' +
      '<div class="speak"><button class="btn btn-speak" id="speakBtn">' + esc(ui("speak")) + '</button>' +
      '<div class="voice-status" id="voiceStatus">' + esc(ui("status")) + '</div></div>' +
      '<input class="search" id="search" type="search" placeholder="' + esc(tr("search")) + '">' +
      '<div id="results"></div><div class="grid" id="catGrid">';
    D.areas.forEach(function (a, i) {
      h += '<button class="card" data-area="' + esc(a.name) + '"><img loading="lazy" src="img/' + esc(D.categoryArt[a.name]) + '" alt="">' +
        '<div class="label" style="background:' + PALETTE[i % PALETTE.length] + '">' + esc(areaLabel(a.name)) + '</div>' +
        '<div class="tap">' + esc(ui("tapPic")) + '</div></button>';
    });
    h += '</div><div class="quick">' +
      '<button class="btn" style="background:#c62828" id="q112">' + esc(ui("emergency")) + '</button>' +
      '<button class="btn" style="background:#00866a" id="qWomen">' + esc(ui("women")) + '</button></div>' +
      '<p class="tiny">' + esc(ui("offlineNote")) + '</p>';
    view.innerHTML = h;
    view.querySelectorAll("[data-area]").forEach(function (b) { b.onclick = function () { go({ name: "area", area: b.dataset.area, page: 0 }); }; });
    document.getElementById("speakBtn").onclick = startVoice;
    document.getElementById("q112").onclick = function () { dial("112"); };
    document.getElementById("qWomen").onclick = function () { go({ name: "area", area: "Women Safety", page: 0 }); };
    document.getElementById("search").oninput = function (e) { runSearch(e.target.value); };
  }

  function runSearch(q) {
    var box = document.getElementById("results"), grid = document.getElementById("catGrid");
    q = (q || "").trim().toLowerCase();
    if (!q) { box.innerHTML = ""; grid.style.display = ""; return; }
    var hits = [];
    D.areas.forEach(function (a) {
      a.items.forEach(function (it, idx) {
        var L = localized(a.name, it);
        var hay = (it.title + " " + L.title + " " + a.name + " " + areaLabel(a.name)).toLowerCase();
        if (hay.indexOf(q) >= 0) hits.push({ area: a.name, idx: idx, it: it, L: L });
      });
    });
    grid.style.display = "none";
    if (!hits.length) { box.innerHTML = '<div class="empty">' + esc(tr("notfound")) + '</div>'; return; }
    box.innerHTML = '<div class="grid">' + hits.map(situationCard).join("") + '</div><div style="height:12px"></div>';
    bindSituationCards(box);
  }

  function situationCard(h) {
    return '<button class="card" data-sarea="' + esc(h.area) + '" data-idx="' + h.idx + '"><img loading="lazy" src="img/' + esc(h.it.img) + '" alt="">' +
      '<div class="title">' + esc(h.L.title) + '</div><div class="go">' + esc(ui("showHelp")) + '</div></button>';
  }
  function bindSituationCards(root) {
    root.querySelectorAll("[data-sarea]").forEach(function (b) {
      b.onclick = function () { go({ name: "solution", area: b.dataset.sarea, index: +b.dataset.idx }); };
    });
  }

  // ---------- situations in one area ----------
  function renderArea(name, page) {
    var a = area(name); if (!a) { current = { name: "home" }; return render(); }
    var size = 6, total = a.items.length, pages = Math.max(1, Math.ceil(total / size));
    page = Math.max(0, Math.min(page, pages - 1));
    var first = page * size, vis = a.items.slice(first, first + size);
    var h = '<div class="bar"><button class="back" id="bk">' + esc(ui("backPics")) + '</button><h2>' + esc(areaLabel(name)) + '</h2></div>' +
      '<p class="sub">' + esc(ui("touchArea")) + '</p><div class="grid">' +
      vis.map(function (it, i) { return situationCard({ area: name, idx: first + i, it: it, L: localized(name, it) }); }).join("") + '</div>';
    if (pages > 1) {
      h += '<div class="pager"><button class="btn" style="background:#5d7894" id="pv"' + (page ? '' : ' disabled') + '>' + esc(ui("prev")) + '</button>' +
        '<span class="info">' + esc(ui("sits")) + ' ' + (first + 1) + '–' + Math.min(first + size, total) + ' ' + esc(ui("of")) + ' ' + total + '</span>' +
        '<button class="btn" style="background:var(--teal)" id="nx"' + (page < pages - 1 ? '' : ' disabled') + '>' + esc(ui("next")) + '</button></div>';
    }
    view.innerHTML = h;
    document.getElementById("bk").onclick = back;
    bindSituationCards(view);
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
    var h = '<div class="bar"><button class="back" id="bk">' + esc(ui("back")) + '</button><h2>' + esc(s.title) + '</h2></div>' +
      '<div class="hero"><img src="img/' + esc(s.img) + '" alt=""><div class="box"><div class="sec-h" style="color:#087f8c">' + esc(tr("what")) + '</div>' + esc(s.action) + '</div></div>' +
      '<div class="sec-h" style="color:#087f8c">' + esc(tr("steps")) + '</div><div class="steps">';
    s.steps.forEach(function (st, i) {
      var p = chooseStepPhoto(areaName, photoSteps[i] || st, used, s.img);
      h += '<div class="step"><span class="num">' + (i + 1) + '</span>' + (p ? '<img loading="lazy" src="img/' + esc(p) + '" alt="">' : '') + '<div>' + esc(st) + '</div></div>';
    });
    h += '</div><div class="panels">' +
      '<div class="panel"><div class="sec-h" style="color:#b77912">' + esc(tr("keep")) + '</div>' + esc(s.keep) + '</div>' +
      '<div class="panel"><div class="sec-h" style="color:#087f8c">' + esc(tr("where")) + '</div>' + esc(s.where) + '</div>' +
      '<div class="panel"><div class="sec-h" style="color:#c14b4b">' + esc(tr("avoid")) + '</div>' + esc(s.avoid) + '</div></div>' +
      '<div class="helpbox"><div class="sec-h">' + esc(tr("helpline")) + '</div><div><b>' + esc(s.contact) + '</b></div><div class="callrow">';
    var found = KNOWN.filter(function (k) { return new RegExp("(^|\\D)" + k[0] + "(\\D|$)").test(s.contact); });
    found.forEach(function (k) {
      h += '<button class="btn" style="background:' + (k[0] === "112" ? "#c62828" : "#16834a") + '" data-dial="' + k[0] + '">📞 ' + esc(ui("call")) + ' ' + k[0] + ' - ' + k[1] + '</button>';
    });
    if (!found.length) h += '<div class="note">' + esc(ui("noHelpline")) + '</div>';
    h += '</div></div><p class="note">' + esc(tr("note")) + '</p><div class="actions">' +
      '<button class="btn" style="background:#147b69;grid-column:1/-1" id="listenBtn">' + esc(speaking ? ui("stop") : ui("listen")) + '</button>' +
      '<button class="btn" style="background:#b92e3d" id="em">' + esc(ui("emergency")) + '</button>' +
      '<button class="btn" style="background:#6a5795" id="off">' + esc(ui("official")) + '</button>' +
      '<button class="btn" style="background:var(--teal);grid-column:1/-1" id="cp">' + esc(ui("copy")) + '</button></div>';
    view.innerHTML = h;
    document.getElementById("bk").onclick = back;
    document.getElementById("em").onclick = function () { dial("112"); };
    document.getElementById("cp").onclick = function () { copyText(s.contact); };
    document.getElementById("off").onclick = function () {
      var url = officialUrl(areaName, item.title);
      modal('<p>' + esc(ui("webQ")) + '</p><p><b>' + esc(url) + '</b></p>', [{ label: ui("cancel"), color: "#5d7894" }, { label: ui("open"), run: function () { openUrl(url); } }]);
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
    var b = document.getElementById("listenBtn"); if (b) b.textContent = speaking ? ui("stop") : ui("listen");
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
  function voiceUi(on) {
    var b = document.getElementById("speakBtn"), st = document.getElementById("voiceStatus");
    if (!b) return;
    b.disabled = on; b.textContent = on ? ui("listening") : ui("speak");
    if (st) st.textContent = on ? "Speak now • பேசுங்கள் • बोलिए" : ui("status");
  }
  function startVoice() {
    voiceUi(true);
    if (N) { N.listen(LANG_CODE[lang]); return; }
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { window.sarathyOnVoiceError("Voice input is not available here. Please use the pictures."); return; }
    var r = new R(); r.lang = LANG_CODE[lang]; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = function (e) { window.sarathyOnVoiceResult(e.results[0][0].transcript); };
    r.onerror = function (e) { window.sarathyOnVoiceError("Voice input stopped: " + e.error); };
    r.onend = function () { voiceUi(false); };
    r.start();
  }
  window.sarathyOnVoiceError = function (msg) { voiceUi(false); if (msg) modal('<p>' + esc(msg) + '</p>', [{ label: ui("close") }]); };
  window.sarathyOnVoiceResult = function (transcript) {
    voiceUi(false);
    var spoken = String(transcript || "").toLowerCase(), matches = [];
    D.areas.forEach(function (a) {
      var aScore = (ALIASES[a.name] || []).reduce(function (n, t) { return n + (spoken.indexOf(t) >= 0 ? 3 : 0); }, 0);
      a.items.forEach(function (it, idx) {
        var words = it.title.toLowerCase().match(/[a-z]{3,}/g) || [];
        var tScore = words.reduce(function (n, w) { return n + (spoken.indexOf(w) >= 0 ? 2 : 0); }, 0);
        // also match the translated title words (Tamil/Hindi speakers)
        var L = localized(a.name, it).title.toLowerCase();
        L.split(/\s+/).forEach(function (w) { if (w.length >= 3 && spoken.indexOf(w) >= 0) tScore += 1; });
        if (aScore + tScore) matches.push({ s: aScore + tScore, area: a.name, idx: idx, it: it });
      });
    });
    matches.sort(function (x, y) { return y.s - x.s; });
    matches = matches.slice(0, 6);
    var h = '<h2>' + esc(ui("heard")) + '</h2><div class="heard">' + esc(transcript) + '</div><p class="sub">' + esc(ui("touchMatch")) + '</p><div class="grid">';
    if (matches.length) h += matches.map(function (m) { return situationCard({ area: m.area, idx: m.idx, it: m.it, L: localized(m.area, m.it) }); }).join("");
    else h += D.areas.map(function (a) {
      return '<button class="card" data-area="' + esc(a.name) + '"><img src="img/' + esc(D.categoryArt[a.name]) + '" alt=""><div class="title">' + esc(areaLabel(a.name)) + '</div></button>';
    }).join("");
    h += '</div>';
    modal(h, [{ label: ui("close") }]);
    var body = document.getElementById("modal-body");
    body.querySelectorAll("[data-sarea]").forEach(function (b) { b.onclick = function () { closeModal(); go({ name: "solution", area: b.dataset.sarea, index: +b.dataset.idx }); }; });
    body.querySelectorAll("[data-area]").forEach(function (b) { b.onclick = function () { closeModal(); go({ name: "area", area: b.dataset.area, page: 0 }); }; });
  };

  // ---------- device features: phone, links, clipboard ----------
  function dial(number) {
    number = String(number).replace(/\D/g, ""); if (!number) return;
    modal('<p>' + esc(ui("dialQ")) + ' <b style="font-size:22px">' + number + '</b>?</p>',
      [{ label: ui("cancel"), color: "#5d7894" }, { label: "📞 " + ui("call") + " " + number, color: number === "112" ? "#c62828" : "#16834a",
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
  });
  document.getElementById("modal").addEventListener("click", function (e) { if (e.target.id === "modal") closeModal(); });
  langSel.onchange = function () {
    stopSpeaking(); lang = langSel.value;
    try { localStorage.setItem("sarathy_lang", lang); } catch (e) {}
    render();
  };

  render();
})();
