/**
 * Gabarit HTML complet d'un carnet — Case Départ
 *
 * buildHtml(carnet, options) renvoie un HTML autonome :
 *   - CSS inline, polices en base64, SVG inline ;
 *   - aucune ressource externe ;
 *   - formats A4, A5 et A5-livret (imposition sur A4 paysage).
 */

(function (root, factory) {
  function load(localPath, globalName) {
    var value = null;
    if (typeof require === 'function') {
      try {
        value = require(localPath);
      } catch (error) {
        value = null;
      }
    }
    if (!value && typeof globalThis !== 'undefined') {
      value = globalThis[globalName];
    }
    return value;
  }

  var deps = {
    H: load('./helpers.js', 'CaseDepartHtmlHelpers'),
    Couverture: load('./pages/couverture.js', 'CaseDepartPageCouverture'),
    LigneDepart: load('./pages/ligne-depart.js', 'CaseDepartPageLigneDepart'),
    Grilles: load('./pages/grilles.js', 'CaseDepartPageGrilles'),
    Ravitaillement: load('./pages/ravitaillement.js', 'CaseDepartPageRavitaillement'),
    Arrivee: load('./pages/arrivee.js', 'CaseDepartPageArrivee'),
    Corrections: load('./pages/corrections.js', 'CaseDepartPageCorrections'),
    CarteCadeau: load('./pages/carte-cadeau.js', 'CaseDepartPageCarteCadeau'),
    Notes: load('./pages/notes.js', 'CaseDepartPageNotes'),
    Imposition: load('./imposition.js', 'CaseDepartImposition'),
    Covers: load('./cover-illustrations.js', 'CaseDepartCoverIllustrations')
  };

  var Fonts = load('./fonts.js', 'CaseDepartFonts');
  var api = factory(deps, Fonts);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (typeof globalThis !== 'undefined') {
    globalThis.CaseDepartTemplate = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (deps, Fonts) {
  'use strict';

  var H = deps.H;
  var Couverture = deps.Couverture;
  var LigneDepart = deps.LigneDepart;
  var Grilles = deps.Grilles;
  var Ravitaillement = deps.Ravitaillement;
  var Arrivee = deps.Arrivee;
  var Corrections = deps.Corrections;
  var CarteCadeau = deps.CarteCadeau;
  var Notes = deps.Notes;
  var Imposition = deps.Imposition;
  var Covers = deps.Covers;

  var FORMATS = ['A4', 'A5', 'A5-livret'];

  function fallbackFontsCss() {
    return (
      '/* Polices non intégrées : lancer npm run build:fonts. */\n' +
      '/* Les piles de repli utilisent les polices locales si présentes. */\n'
    );
  }

  function baseCss(format) {
    var pageSize = format === 'A5-livret' ? 'A4 landscape' : format;
    var fontCss = Fonts && Fonts.css ? Fonts.css : fallbackFontsCss();

    return `
/* ===== Case Départ — gabarit carnet =====
   --u : 1 mm du gabarit A4, réduit en A5 pour garder les mêmes proportions.
   --t : 1 pt de texte courant, moins réduit que --u pour rester lisible en A5. */
${fontCss}

@page{size:${pageSize};margin:0}

*{box-sizing:border-box}
html,body,h1,h2,h3,p,blockquote,ol{margin:0;padding:0}
body{font-family:'Bricolage Grotesque',Arial,sans-serif;font-weight:400;line-height:1.4;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h3,.gros,.dos-titre{font-family:'Anton',Impact,sans-serif;font-weight:400;text-transform:uppercase}

.page{--u:1mm;--t:1pt;position:relative;width:210mm;height:297mm;overflow:hidden;background:var(--papier);color:var(--encre)}
.format-a5 .page,.format-livret .page{--u:.7071mm;--t:.82pt;width:148mm;height:210mm}
.format-livret .page{width:148.5mm}

/* ---------- Première et quatrième de couverture ---------- */
.couverture{background-color:var(--fond-couverture);color:var(--encre-couv)}
.illustree{background-image:var(--illustration);background-size:100% 100%;background-blend-mode:multiply}
.couverture .grille{top:18.9%;--ext:.75;--fin:.6;--epais:1.05}
.dessin{position:absolute}
.edition,.nombre{position:absolute;left:15.95%;font-family:'Oswald',sans-serif;line-height:1;white-space:nowrap}
.edition{top:15%;font-size:calc(7.3*var(--u));letter-spacing:-.055em}
.nombre{top:81.6%;font-size:calc(7.25*var(--u))}
.titre{position:absolute;left:15.95%;top:69.9%;height:11%;display:flex;align-items:flex-end;font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:calc(var(--taille)*var(--u));line-height:1.02;letter-spacing:-.045em;color:var(--titre);white-space:nowrap}
.pour{position:absolute;left:50%;top:43%;transform:translate(-50%,-50%) rotate(-4deg);padding:calc(3*var(--u)) calc(9*var(--u));border-radius:calc(30*var(--u));background:var(--titre);color:var(--fond-couverture);font-family:'Anton',Impact,sans-serif;font-size:calc(var(--taille)*var(--u));line-height:1.3;white-space:nowrap}
.dos-texte{position:absolute;left:17%;right:17%;top:17%;font-size:calc(17*var(--t));line-height:1.35}
.dos-texte .kaz{width:calc(44*var(--u));height:calc(52*var(--u));margin:0 0 calc(12*var(--u));transform:rotate(-5deg)}
.dos-titre{font-size:calc(46*var(--u));line-height:1.08;letter-spacing:-.03em;color:var(--titre);margin-bottom:calc(9*var(--u))}
.dos-adresse{margin-top:calc(2*var(--u));font-weight:700}

/* ---------- Grilles ---------- */
.entete{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:calc(1*var(--u)) solid currentColor;padding-bottom:calc(2.6*var(--u));font-family:'Anton',Impact,sans-serif;font-size:calc(6.9*var(--u));line-height:1;text-transform:uppercase;white-space:nowrap}
.page-grille .entete{position:absolute;left:15.55%;width:68.85%;top:15.4%}
.page-grille .grille{top:22.9%;--ext:1.2;--fin:.35;--epais:1.2}
.grille{position:absolute;left:15.85%;width:68.3%;aspect-ratio:1/1;border:calc(var(--ext)*var(--u)) solid currentColor;border-radius:calc(13*var(--u));overflow:hidden;display:grid;grid-template-columns:repeat(9,1fr);grid-template-rows:repeat(9,1fr)}
.grille span{position:relative;display:flex;align-items:center;justify-content:center;border:0 solid currentColor;border-right-width:calc(var(--fin)*var(--u));border-bottom-width:calc(var(--fin)*var(--u));font-family:'Oswald',sans-serif;font-weight:500;font-size:calc(9*var(--u));line-height:1}
.grille span:nth-child(3n){border-right-width:calc(var(--epais)*var(--u))}
.grille span:nth-child(9n){border-right-width:0}
.grille span:nth-child(n+19):nth-child(-n+27),.grille span:nth-child(n+46):nth-child(-n+54){border-bottom-width:calc(var(--epais)*var(--u))}
.grille span:nth-child(n+73){border-bottom-width:0}
.grille .etoile{position:absolute;top:7%;right:7%;width:34%}
.pied{position:absolute;left:15.65%;width:68.6%;top:75.4%;display:flex;justify-content:space-between;font-family:'Oswald',sans-serif;font-size:calc(7.1*var(--u));line-height:1;white-space:nowrap}
.sous-grille{position:absolute;left:15.55%;width:68.85%;top:82%;height:11%;display:flex;align-items:center;justify-content:space-between;gap:calc(6*var(--u));padding:0 calc(6*var(--u));border-radius:calc(8*var(--u));background:var(--vif);color:var(--sur-vif);font-size:calc(11.5*var(--t));line-height:1.3}
.defi p{font-size:calc(12.5*var(--t))}
.defi b{display:block;margin-bottom:calc(1*var(--u));font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:calc(6.4*var(--u));line-height:1.1;text-transform:uppercase}
.coche{display:inline-block;width:.8em;height:.8em;margin-right:.35em;border:calc(.7*var(--u)) solid currentColor;border-radius:.2em;background:var(--papier);vertical-align:-.04em}
.humeurs{display:flex;gap:calc(4*var(--u));flex:none}
.humeurs span{display:grid;justify-items:center;gap:calc(1*var(--u));font-size:calc(8.5*var(--t));font-weight:700;white-space:nowrap}
.tete{display:block;width:calc(13*var(--u));height:calc(13*var(--u));color:var(--encre)}
.picto{width:1em;height:1em;vertical-align:-.1em}

/* ---------- Pages de texte ---------- */
.page-texte{display:flex;flex-direction:column;padding:calc(17*var(--u)) calc(20*var(--u)) calc(12*var(--u));font-size:calc(11.5*var(--t))}
.gros{font-size:calc(var(--taille)*var(--u));line-height:1.12;letter-spacing:-.025em;margin:calc(5*var(--u)) 0 calc(3*var(--u))}
.chapo,.message{font-size:calc(14*var(--t));max-width:34em}
.message{font-size:calc(19*var(--t))}
/* Pages en pleine couleur : grand titre de travers, Kaz à droite, contenu sur des cartes. */
.plein{background:var(--vif);color:var(--sur-vif)}
.carte{border-radius:calc(8*var(--u));background:var(--papier);color:var(--encre)}
.tete-page{display:flex;justify-content:space-between;align-items:center;gap:calc(6*var(--u));margin:calc(7*var(--u)) 0 0}
.tete-page .chapo{margin-top:calc(2*var(--u));font-size:calc(12.5*var(--t));line-height:1.3}
.tete-page .gros{margin:0;line-height:1.22;transform:rotate(-2deg);transform-origin:left center;white-space:nowrap}
.kaz{flex:none;width:calc(38*var(--u));height:calc(45*var(--u));color:var(--encre);transform:rotate(5deg)}
.folio{display:flex;justify-content:space-between;gap:1em;margin-top:auto;padding-top:calc(4*var(--u));font-size:calc(9*var(--t))}
.buyer-email{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.note{margin-top:calc(4*var(--u))}
h3{font-size:calc(7*var(--u));line-height:1.2;letter-spacing:-.01em}

.regles{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:calc(4*var(--u));margin-top:calc(4*var(--u))}
.regle{padding:calc(5*var(--u)) calc(6*var(--u))}
.regle h3{margin-bottom:calc(1.5*var(--u))}
.allures{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:calc(4*var(--u));margin-top:calc(4*var(--u))}
.allure{padding:calc(5*var(--u)) calc(5*var(--u))}
.allure .tete{width:calc(20*var(--u));height:calc(20*var(--u));margin-bottom:calc(3*var(--u))}
.allure .indices{margin-top:calc(2*var(--u));font-weight:700}

.coloriage{flex:1;min-height:0;display:flex;justify-content:center;margin-top:calc(4*var(--u))}
.coloriage svg{height:100%;max-width:100%}
.coloriage .contour{fill:none;stroke-width:1}
.cle-boite{display:flex;align-items:center;gap:calc(7*var(--u));margin-top:calc(2*var(--u));font-size:calc(13*var(--t))}
.cle-case{background:var(--papier);color:var(--encre);position:relative;flex:none;width:calc(27*var(--u));height:calc(27*var(--u));border:calc(1.2*var(--u)) solid currentColor;border-radius:calc(7*var(--u))}
.cle-case .picto{position:absolute;top:8%;right:8%;width:26%;height:26%}
.presages{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);list-style:none;margin-top:calc(3.5*var(--u));border:calc(1.2*var(--u)) solid currentColor;border-radius:calc(13*var(--u));overflow:hidden}
.presages li{padding:calc(4*var(--u));border:0 solid currentColor;border-right-width:calc(.5*var(--u));border-bottom-width:calc(.5*var(--u));font-size:calc(11.5*var(--t));line-height:1.3}
.presages li:nth-child(3n){border-right-width:0}
.presages li:nth-child(n+7){border-bottom-width:0}
.presages li:nth-child(odd){background:var(--pop)}
.presages b{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:calc(12*var(--u));line-height:1.1}
.presages h3{margin:calc(1*var(--u)) 0;font-size:calc(5.6*var(--u));line-height:1.15}

.jeu{flex:1;min-height:0;display:flex;justify-content:center;margin-top:calc(5*var(--u))}
.jeu.carte{padding:calc(5*var(--u))}
.jeu svg{height:100%;max-width:100%}
.jeu text{font-family:'Oswald',sans-serif;font-weight:500;fill:currentColor}
.anecdote{margin-top:calc(6*var(--u));padding:calc(5*var(--u)) calc(7*var(--u));border-radius:calc(8*var(--u));background:var(--pop);color:var(--encre);font-size:calc(12*var(--t));line-height:1.35;transform:rotate(-.8deg)}
.anecdote h3{margin-bottom:calc(1*var(--u))}
.questions{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:calc(4*var(--u));list-style:none;margin-top:calc(4*var(--u))}
.questions li{display:flex;flex-direction:column;padding:calc(4*var(--u)) calc(6*var(--u));border-radius:calc(8*var(--u));background:var(--papier);color:var(--encre);font-size:calc(13.5*var(--t));line-height:1.3}
.questions li:nth-child(4n+1){transform:rotate(-1.2deg)}
.questions li:nth-child(4n){transform:rotate(1.2deg)}
.questions b,.reponses b{font-family:'Anton',Impact,sans-serif;font-weight:400;line-height:1}
.questions b{margin-right:auto;padding:calc(1.6*var(--u)) calc(3.6*var(--u));border-radius:calc(4*var(--u));background:var(--pop);font-size:calc(8*var(--u))}
.score{display:flex;align-items:center;gap:calc(7*var(--u));margin-top:calc(4*var(--u));padding:calc(3.5*var(--u)) calc(7*var(--u));border-radius:calc(8*var(--u));background:var(--pop);color:var(--encre);font-size:calc(11.5*var(--t));line-height:1.35}
.score h3{white-space:nowrap}
.score ul{margin:0;padding:0;list-style:none}
.score b{display:inline-block;min-width:4.2em}
.bonus{margin-top:calc(4*var(--u));font-size:calc(12*var(--t));line-height:1.35}
.bonus b{margin-right:.3em;padding:.1em .6em;border-radius:1em;background:var(--sur-vif);color:var(--vif)}
.familles{flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:calc(3*var(--u));margin-top:calc(5*var(--u))}
.familles span{display:flex;align-items:center;justify-content:center;padding:calc(1*var(--u));border-radius:calc(6*var(--u));background:var(--papier);color:var(--encre);font-size:calc(13*var(--t));font-weight:700;line-height:1.15;text-align:center}
.liens{display:grid;grid-template-columns:1fr 1fr;gap:calc(2.5*var(--u)) calc(7*var(--u));margin-top:calc(4*var(--u));padding:calc(4*var(--u)) calc(6*var(--u)) calc(6*var(--u))}
.liens h3{grid-column:1/3}
.liens p{display:flex;align-items:flex-end;gap:calc(2*var(--u))}
.liens u{flex:1;height:calc(7*var(--u));border-bottom:calc(.35*var(--u)) solid currentColor}
.bingo{flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;margin-top:calc(5*var(--u));border:calc(1.2*var(--u)) solid currentColor;border-radius:calc(13*var(--u));overflow:hidden}
.bingo span{display:flex;align-items:center;justify-content:center;padding:calc(2.5*var(--u));border:0 solid currentColor;border-right-width:calc(.5*var(--u));border-bottom-width:calc(.5*var(--u));font-size:calc(11.5*var(--t));font-weight:700;line-height:1.2;text-align:center}
.bingo span:nth-child(4n){border-right-width:0}
.bingo span:nth-child(n+13){border-bottom-width:0}
.bingo span:nth-child(8n+1),.bingo span:nth-child(8n+3),.bingo span:nth-child(8n+6),.bingo span:nth-child(8n+8){background:var(--pop)}
.indices-enquete{display:grid;grid-template-columns:1fr 1fr;gap:calc(2.5*var(--u)) calc(7*var(--u));margin-top:calc(5*var(--u));padding-left:1.3em;font-size:calc(12*var(--t));line-height:1.3}
.indices-enquete li::marker{font-weight:700}
.tableau{flex:1;display:flex;margin-top:calc(4*var(--u));padding:calc(3*var(--u)) calc(4*var(--u)) calc(4*var(--u))}
.tableau table{width:100%;border-collapse:collapse;table-layout:fixed;line-height:1.15}
.tableau th{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:calc(5.6*var(--u));text-transform:uppercase;text-align:left}
.tableau thead th{padding-bottom:calc(1.5*var(--u));text-align:center}
.tableau tr>:first-child{width:18%}
.tableau thead td{padding:0 0 calc(1.5*var(--u));font-size:calc(8.6*var(--t));font-weight:700;text-align:center;vertical-align:bottom}
.tableau tbody td{border:calc(.35*var(--u)) solid currentColor}
.tableau tbody td:nth-child(6){border-left-width:calc(1.2*var(--u))}
.preuve{display:flex;align-items:center;justify-content:space-between;gap:calc(6*var(--u));margin-top:calc(4*var(--u));font-size:calc(12*var(--t));line-height:1.3}
.preuve b{display:block}
.preuve h3{flex:none;white-space:nowrap}
.mini-jeu p{margin-top:calc(1.2*var(--u));line-height:1.25}
.mini-jeu .coupable{font-family:'Anton',Impact,sans-serif;font-size:calc(5.6*var(--u));text-transform:uppercase}
.questions .choix{align-items:center;margin-top:auto;padding-top:calc(2*var(--u))}
.questions .choix span{padding:calc(1.8*var(--u)) calc(4*var(--u))}
.choix{display:flex;gap:calc(3*var(--u))}
.choix span{padding:calc(1.8*var(--u)) calc(5*var(--u));border:calc(.7*var(--u)) solid currentColor;border-radius:calc(10*var(--u));font-size:calc(11.5*var(--t));font-weight:700}
.reponses{list-style:none;display:flex;flex-direction:column}
.page-reponses .gros{font-size:calc(14*var(--u));margin:calc(3*var(--u)) 0 calc(2*var(--u))}
.reponses li{display:grid;grid-template-columns:calc(12*var(--u)) 1fr;align-items:center;border-top:calc(.35*var(--u)) solid currentColor;padding:calc(2.8*var(--u)) 0;line-height:1.3}
.reponses strong{display:block}
.reponses em{padding:0 .5em;border-radius:.4em;background:var(--pop);font-style:normal;font-weight:700}
.reponses b{font-size:calc(8*var(--u))}
.mini-jeux{display:flex;flex-wrap:wrap;gap:calc(5*var(--u));margin-top:calc(5*var(--u))}
.mini-jeu{flex:1 1 calc(50*var(--u));max-width:calc(58*var(--u));font-size:calc(9*var(--t))}
.jeux-seuls .mini-jeu{flex-basis:calc(70*var(--u));max-width:calc(80*var(--u));font-size:calc(11.5*var(--t))}
.mini-jeu svg{display:block;width:100%;margin-top:calc(1*var(--u))}

.total{display:flex;justify-content:space-between;align-items:center;margin-top:calc(5*var(--u));padding:calc(6*var(--u)) calc(8*var(--u));border-radius:calc(8*var(--u));background:var(--pop);color:var(--encre);font-family:'Anton',Impact,sans-serif;font-size:calc(12*var(--u));line-height:1.2;text-transform:uppercase;transform:rotate(-1deg)}
.etapes,.recap{display:grid;gap:calc(4*var(--u));margin-top:calc(4*var(--u))}
.etapes{grid-template-columns:repeat(auto-fit,minmax(calc(38*var(--u)),1fr))}
.recap{flex:1;grid-template-columns:repeat(6,1fr)}
.etapes .carte,.recap .carte{display:flex;flex-direction:column;padding:calc(4*var(--u)) calc(5*var(--u))}
.recap .carte{grid-column:span 2}
.recap .choix-recap{grid-column:span 3}
.etapes b{font-family:'Anton',Impact,sans-serif;font-weight:400;font-size:calc(5.4*var(--u));line-height:1.2;text-transform:uppercase}
.etapes i,.recap i{margin-top:auto;padding-top:calc(3*var(--u));font-family:'Oswald',sans-serif;font-style:normal;font-size:calc(8*var(--u));line-height:1.2;white-space:nowrap}
.etapes.serre{grid-template-columns:repeat(3,1fr);gap:calc(3*var(--u))}
.etapes.serre .carte{display:grid;grid-template-columns:1fr auto;align-items:center;padding:calc(2.5*var(--u)) calc(4*var(--u))}
.etapes.serre b{grid-column:1/3;font-size:calc(5*var(--u));white-space:nowrap}
.etapes.serre i{margin:0;padding:0;font-size:calc(6.5*var(--u))}
.recap .choix{flex-wrap:wrap;margin-top:calc(3*var(--u));gap:calc(2*var(--u))}
.recap .choix span{padding:calc(1.2*var(--u)) calc(3.5*var(--u));font-size:calc(10*var(--t))}
blockquote{margin-top:calc(6*var(--u));font-size:calc(15*var(--t))}
cite{display:block;margin-top:calc(1*var(--u));font-size:calc(11.5*var(--t));font-style:normal}

.page-corrections .gros{font-size:calc(14*var(--u));margin:calc(3*var(--u)) 0 calc(2*var(--u))}
.page-corrections .entete{font-size:calc(5.6*var(--u))}
.mini-grids{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(3.4*var(--u)) calc(11.5*var(--u))}
.format-a5 .mini-grids,.format-livret .mini-grids{grid-template-columns:repeat(2,calc(68*var(--u)));justify-content:space-between}
.correction-block p{display:flex;justify-content:space-between;font-size:calc(9*var(--t));margin-bottom:calc(.8*var(--u))}
.mini-grid{display:block;width:100%}
.mini-grid text{font-family:'Oswald',sans-serif;font-weight:400}
.mini-grid .donne{font-weight:500}

.lignes{flex:1;display:flex;flex-direction:column}
.lignes i{flex:1;border-bottom:calc(.35*var(--u)) solid currentColor}

/* L'A4 a de la place pour un texte plus gros, l'A5 non. */
.format-a4 .questions li{font-size:14.5pt}
.format-a4 .presages li{font-size:11pt}
.format-livret .questions li,.format-a5 .questions li{font-size:calc(12.5*var(--t));line-height:1.25}
.format-livret .score,.format-a5 .score{gap:calc(5*var(--u));padding:calc(3*var(--u)) calc(6*var(--u));font-size:calc(10*var(--t))}
.format-a4 .regle{font-size:13.5pt}
.format-livret .presages li,.format-a5 .presages li{padding:calc(3*var(--u));font-size:calc(10.4*var(--t));line-height:1.25}
.format-livret .presages b,.format-a5 .presages b{font-size:calc(8*var(--u))}
.format-livret .cle-case,.format-a5 .cle-case{width:calc(21*var(--u));height:calc(21*var(--u))}

/* ---------- Livret ---------- */
.sheet{width:297mm;height:210mm;display:flex;overflow:hidden}
.slot{width:148.5mm;height:210mm;overflow:hidden}

/* ---------- Écran / impression ---------- */
@media screen{
  body{padding:8mm 0}
  .page,.sheet{margin:0 auto 8mm}
}
@media print{
  /* Entre deux pages seulement : un élément ajouté en fin de document par PDFShift ne crée pas de page vide. */
  .page + .page,.sheet + .sheet{break-before:page}
}
.slot .page{margin:0}
`;
  }

  /** Posée une fois pour tout le carnet : la première et la quatrième de couverture la partagent. */
  function illustrationCss(theme) {
    var nom = theme.coverColors.illustration;
    return nom ? ':root{--illustration:url("' + Covers[nom] + '")}' : '';
  }

  function validateFormat(format) {
    if (FORMATS.indexOf(format) === -1) {
      throw new Error(
        'Format inconnu : ' + format + '. Valeurs possibles : ' + FORMATS.join(', ') + '.'
      );
    }
  }

  /**
   * Construit le HTML complet d'un carnet.
   *
   * @param {object} carnet données produites par carnet.js
   * @param {{
   *   format?: 'A4'|'A5'|'A5-livret',
   *   gift?: {recipientName?: string, message?: string},
   *   buyerEmail?: string,
   *   includeCorrections?: boolean
   * }} [options]
   * @returns {string}
   */
  function buildHtml(carnet, options) {
    options = options || {};
    var format = options.format || 'A4';
    validateFormat(format);

    if (!carnet || !carnet.sections || !Array.isArray(carnet.sections)) {
      throw new Error('Carnet invalide : sections manquantes.');
    }

    var pages = [];
    // Chaque page connaît son numéro : celui de sa place dans le carnet.
    function ajoute(rendu) {
      pages.push(rendu(pages.length + 1));
    }

    ajoute(function () { return Couverture.page(carnet); });

    if (carnet.gift && carnet.gift.recipientName) {
      ajoute(function (n) { return CarteCadeau.page(carnet, options, n); });
    }

    ajoute(function (n) { return LigneDepart.page(carnet, options, n); });

    var derniere = null;
    carnet.sections.forEach(function (section) {
      if (section.grids) {
        section.grids.forEach(function (grid) {
          derniere = grid;
          ajoute(function (n) { return Grilles.page(section.theme || carnet.theme, grid, n); });
        });
      } else if (section.kind !== 'tirage') {
        ajoute(function (n) { return Ravitaillement.jeuPage(carnet, options, section, n); });
      } else {
        // L'étoile est toujours dans la grille qui précède le tirage (voir attachStar).
        ajoute(function (n) { return Ravitaillement.tiragePage(carnet, options, section, n, derniere.numero); });
      }
    });

    if (carnet.finalGrid) {
      ajoute(function (n) { return Grilles.page(carnet.theme, carnet.finalGrid, n, 'Dernière grille'); });
    }
    if (carnet.type !== 'starter') {
      ajoute(function (n) { return Arrivee.page(carnet, options, n); });
    }

    if (options.includeCorrections !== false) {
      pages = pages.concat(Corrections.pages(carnet, options, pages.length + 1, format === 'A4' ? 12 : 6));
      if (carnet.type !== 'starter') {
        pages = pages.concat(Ravitaillement.reponsesPages(carnet, options, pages.length + 1));
      }
    }
    // La quatrième de couverture doit tomber au dos du livret : les pages libres passent avant.
    if (format === 'A5-livret') {
      while ((pages.length + 1) % 4 !== 0) {
        ajoute(function (n) { return Notes.page(carnet, options, n); });
      }
    }
    pages.push(Couverture.dos(carnet));

    var body;

    if (format === 'A5-livret') {
      var sides = Imposition.impositionOrder(pages.length);
      body = sides
        .map(function (pair) {
          return (
            '<div class="sheet">' +
            '<div class="slot">' +
            pages[pair[0] - 1] +
            '</div>' +
            '<div class="slot">' +
            pages[pair[1] - 1] +
            '</div>' +
            '</div>'
          );
        })
        .join('\n');
    } else {
      body = pages.join('\n');
    }

    var formatClass =
      format === 'A4' ? 'format-a4' : format === 'A5' ? 'format-a5' : 'format-livret';
    var title = carnet.title + ' — ' + carnet.edition;

    return (
      '<!doctype html>\n' +
      '<html lang="fr">\n' +
      '<head>\n' +
      '<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta name="generator" content="Case Départ — automation">\n' +
      '<title>' +
      H.escapeHtml(title) +
      '</title>\n' +
      '<style>\n' +
      baseCss(format) +
      illustrationCss(carnet.theme) +
      '\n</style>\n' +
      '</head>\n' +
      '<body class="' +
      formatClass +
      '">\n' +
      body +
      '\n</body>\n</html>\n'
    );
  }

  return {
    FORMATS: FORMATS,
    buildHtml: buildHtml,
    baseCss: baseCss
  };
});
