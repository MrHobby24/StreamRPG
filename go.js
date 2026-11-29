// StreamRPG – trvalé odkazy streamerů (GitHub Pages). Adresa bota se při každém spuštění mění,
// proto tahle stránka zjistí aktuální adresu ze seznamu autorů a hned na ni přesměruje.
//   …/StreamRPG/?<kód>      → stránka pro diváky (RPG)
//   …/StreamRPG/tip/?<kód>  → donate (PayPal / karta)
//   …/StreamRPG/m/?<kód>#<klíč moda> → panel moderátora
(function () {
  var API = "https://script.google.com/macros/s/AKfycbw9GM6w9rN4bDK5E5AAUg0Ia9utKoGMXvqA-cS58QheVPuPR5PiLTNXEOg2zwy54SsG/exec";
  var cs = /^cs|^sk/i.test(navigator.language || "");
  var box = document.getElementById("msg");
  var say = function (icon, cz, en) {
    box.innerHTML = '<div class="i">' + icon + "</div><p>" + (cs ? cz : en) + "</p>";
  };
  var code = decodeURIComponent(location.search.slice(1)).split(/[&=]/)[0].toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{3,40}$/.test(code)) return say("🤔", "Tenhle odkaz je neúplný.", "This link is incomplete.");
  fetch(API + "?go=" + encodeURIComponent(code))
    .then(function (r) {
      return r.json();
    })
    .then(function (d) {
      // 🛡️ odkaz moderátora: klíč je za # → předá se botovi jako ?k=
      var key = window.STREAMRPG_KEY ? location.hash.slice(1) : "";
      if (window.STREAMRPG_KEY && !/^[a-f0-9]{64}$/.test(key)) return say("🤔", "Tenhle odkaz je neúplný.", "This link is incomplete.");
      // 🔁 divák už se někdy přihlásil → přinést klíč přihlášení (kód = kanál-xxxx)
      var saved = null;
      try {
        saved = !window.STREAMRPG_KEY && localStorage.getItem("mrpg_t_" + code.replace(/-[a-z0-9]{4}$/, ""));
      } catch (e) {}
      if (d && d.url && d.online) return location.replace(d.url + (window.STREAMRPG_PATH || "/") + (key ? "?k=" + key : "") + (saved && /^[A-Za-z0-9_-]{40,}$/.test(saved) ? "#resume=" + saved : ""));
      say("😴", "Streamer je teď offline – zkus to během streamu.", "The streamer is offline right now – try again during the stream.");
    })
    .catch(function () {
      say("⚠️", "Nepodařilo se zjistit adresu, zkus to prosím za chvíli.", "Couldn't look up the address, please try again in a moment.");
    });
})();
