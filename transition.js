// transition.js : fondu au noir quand on change de page, avec un
// personnage de Yakuza et son tatouage pendant le noir
//
// L'apparition de la page est faite en CSS (voir style.css, "fondu").
// Ici, on gère la transition : quand on clique sur un lien vers une
// autre page, un écran noir apparaît avec un personnage tiré au hasard
// et son tatouage, puis on change de page. Sur la nouvelle page, le même
// écran est affiché au début et disparaît en fondu.

const veutMoinsDAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// les personnages et leur tatouage (images dans assets/images/yakuza)
const PERSOS = [
  { nom: "Goro Majima",       perso: "majima-tuxedo.png", tatouage: "tattoo-hannya.png" },
  { nom: "Goro Majima",       perso: "majima-snake.png",  tatouage: "tattoo-hannya.png" },
  { nom: "Kazuma Kiryu",      perso: "kiryu-white.png",   tatouage: "tattoo-dragon.png" },
  { nom: "Kazuma Kiryu",      perso: "kiryu-grey.png",    tatouage: "tattoo-dragon.png" },
  { nom: "Ichiban Kasuga",    perso: "ichiban.png",       tatouage: "tattoo-koi-red.png" },
  { nom: "Akira Nishikiyama", perso: "nishikiyama.png",   tatouage: "tattoo-koi-dark.png" }
];
const DOSSIER = "assets/images/yakuza/";
const CLE = "transition-yakuza";      // mémoire entre les deux pages (sessionStorage)

const DUREE_SORTIE = 900;    // ms entre le clic et le changement de page
const DUREE_PAUSE  = 350;    // ms où l'écran reste affiché sur la nouvelle page

// sessionStorage peut être bloqué (navigation privée...) : on protège
function lireMemoire() {
  try { return sessionStorage.getItem(CLE); } catch (e) { return null; }
}
function ecrireMemoire(valeur) {
  try {
    if (valeur === null) sessionStorage.removeItem(CLE);
    else sessionStorage.setItem(CLE, valeur);
  } catch (e) { /* rien */ }
}

// on construit l'écran noir une seule fois
function creerEcran(index) {
  const p = PERSOS[index];
  const ecran = document.createElement("div");
  ecran.className = "ecran-yakuza";
  ecran.setAttribute("aria-hidden", "true");
  ecran.innerHTML =
    '<img class="ecran-tatouage" src="' + DOSSIER + p.tatouage + '" alt="">' +
    '<img class="ecran-perso" src="' + DOSSIER + p.perso + '" alt="">' +
    '<p class="ecran-nom">' + p.nom + "</p>";
  document.body.appendChild(ecran);
  return ecran;
}

// un personnage au hasard, différent du précédent
function tirerPerso(dernier) {
  let index = Math.floor(Math.random() * PERSOS.length);
  if (PERSOS.length > 1 && String(index) === dernier) {
    index = (index + 1) % PERSOS.length;
  }
  return index;
}

let ecranSortie = null;
let indexSortie = 0;

function changerDePage(event) {
  const lien = event.currentTarget;

  // on laisse faire le navigateur si c'est un clic spécial
  // (nouvel onglet, Ctrl+clic...) ou un lien qui ne change pas de page
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
  if (lien.target === "_blank" || lien.hasAttribute("download")) return;
  if (lien.origin !== window.location.origin) return;           // lien externe
  if (lien.pathname === window.location.pathname) return;       // même page

  event.preventDefault();                                       // on bloque le changement immédiat
  ecrireMemoire(String(indexSortie));
  ecranSortie.classList.add("visible");
  setTimeout(function () {
    window.location.href = lien.href;
  }, DUREE_SORTIE);
}

if (!veutMoinsDAnimations) {
  // 1) arrivée : si on vient d'une autre page, on garde le même perso
  //    à l'écran un court instant, puis on le fait disparaître
  const venuDe = lireMemoire();
  ecrireMemoire(null);
  if (venuDe !== null && PERSOS[Number(venuDe)]) {
    document.body.style.animation = "none";   // l'écran noir remplace le fondu CSS
    const ecranArrivee = creerEcran(Number(venuDe));
    ecranArrivee.classList.add("visible", "immediat");
    setTimeout(function () {
      ecranArrivee.classList.remove("visible", "immediat");
      setTimeout(function () { ecranArrivee.remove(); }, 700);
    }, DUREE_PAUSE);
  }

  // 2) départ : on prépare tout de suite le prochain perso (images
  //    déjà chargées au moment du clic)
  indexSortie = tirerPerso(venuDe);
  ecranSortie = creerEcran(indexSortie);

  const liens = document.querySelectorAll("a[href]");
  liens.forEach(function (lien) {
    lien.addEventListener("click", changerDePage);
  });
}

// si on revient en arrière avec le bouton "précédent", la page peut
// rester cachée : on la remet visible
window.addEventListener("pageshow", function () {
  document.body.classList.remove("sortie");
  if (ecranSortie) ecranSortie.classList.remove("visible");
});
