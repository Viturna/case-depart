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

  /** Texte français : espaces insécables devant la ponctuation double et dans les guillemets. */
  function insecables(valeur) {
    return String(valeur).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d)/g, '$1\u00a0');
  }

  function texte(valeur) {
    return insecables(escapeHtml(valeur));
  }

  /** Couleurs du thème, posées en variables CSS sur la page. */
  function themeStyle(theme) {
    var c = theme.coverColors;
    return (
      'style="--papier:' + c.fondGrille + ';--encre:' + c.encreGrille +
      ';--vif:' + c.vif + ';--sur-vif:' + c.titre + ';--pop:' + c.pop + ';--kaz:' + c.kaz + '"'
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

  /** Coupe un titre long en deux lignes aussi égales que possible. */
  function lignes(titre) {
    if (titre.length <= 13) return [titre];
    var choix = [titre];
    titre.split(' ').forEach(function (mot, i, mots) {
      var essai = [mots.slice(0, i).join(' '), mots.slice(i).join(' ')];
      // Un « ? » ne commence jamais une ligne.
      if (i && !/^[?!:]/.test(mot) && plusLongue(essai).length < plusLongue(choix).length) choix = essai;
    });
    return choix;
  }
  function plusLongue(textes) {
    return textes.reduce(function (a, b) { return b.length > a.length ? b : a; });
  }

  /**
   * Page courante : bandeau, contenu, folio.
   * Avec `kaz` (un dessin de la mascotte), la page passe en pleine couleur ; `chapo` est alors du HTML.
   *
   * @param {{number:number, titre:string, meta?:string, theme?:object, content:string, className:string, kaz?:string, chapo?:string}} config
   */
  function pageShell(carnet, options, config) {
    var theme = config.theme || carnet.theme;
    // Avec un chapô sous le titre, une seule ligne : la place va au contenu.
    var titre = config.chapo ? [config.titre] : lignes(config.titre);
    var buyer = options && options.buyerEmail
      ? '<span class="buyer-email">' + escapeHtml(options.buyerEmail) + '</span>'
      : '';
    return (
      '<section class="page page-texte ' + config.className + (config.kaz ? ' plein' : '') + '" ' + themeStyle(theme) +
      ' data-page="' + config.number + '">' +
      entete(theme.nom, config.meta || '') +
      (config.kaz
        ? '<div class="tete-page"><div><h2 class="gros" style="--taille:' + ajuste(plusLongue(titre), 21, 124) + '">' +
          titre.map(escapeHtml).join('<br>') + '</h2>' + (config.chapo ? '<p class="chapo">' + config.chapo + '</p>' : '') + '</div>' + config.kaz + '</div>'
        : '<h2 class="gros" style="--taille:' + ajuste(config.titre, 22, 178) + '">' + escapeHtml(config.titre) + '</h2>') +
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
    insecables: insecables, texte: texte,
    themeStyle: themeStyle,
    ajuste: ajuste,
    entete: entete,
    pageShell: pageShell,
    levelConfig: levelConfig
  };
});
