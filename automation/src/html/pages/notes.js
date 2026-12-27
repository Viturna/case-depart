/**
 * Page « Notes », pour compléter le livret à un multiple de 4 — Case Départ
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
  globalThis.CaseDepartPageNotes = api;
})(function (H) {
  'use strict';

  function page(carnet, options, pageNumber) {
    return H.pageShell(carnet, options, {
      number: pageNumber,
      titre: 'Notes',
      meta: 'Page libre',
      className: 'page-notes',
      content: '<div class="lignes">' + new Array(15).join('<i></i>') + '</div>'
    });
  }

  return { page: page };
});
