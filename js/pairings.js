/* "Passt dazu": Ergänzungen, die zum Rezept passen (Beilage, Fleisch für vegetarische Gerichte, Brot zur Suppe …).
   Feste Regeln, keine KI: Was schon im Rezept steckt, wird nicht vorgeschlagen. */
(function () {
  'use strict';
  const MEAT = /hähnchen|hühnchen|huhn|hühner(?!ei)|chicken|pute|rind|kalb|schwein|hack|speck|schinken|bacon|wurst|würstchen|würste|wiener|salami|chorizo|lamm|gyros|kassler|kasseler|frikadell|steak|schnitzel|geflügel|leberkäse|pancetta|guanciale|prosciutto|mortadella|lyoner|fleischwurst|leberwurst|krakauer|cabanossi|hackbällchen|kıyma|döner|pulled/i;
  const FISH = /lachs|thunfisch|fisch|garnele|shrimp|scampi|forelle|kabeljau|seelachs|muschel|krabbe|sardelle/i;
  const STARCH = /nudel|pasta|spaghetti|penne|fusilli|tagliatelle|lasagne|makkaroni|gnocchi|spätzle|knödel|klöße|reis\b|reisnudel|risotto|kartoffel|pommes|couscous|bulgur|quinoa|polenta|tortilla|wraps?\b|brot\b|brötchen|baguette|pizzateig|blätterteig|hefeteig|toast|mehl\b|teig\b|quiche|flammkuchen|pizza|tarte|pfannkuchen|waffel/i;
  const ASIAN = /sojasauce|sojasoße|kokosmilch|curry|ingwer|sesamöl|teriyaki|wok|reisnudel|mie-?nudel|erdnuss/i;
  const SAUCY = /soße|sauce|sahne|schmand|brühe|fond|rahm|gulasch|geschnetzeltes|ragout|schmor/i;
  const SWEET = /zucker|honig|ahornsirup|agavendicksaft|zimt|vanille|schoko|kakao|banane|apfel|äpfel|beere|datteln|marmelade|pudding/i;
  const SAVORY = /zwiebel|knoblauch|brühe|pfeffer|paprikapulver|senf|sojasauce|käse|schinken|speck|tomate|avocado|lauch|spinat/i;
  const CRUMB = /schnitzel|frikadell|bulette|cordon|nuggets|paniert/i;

  // Vorschlag nur, wenn er nicht schon im Rezept steckt
  const pick = (have, list, n) => [...new Set(list.filter(([re]) => !re.test(have)).map(x => x[1]))].slice(0, n || 3);
  const BREAKFAST_SWEET = [[/beere|erdbeer|himbeer|heidelbeer|blaubeer/i, 'frische Beeren'], [/nuss|nüsse|mandel/i, 'gehackte Nüsse'], [/joghurt|skyr|quark/i, 'Joghurt']];
  const BREAKFAST_SAVORY = [[/quark|frischkäse/i, 'Kräuterquark'], [/tomate/i, 'Tomaten'], [/schinken/i, 'Schinken'], [/ei\b|eier/i, 'Spiegelei']];

  function suggest(r) {
    const title = String(r.title || '');
    const ing = (r.ingredients || []).join(' ');
    const all = title + ' ' + ing + ' ' + (r.steps || []).join(' ');
    const have = title + ' ' + ing;
    let course = r.course || '';
    // Haferflocken-Gerichte und süße "Hauptgerichte" (z. B. süßer Auflauf) bekommen Frühstücks-Ideen
    if (/porridge|oats|müsli|granola|haferbrei|chiapudding/i.test(title)) course = 'Frühstück';
    else if (course === 'Hauptgericht' && SWEET.test(have) && !SAVORY.test(have) && !MEAT.test(have)) course = 'Frühstück';
    const meat = MEAT.test(have), fish = FISH.test(have), starch = STARCH.test(have);
    if (course === 'Suppe' || /suppe|eintopf/i.test(title)) {
      return pick(have, [[/brot|baguette|brötchen/i, 'frisches Brot']].concat(meat || fish ? [[/crouton/i, 'Croutons']] : [[/wiener|würstchen/i, 'Wiener Würstchen'], [/speck|schinken/i, 'Speckwürfel']]).concat([[/crouton/i, 'Croutons']]));
    }
    if (course === 'Salat' || /salat/i.test(title)) {
      if (/kartoffelsalat|nudelsalat|reissalat/i.test(title)) return pick(have, [[/wiener|würstchen/i, 'Wiener Würstchen'], [/frikadell/i, 'Frikadellen'], [/schnitzel/i, 'Schnitzel']]);
      return meat || fish ? pick(have, [[/baguette|brot/i, 'Baguette'], [/feta/i, 'Feta']], 2)
        : pick(have, [[/hähnchen/i, 'gebratene Hähnchenstreifen'], [/feta|käse/i, 'Feta'], [/crouton|brot/i, 'Croutons']]);
    }
    if (course === 'Beilage') return pick(have, [[/frikadell/i, 'Frikadellen'], [/schnitzel/i, 'Schnitzel'], [/wiener|würstchen|bratwurst/i, 'Bratwurst']]);
    if (course === 'Frühstück') return pick(have, SWEET.test(have) && !SAVORY.test(have) ? BREAKFAST_SWEET : SAVORY.test(have) ? BREAKFAST_SAVORY : BREAKFAST_SWEET);
    if (course === 'Dessert') return pick(have, [[/eis\b|vanilleeis/i, 'Vanilleeis'], [/sahne/i, 'geschlagene Sahne'], [/beere/i, 'frische Beeren']]);
    if (course === 'Gebäck') return /brot|brötchen|baguette|focaccia|ciabatta|stangen|brezel|laugen|zopf/i.test(title)
      ? pick(have, [[/butter/i, 'Butter'], [/quark|frischkäse/i, 'Kräuterquark']], 2)
      : /keks|plätzchen|cookie|crossies|makronen|taler|lebkuchen/i.test(title) ? ['Kaffee', 'Kakao']
      : pick(have, [[/sahne/i, 'Schlagsahne'], [/eis\b/i, 'Vanilleeis']], 2);
    if (course === 'Sauce & Dip') {
      if (SWEET.test(have) && !SAVORY.test(have)) return ['Rote Grütze', 'Apfelstrudel', 'Dampfnudeln'];
      if (/dip|hummus|guacamole|tzatziki|aioli|salsa|aufstrich|creme/i.test(title)) return pick(have, [[/karotte|gurke|paprika/i, 'Gemüsesticks'], [/nachos|chips/i, 'Nachos'], [/baguette|brot/i, 'Baguette']]);
      if (/pesto/i.test(title)) return ['Nudeln', 'Bruschetta'];
      return ['Kartoffeln', 'Knödel', 'Nudeln'];
    }
    if (course === 'Getränk' || course === 'Snack') return [];
    // Hauptgerichte (und alles andere)
    const out = [];
    // Vegetarisch: etwas Herzhaftes zum Dazugeben
    if (!meat && !fish) out.push(...pick(have, ASIAN.test(all)
      ? [[/hähnchen/i, 'Hähnchenstreifen'], [/garnele/i, 'Garnelen'], [/ei\b|eier/i, 'Spiegelei']]
      : [[/schinken|speck/i, 'Schinkenwürfel'], [/wiener|würstchen/i, 'angebratene Wiener'], [/hähnchen/i, 'Hähnchenstreifen']]));
    // Ohne Sättigungsbeilage: passende Beilage
    if (!starch) {
      const sides = ASIAN.test(all) ? [[/reis/i, 'Reis'], [/naan|fladenbrot/i, 'Naan-Brot']]
        : CRUMB.test(all) ? [[/kartoffelsalat/i, 'Kartoffelsalat'], [/bratkartoffel/i, 'Bratkartoffeln'], [/pommes/i, 'Pommes']]
        : /gulasch|rouladen?|schmor/i.test(all) || /braten\b/i.test(title) ? [[/spätzle/i, 'Spätzle'], [/knödel|klöße/i, 'Knödel'], [/kartoffel/i, 'Salzkartoffeln']]
        : fish ? [[/kartoffel/i, 'Salzkartoffeln'], [/reis/i, 'Reis']]
        : SAUCY.test(all) ? [[/nudel|pasta/i, 'Nudeln'], [/reis/i, 'Reis'], [/kartoffel/i, 'Kartoffeln']]
        : [[/kartoffel/i, 'Kartoffeln'], [/reis/i, 'Reis'], [/brot|baguette/i, 'Baguette']];
      out.push(...pick(have, sides, out.length ? 2 : 3));
    }
    // Etwas Frisches, wenn noch Platz ist
    if (out.length < 3 && !/salat/i.test(have)) out.push('grüner Salat');
    return out.slice(0, 3);
  }

  // Kurze Anleitung zu jeder Idee (erscheint beim Antippen, wenn es kein eigenes Rezept dazu gibt)
  const TIPS = {
    'frisches Brot': 'Brot oder Brötchen beim Bäcker holen. Aufbacken: 5 Min. bei 200 °C im Ofen.',
    'Croutons': '2 Scheiben Brot würfeln, in 2 EL Öl oder Butter bei mittlerer Hitze ca. 5 Min. goldbraun rösten, leicht salzen. Erst kurz vor dem Essen auf die Suppe geben.',
    'Wiener Würstchen': 'Würstchen ca. 5 Min. in heißem, nicht kochendem Wasser ziehen lassen (sonst platzen sie).',
    'Speckwürfel': 'Speckwürfel ohne Öl in der Pfanne ca. 5 Min. knusprig braten. Auf Küchenpapier abtropfen lassen und darüberstreuen.',
    'Frikadellen': '500 g Hackfleisch, 1 Ei, 1 eingeweichtes Brötchen, 1 gehackte Zwiebel, Salz, Pfeffer und Senf verkneten. Flache Bällchen formen und in Öl je Seite ca. 5 Min. braten.',
    'Schnitzel': 'Schnitzel flach klopfen, salzen. Erst in Mehl, dann in verquirltem Ei, dann in Paniermehl wenden. In reichlich Öl je Seite ca. 3 Min. goldbraun braten.',
    'Bratwurst': 'Bratwurst in etwas Öl bei mittlerer Hitze ca. 10 Min. rundum braten, öfter wenden.',
    'Baguette': 'Baguette aufbacken: 5 Min. bei 200 °C im Ofen. In Scheiben schneiden und dazu reichen.',
    'Feta': 'Feta zerbröseln und darüberstreuen.',
    'gebratene Hähnchenstreifen': 'Hähnchenbrust in Streifen schneiden, salzen und pfeffern. In etwas Öl bei starker Hitze ca. 5–6 Min. rundum braten, bis innen nichts mehr rosa ist.',
    'Hähnchenstreifen': 'Hähnchenbrust in Streifen schneiden, salzen und pfeffern. In etwas Öl bei starker Hitze ca. 5–6 Min. rundum braten, bis innen nichts mehr rosa ist.',
    'frische Beeren': 'Beeren kurz abbrausen und abtropfen lassen. Tiefgekühlte bei Zimmertemperatur ca. 30 Min. auftauen lassen. Darübergeben.',
    'gehackte Nüsse': 'Eine Handvoll Nüsse grob hacken und ohne Öl in der Pfanne ca. 3 Min. rösten, bis sie duften. Darüberstreuen.',
    'Joghurt': 'Einen Klecks Naturjoghurt daraufgeben, nach Wunsch mit etwas Honig.',
    'Kräuterquark': '250 g Quark mit 2–3 EL Milch glatt rühren. 2 EL gehackte Kräuter (z. B. Schnittlauch, TK-Kräuter), Salz und Pfeffer unterrühren.',
    'Tomaten': 'Tomaten waschen, in Scheiben schneiden, leicht salzen und pfeffern.',
    'Schinken': 'Gekochten Schinken in Scheiben dazulegen.',
    'Spiegelei': 'Etwas Butter oder Öl in der Pfanne erhitzen, Ei hineinschlagen und bei mittlerer Hitze ca. 4 Min. braten, bis das Eiweiß fest ist. Salzen.',
    'Vanilleeis': 'Eis ca. 5 Min. vorher aus dem Gefrierfach nehmen, dann lässt es sich leichter portionieren. Eine Kugel dazugeben.',
    'geschlagene Sahne': '200 ml gut gekühlte Sahne mit 1 Päckchen Vanillezucker mit dem Mixer ca. 3 Min. steif schlagen. Nicht zu lange, sonst wird Butter daraus. Kurz vor dem Essen daraufgeben.',
    'Schlagsahne': '200 ml gut gekühlte Sahne mit 1 Päckchen Vanillezucker mit dem Mixer ca. 3 Min. steif schlagen. Nicht zu lange, sonst wird Butter daraus.',
    'Butter': 'Butter ca. 15 Min. vorher aus dem Kühlschrank nehmen, dann lässt sie sich gut streichen.',
    'Kaffee': 'Frisch gebrühter Kaffee passt gut zu Gebäck.',
    'Kakao': 'Milch erwärmen (nicht kochen), 1–2 TL Kakaopulver je Tasse einrühren.',
    'Rote Grütze': 'Fertig im Kühlregal. Selbst gemacht: 500 g gemischte Beeren mit 50 g Zucker aufkochen, 2 EL Speisestärke in etwas Wasser anrühren, einrühren, kurz aufkochen und abkühlen lassen.',
    'Apfelstrudel': 'Am einfachsten fertig aus dem Tiefkühlregal: nach Packungsangabe ca. 40 Min. backen und warm servieren.',
    'Dampfnudeln': 'Gibt es fertig im Kühlregal. Nach Packungsangabe im Topf mit Deckel garen, warm servieren.',
    'Gemüsesticks': 'Karotten, Gurke und Paprika waschen, schälen wo nötig und in fingerlange Stifte schneiden.',
    'Nachos': 'Nachos aus der Tüte. Mit geriebenem Käse bestreut ca. 5 Min. bei 200 °C überbacken, wenn man mag.',
    'Nudeln': 'Reichlich Wasser mit Salz aufkochen, Nudeln nach Packungsangabe (meist 8–10 Min.) kochen, abgießen. Pro Person ca. 100–125 g.',
    'Bruschetta': 'Baguette in Scheiben rösten, mit Knoblauch einreiben. Gewürfelte Tomaten mit Olivenöl, Salz und Basilikum mischen und daraufgeben.',
    'Kartoffeln': 'Kartoffeln schälen, halbieren und in Salzwasser ca. 20 Min. kochen, bis ein Messer leicht hineingleitet. Pro Person ca. 200 g.',
    'Salzkartoffeln': 'Kartoffeln schälen, halbieren und in Salzwasser ca. 20 Min. kochen, bis ein Messer leicht hineingleitet. Pro Person ca. 200 g.',
    'Knödel': 'Am einfachsten fertige Knödel (Kochbeutel oder Kühlregal). In leicht siedendem Salzwasser nach Packungsangabe ca. 15–20 Min. ziehen lassen, nicht sprudelnd kochen.',
    'Spätzle': 'Fertige Spätzle aus dem Kühlregal in etwas Butter ca. 5 Min. in der Pfanne schwenken.',
    'Schinkenwürfel': 'Schinkenwürfel ohne Öl in der Pfanne ca. 4 Min. anbraten und unterheben oder darüberstreuen.',
    'angebratene Wiener': 'Wiener in Scheiben schneiden und in etwas Öl ca. 4 Min. braten, bis sie leicht braun sind.',
    'Garnelen': 'Aufgetaute Garnelen trocken tupfen, in etwas Öl mit Knoblauch ca. 3 Min. braten, bis sie rosa sind. Salzen.',
    'Reis': 'Reis mit der doppelten Menge Wasser und etwas Salz aufkochen, dann zugedeckt bei kleinster Hitze ca. 15 Min. quellen lassen. Pro Person ca. 75 g.',
    'Naan-Brot': 'Fertiges Naan-Brot ohne Öl in der Pfanne je Seite ca. 1 Min. erwärmen.',
    'Kartoffelsalat': 'Fertig aus dem Kühlregal. Selbst gemacht: 1 kg gekochte Kartoffeln in Scheiben, mit 250 ml warmer Brühe, 1 gehackten Zwiebel, 3 EL Essig, 3 EL Öl, Salz und Pfeffer mischen, 30 Min. ziehen lassen.',
    'Bratkartoffeln': 'Gekochte Kartoffeln vom Vortag in Scheiben schneiden. In reichlich Öl ca. 15 Min. braten, erst wenden, wenn sie unten braun sind. Zum Schluss Zwiebeln dazu, salzen.',
    'Pommes': 'TK-Pommes auf einem Blech mit Backpapier verteilen und nach Packungsangabe ca. 20 Min. bei 220 °C backen (Heißluftfritteuse: ca. 15 Min., 200 °C). Salzen.',
    'grüner Salat': 'Salat waschen, trocken schleudern, zupfen. Dressing: 3 EL Öl, 2 EL Essig, 1 TL Senf, 1 Prise Zucker, Salz und Pfeffer verrühren. Erst kurz vor dem Essen mischen.'
  };

  window.RecipePairings = { suggest, tip: idea => TIPS[idea] || '' };
})();
