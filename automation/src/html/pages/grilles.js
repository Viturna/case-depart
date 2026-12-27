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
    load('./illustrations.js', 'CaseDepartIllustrations'),
    load('./mascotte.js', 'CaseDepartMascotte')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageGrilles = api;
})(function (H, I, M) {
  'use strict';

  // Les grilles impaires prennent les défis de leur thème, les paires ceux-ci : de quoi en changer d'un carnet à l'autre.
  var DEFIS = [
    'Parie sur ton temps : ____ min. À une minute près, c\'est gagné.',
    'Une erreur, un squat. Ou une minute de honte, au choix.',
    'Au stylo. Raté ? Transforme le chiffre en petit bonhomme.',
    'Duel : envoie la grille en photo. Qui finit en premier gagne un café.',
    'Avec ta mauvaise main. Entoure ton plus beau chiffre.',
    'Une chanson, un bloc. Elle se termine ? Tu changes de bloc.',
    'Zéro petite note dans les coins. Tu as droit à deux jokers.',
    'Commente ta grille en direct, comme une finale de Coupe du monde.',
    'Les dix dernières cases en moins d\'une minute. Top.',
    'Retourne le carnet, finis à l\'envers. Attention aux 6 et aux 9.',
    'Donne un prénom à cette grille : ________. Ça aide pour râler.',
    'Ça coince depuis 3 minutes ? Change de pièce, puis reprends.',
    'En deux fois, à deux endroits. Le plus insolite : ________.',
    'Compte tes « ah mais oui ! ». Record à battre : cinq.',
    'Bats ton temps de la grille 22. Elle s\'en souvient.'
  ];

  function defi(theme, numero) {
    return numero % 2 ? theme.defis[((numero - 1) / 2) % theme.defis.length] : DEFIS[(numero / 2 - 1) % DEFIS.length];
  }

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
      '<div class="sous-grille"><div class="defi">' +
      (grid.starCell != null
        ? '<b>' + I.etoile('') + ' Case étoilée</b><p>Retiens le chiffre que tu y écris : il ouvre le tirage de la page suivante.</p>'
        : '<b><i class="coche"></i>Défi</b><p>' + H.texte(defi(theme, grid.numero)) + '</p>') +
      '</div><div class="humeurs">' +
      [['content', 'Facile'], ['malin', 'Ça passe'], ['ko', 'KO']].map(function (h) {
        return '<span>' + M.tete(h[0]) + h[1] + '</span>';
      }).join('') + '</div></div>' +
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

  return { defi: defi, page: page, correctionBlock: correctionBlock };
});
