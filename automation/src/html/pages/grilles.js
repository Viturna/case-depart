/**
 * Pages de grilles et corrections — Case Départ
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
  globalThis.CaseDepartPageGrilles = api;
})(function (H, I) {
  'use strict';

  /** Page à jouer, calquée sur case-depart-template-halloween.html / -noel.html. */
  function page(theme, grid, pageNumber, titre) {
    var config = H.levelConfig(grid.level);
    var cases = '';
    for (var i = 0; i < 81; i++) {
      var value = grid.puzzle.charAt(i);
      cases += '<span>' + (value === '0' ? '' : value) + (grid.starCell === i ? I.etoile('etoile') : '') + '</span>';
    }
    return (
      '<section class="page page-grille" ' + H.themeStyle(theme) + ' data-page="' + pageNumber + '">' +
      H.entete(theme.nom, titre || config.label + ' ' + config.arrows) +
      '<div class="grille">' + cases + '</div>' +
      '<div class="pied"><span>CHRONO : __ : __</span><span>GRILLE ' + grid.numero + '</span></div>' +
      (grid.starCell != null
        ? '<p class="note-etoile">' + I.etoile('') + ' Retiens le chiffre de cette case : il ouvre le tirage de la page suivante.</p>'
        : '') +
      '</section>'
    );
  }

  /** Solution : chiffres donnés en gras, case étoilée entourée. */
  function correctionBlock(grid) {
    var svg = '<svg class="mini-grid" viewBox="-1 -1 182 182" role="img" aria-label="Solution de la grille ' + grid.numero + '">';
    svg += '<g fill="none" stroke="currentColor"><rect width="180" height="180" rx="13" stroke-width="2"/>';
    for (var i = 1; i < 9; i++) {
      svg += '<path stroke-width="' + (i % 3 ? 0.5 : 1.8) + '" d="M' + i * 20 + ' 0V180M0 ' + i * 20 + 'H180"/>';
    }
    if (grid.starCell != null) {
      svg += '<circle class="cle" cx="' + ((grid.starCell % 9) * 20 + 10) + '" cy="' +
        (Math.floor(grid.starCell / 9) * 20 + 10) + '" r="8.6" stroke-width="1.6"/>';
    }
    svg += '</g><g fill="currentColor" text-anchor="middle" font-size="13">';
    for (var c = 0; c < 81; c++) {
      svg += '<text x="' + ((c % 9) * 20 + 10) + '" y="' + (Math.floor(c / 9) * 20 + 14.8) + '"' +
        (grid.puzzle.charAt(c) === '0' ? '' : ' class="donne"') + '>' + grid.solution.charAt(c) + '</text>';
    }
    return (
      '<div class="correction-block"><p><b>Grille ' + grid.numero + '</b><span>' +
      H.escapeHtml(H.levelConfig(grid.level).label) + '</span></p>' + svg + '</g></svg></div>'
    );
  }

  return { page: page, correctionBlock: correctionBlock };
});
