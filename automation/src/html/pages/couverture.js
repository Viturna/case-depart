/**
 * Première et quatrième de couverture — Case Départ
 */

(function (factory) {
  // En local via require ; dans n8n, qui ne résout pas les chemins relatifs, via globalThis.
  function load(localPath, globalName) {
    try {
      return require(localPath);
    } catch (error) {
      return globalThis[globalName];
    }
  }
  var api = factory(
    load('../helpers.js', 'CaseDepartHtmlHelpers'),
    load('./illustrations.js', 'CaseDepartIllustrations'),
    load('./mascotte.js', 'CaseDepartMascotte')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageCouverture = api;
})(function (H, I, M) {
  'use strict';

  // Dessins dans les marges, autour de la grille, pour les thèmes sans illustration dédiée.
  var PLACES = [
    'left:37%;top:2%;width:17%;transform:rotate(6deg)',
    'right:-3%;top:36%;width:17%;transform:rotate(-8deg)',
    'left:-3%;top:53%;width:16%;transform:rotate(-14deg)',
    'right:9%;bottom:3%;width:20%;transform:rotate(8deg)'
  ];

  function decor(theme) {
    var cc = theme.coverColors;
    if (cc.illustration) return '';
    return cc.dessins
      .map(function (nom, i) { return I.dessin(nom, PLACES[i]); })
      .join('');
  }

  function classes(theme) {
    return 'page couverture' + (theme.coverColors.illustration ? ' illustree' : '');
  }

  function style(theme) {
    var cc = theme.coverColors;
    return (
      ' style="--fond-couverture:' + cc.fondCouverture + ';--titre:' + cc.titre +
      ';--encre-couv:' + cc.encreCouv + ';--papier:' + cc.fondGrille + ';--encre:' + cc.encreGrille + ';--sur-vif:' + cc.encreCouv + ';--kaz:' + cc.kaz + '"'
    );
  }

  function sousTitre(carnet) {
    var count = carnet.grids.length + (carnet.finalGrid ? 1 : 0) + ' grilles';
    if (carnet.type === 'starter') return 'Le Starter · ' + count;
    if (carnet.type === 'etape') return 'L\'Étape ' + H.levelConfig(carnet.level).label + ' · ' + count;
    return count;
  }

  function page(carnet) {
    var theme = carnet.theme;
    var nom = theme.nom.toUpperCase();
    var pour = carnet.gift && carnet.gift.recipientName;
    var cases = '';
    for (var i = 0; i < 81; i++) cases += '<span></span>';

    return (
      '<section class="' + classes(theme) + ' page-cover"' + style(theme) + '>' +
      decor(theme) +
      '<p class="edition">CASE DÉPART - ' + H.escapeHtml(carnet.edition.toUpperCase()) + '</p>' +
      '<div class="grille">' + cases + '</div>' +
      (pour
        ? '<p class="pour" style="--taille:' + H.ajuste('POUR ' + pour, 17, 105) + '">POUR ' +
          H.escapeHtml(pour.toUpperCase()) + '</p>'
        : '') +
      '<h1 class="titre" style="--taille:' + H.ajuste(nom, 28.5, 150) + '">' + H.escapeHtml(nom) + '</h1>' +
      '<p class="nombre">' + H.escapeHtml(sousTitre(carnet)) + '</p>' +
      '</section>'
    );
  }

  function dos(carnet) {
    var theme = carnet.theme;
    return (
      '<section class="' + classes(theme) + ' page-dos"' + style(theme) + '>' +
      decor(theme) +
      '<div class="dos-texte">' + M.kaz(theme, 'dodo') + '<p class="dos-titre">Tête<br>vidée.</p>' +
      '<p>Encore un peu de mine ? Une grille par jour et d\'autres carnets t\'attendent sur</p>' +
      '<p class="dos-adresse">case-depart.viturna.fr</p></div>' +
      '</section>'
    );
  }

  return { page: page, dos: dos };
});
