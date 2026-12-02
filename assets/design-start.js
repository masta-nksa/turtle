/* design-start.js – setzt das Design, bevor die Seite gezeichnet wird (im <head> laden).
   Gewählt ist, was im Browser gespeichert ist («turtle.design.v1»); ohne Wahl gilt «klassisch».
   Der Umschalter steht in design.js. Wie in Kara (assets/design-start.js). */
(function () {
  "use strict";
  var id = null;
  try { id = localStorage.getItem("turtle.design.v1"); } catch (e) { /* gesperrt */ }
  if (id === "bluete") document.documentElement.setAttribute("data-design", id);
})();
