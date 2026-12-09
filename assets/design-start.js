/* design-start.js – setzt das Design, bevor die Seite gezeichnet wird (im <head> laden).
   Gewählt ist, was im Browser gespeichert ist («turtle.design.v1», auch «klassisch»). Ohne Wahl
   gilt vom 1. Dezember bis 6. Januar «winter», sonst «klassisch» (Datum des Geräts).
   Der Umschalter steht in design.js (gleiche Regel dort). Wie in Kara (assets/design-start.js). */
(function () {
  "use strict";
  var id = null;
  try { id = localStorage.getItem("turtle.design.v1"); } catch (e) { /* gesperrt */ }
  if (id !== "klassisch" && id !== "bluete" && id !== "winter") {
    var d = new Date(), m = d.getMonth(), t = d.getDate();
    id = (m === 11 || (m === 0 && t <= 6)) ? "winter" : "klassisch";
  }
  if (id !== "klassisch") document.documentElement.setAttribute("data-design", id);
})();
