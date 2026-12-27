/**
 * Helpers HTML partagés — Case Départ
 */

(function (factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalThis.CaseDepartHtmlHelpers = api;
})(function () {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Couleurs du thème, posées en variables CSS sur la page. */
  function themeStyle(theme) {
    var c = theme.coverColors;
    return (
      'style="--papier:' + c.fondGrille + ';--encre:' + c.encreGrille +
      ';--vif:' + c.vif + ';--sur-vif:' + c.titre + '"'
    );
  }

  /** Taille (en mm A4) pour qu'un titre Anton tienne sur une ligne. */
  function ajuste(texte, max, largeur) {
    return Math.min(max, largeur / (String(texte).length * 0.44)).toFixed(2);
  }

  function entete(gauche, droite) {
    return (
      '<div class="entete"><span>' + escapeHtml(gauche) + '</span><span>' + escapeHtml(droite) + '</span></div>'
    );
  }

  /**
   * Page courante : bandeau, contenu, folio.
   *
   * @param {{number:number, titre:string, meta?:string, theme?:object, content:string, className:string}} config
   */
  function pageShell(carnet, options, config) {
    var theme = config.theme || carnet.theme;
    var buyer = options && options.buyerEmail
      ? '<span class="buyer-email">' + escapeHtml(options.buyerEmail) + '</span>'
      : '';
    return (
      '<section class="page page-texte ' + config.className + '" ' + themeStyle(theme) +
      ' data-page="' + config.number + '">' +
      entete(theme.nom, config.meta || '') +
      '<h2 class="gros" style="--taille:' + ajuste(config.titre, 22, 178) + '">' + escapeHtml(config.titre) + '</h2>' +
      config.content +
      '<div class="folio"><span>' + escapeHtml(carnet.title + ' · ' + carnet.edition) + '</span>' +
      buyer + '<span>' + config.number + '</span></div>' +
      '</section>'
    );
  }

  function levelConfig(level) {
    return {
      echauffement: { label: 'Échauffement', arrows: '›', clues: '38 à 45 chiffres donnés' },
      sprint: { label: 'Sprint', arrows: '››', clues: '30 à 36 chiffres donnés' },
      marathon: { label: 'Marathon', arrows: '›››', clues: '24 à 29 chiffres donnés' }
    }[level];
  }

  return {
    escapeHtml: escapeHtml,
    themeStyle: themeStyle,
    ajuste: ajuste,
    entete: entete,
    pageShell: pageShell,
    levelConfig: levelConfig
  };
});
