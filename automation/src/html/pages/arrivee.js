/**
 * Page « Ligne d'arrivée » : tableau des temps — Case Départ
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
    load('../helpers.js', 'CaseDepartHtmlHelpers')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageArrivee = api;
})(function (H) {
  'use strict';

  function ligne(label, count) {
    return (
      '<tr><td><b>' + H.escapeHtml(label) + '</b><span>' + count + ' grille' + (count > 1 ? 's' : '') +
      '</span></td><td></td><td></td></tr>'
    );
  }

  function page(carnet, options, pageNumber) {
    var lignes = carnet.sections
      .filter(function (s) { return s.grids; })
      .map(function (s) { return ligne(s.kind === 'theme' ? s.theme.nom : s.title, s.grids.length); });
    if (carnet.finalGrid) lignes.push(ligne('Dernière grille', 1));

    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: 'Ligne d\'arrivée',
      meta: 'Tes temps',
      className: 'page-arrival',
      content:
        '<p class="chapo">C\'est fini. Additionne, compare, encadre. Ou recommence.</p>' +
        '<table class="temps"><thead><tr><th>Étape</th><th>Temps</th><th>Erreurs</th></tr></thead><tbody>' +
        lignes.join('') + '</tbody></table>' +
        '<div class="total"><span>Temps total</span><span>__ : __ : __</span></div>' +
        '<div class="signature"><span>Signé</span></div>' +
        '<blockquote><p>« ' + H.escapeHtml(carnet.citation.texte) + ' »</p><cite>' +
        H.escapeHtml(carnet.citation.auteur) + '</cite></blockquote>'
    });
  }

  return { page: page };
});
