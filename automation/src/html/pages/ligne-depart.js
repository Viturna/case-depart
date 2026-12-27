/**
 * Page « Ligne de départ » : règles et allures — Case Départ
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
    load('./mascotte.js', 'CaseDepartMascotte')
  );
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartPageLigneDepart = api;
})(function (H, M) {
  'use strict';

  var ALLURES = {
    echauffement: ['content', 'Tranquille. Tu peux même papoter en même temps.'],
    sprint: ['malin', 'Là, tu arrêtes de papoter.'],
    marathon: ['ko', 'Là, tu ne sais plus comment tu t\'appelles.']
  };

  function regle(titre, texte) {
    return '<div class="regle carte"><h3>' + H.escapeHtml(titre) + '</h3><p>' + H.texte(texte) + '</p></div>';
  }

  /** Les règles décrivent CE carnet : un Starter n'a ni tirage ni case étoilée. */
  function page(carnet, options, pageNumber) {
    var niveaux = ['echauffement', 'sprint', 'marathon'].filter(function (niveau) {
      return carnet.grids.some(function (grid) { return grid.level === niveau; });
    });
    var pauses = carnet.sections.filter(function (s) { return !s.grids; });

    var content =
      '<div class="regles">' +
      regle('La seule règle', 'Chaque ligne, chaque colonne et chaque bloc de 3 × 3 contient les chiffres de 1 à 9, une seule fois. Voilà, tu sais jouer.') +
      regle('Un défi par grille', 'Il est écrit dessous. Réussi ? Coche la case. Puis entoure la tête de Kaz qui te ressemble.') +
      regle(pauses.length > 1 ? 'Des vraies pauses' : 'Une vraie pause', 'Un jeu, et le chrono s\'arrête. Les réponses sont à la fin. Oui, on te fait confiance.') +
      (carnet.starred
        ? regle('Une case étoilée', 'Une étoile dans une case ? Retiens le chiffre que tu y écris : il ouvre le tirage de la page suivante.')
        : regle('Un chrono, si tu veux', 'Note ton temps sous chaque grille. Ou pas. Personne ne vérifie.')) +
      '</div>' +
      '<div class="allures">' +
      niveaux.map(function (niveau) {
        var config = H.levelConfig(niveau);
        return (
          '<div class="allure carte">' + M.tete(ALLURES[niveau][0]) + '<h3>' + config.label + ' ' + config.arrows + '</h3>' +
          '<p>' + H.escapeHtml(ALLURES[niveau][1]) + '</p><p class="indices">' + config.clues + '</p></div>'
        );
      }).join('') +
      '</div>';

    return H.pageShell(carnet, options, {
      number: pageNumber, titre: 'Ligne de départ', meta: 'Mode d\'emploi', content: content, className: 'page-rules',
      chapo: H.texte(carnet.intro) + ' <b>À droite, c\'est Kaz\u00a0: une case qui a un avis sur tout.</b>',
      kaz: M.kaz(carnet.theme, 'content')
    });
  }

  return { page: page };
});
