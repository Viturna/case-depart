/**
 * Pages de corrections — Case Départ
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
    load('./grilles.js', 'CaseDepartPageGrilles'),
    load('./ravitaillement.js', 'CaseDepartPageRavitaillement')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageCorrections = api;
})(function (H, G, R) {
  'use strict';

  function pages(carnet, options, startPageNumber, perPage) {
    var grids = carnet.corrections;
    var out = [];
    for (var i = 0; i < grids.length; i += perPage) {
      out.push(H.pageShell(carnet, options, {
        number: startPageNumber + out.length,
        titre: 'Corrections',
        meta: i + 1 === grids.length ? 'Grille ' + grids.length : 'Grilles ' + (i + 1) + ' à ' + Math.min(i + perPage, grids.length),
        className: 'page-corrections',
        content: '<div class="mini-grids">' + grids.slice(i, i + perPage).map(G.correctionBlock).join('') + '</div>' +
          // Un Starter tient en 8 pages : la réponse de son jeu loge sous les corrections.
          (carnet.type === 'starter' ? R.miniJeux(carnet.sections.filter(function (s) { return s.jeu; })) : '')
      }));
    }
    return out;
  }

  return { pages: pages };
});
