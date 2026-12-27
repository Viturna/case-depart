/**
 * Carte cadeau, juste après la couverture — Case Départ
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
    load('./illustrations.js', 'CaseDepartIllustrations')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageCarteCadeau = api;
})(function (H, I) {
  'use strict';

  function page(carnet, options, pageNumber) {
    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: 'Pour ' + carnet.gift.recipientName,
      meta: 'Cadeau',
      className: 'page-gift',
      content:
        '<p class="message">' +
        H.escapeHtml(carnet.gift.message || 'Bonne grille. Prends ton temps, personne ne compte. Enfin, si : le chrono.') +
        '</p><div class="coloriage">' + I.coloriage(carnet.theme.illustrations.coloriage) + '</div>'
    });
  }

  return { page: page };
});
