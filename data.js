/* Zutaten und Rezepte. Hinweise zu Zutaten-Kennzeichen (Flags):
   m Fleisch, f Fisch, s Meeresfrüchte, d Milch/Laktose, e Ei, g Gluten, n Nüsse, a sonstiges Tierisches (z. B. Honig). */
const CATS = [
  ['obst', 'Obst & Gemüse'], ['kuehl', 'Kühlregal & Milchprodukte'], ['fleisch', 'Fleisch & Fisch'],
  ['brot', 'Brot & Backwaren'], ['trocken', 'Nudeln, Reis & Trockenware'], ['konserve', 'Konserven & Saucen'],
  ['gewuerz', 'Gewürze, Öl & Essig'], ['backen', 'Backen & Frühstück'], ['tiefk', 'Tiefkühl'], ['sonst', 'Sonstiges']
];

const ING_SRC = `
zwiebel|Zwiebeln|obst
knoblauch|Knoblauch|obst
kartoffeln|Kartoffeln|obst
möhren|Möhren|obst
paprika|Paprika|obst
zucchini|Zucchini|obst
aubergine|Aubergine|obst
tomaten|Tomaten|obst
cherrytomaten|Cherrytomaten|obst
gurke|Gurke|obst
champignons|Champignons|obst
spinat|Blattspinat|obst
brokkoli|Brokkoli|obst
lauch|Lauch|obst
sellerie|Staudensellerie|obst
kürbis|Hokkaido-Kürbis|obst
süßkartoffeln|Süßkartoffeln|obst
salat|Blattsalat|obst
rucola|Rucola|obst
zitrone|Zitronen|obst
limette|Limetten|obst
ingwer|Ingwer|obst
frühlingszwiebeln|Frühlingszwiebeln|obst
petersilie|Petersilie|obst
basilikum|Basilikum|obst
koriander|Koriander|obst
schnittlauch|Schnittlauch|obst
avocado|Avocado|obst
spargel|Weißer Spargel|obst
beeren|Beeren|obst
milch|Milch|kuehl|d
sahne|Sahne|kuehl|d
butter|Butter|kuehl|d
joghurt|Joghurt|kuehl|d
parmesan|Parmesan|kuehl|d
mozzarella|Mozzarella|kuehl|d
feta|Feta|kuehl|d
gorgonzola|Gorgonzola|kuehl|d
gouda|Gouda (gerieben)|kuehl|d
schmand|Schmand|kuehl|d
eier|Eier|kuehl|e
tofu|Tofu|kuehl
pesto|Pesto|kuehl|dn
hackfleisch|Hackfleisch (Rind)|fleisch|m
hähnchen|Hähnchenbrust|fleisch|m
speck|Speckwürfel|fleisch|m
schinken|Kochschinken|fleisch|m
gulasch|Rindergulasch|fleisch|m
schweineschnitzel|Schweineschnitzel|fleisch|m
lachs|Lachsfilet|fleisch|f
garnelen|Garnelen|fleisch|s
brot|Brot|brot|g
tortillas|Weizentortillas|brot|g
spaghetti|Spaghetti|trocken|g
penne|Penne|trocken|g
nudeln|Nudeln|trocken|g
gnocchi|Gnocchi|trocken|g
spätzle|Spätzle|trocken|ge
reisnudeln|Reisnudeln|trocken
reis|Reis|trocken
basmatireis|Basmatireis|trocken
risottoreis|Risottoreis|trocken
linsen_rot|Rote Linsen|trocken
linsen_braun|Braune Linsen|trocken
couscous|Couscous|trocken|g
haferflocken|Haferflocken|backen|g
mehl|Mehl|backen|g
semmelbrösel|Semmelbrösel|backen|g
zucker|Zucker|backen
honig|Honig|backen|a
pinienkerne|Pinienkerne|backen|n
walnüsse|Walnüsse|backen|n
erdnüsse|Erdnüsse|backen|n
sesam|Sesam|backen
tomaten_dose|Gehackte Tomaten (Dose)|konserve
tomatenmark|Tomatenmark|konserve
kichererbsen|Kichererbsen (Dose)|konserve
kidneybohnen|Kidneybohnen (Dose)|konserve
mais|Mais (Dose)|konserve
thunfisch|Thunfisch (Dose)|konserve|f
kokosmilch|Kokosmilch (Dose)|konserve
currypaste_rot|Rote Currypaste|konserve
sojasauce|Sojasauce|konserve|g
brühe|Gemüsebrühe|konserve
oliven|Oliven|konserve
erdnussbutter|Erdnussbutter|konserve|n
senf|Senf|konserve
salz|Salz|gewuerz
pfeffer|Pfeffer|gewuerz
öl|Pflanzenöl|gewuerz
olivenöl|Olivenöl|gewuerz
sesamöl|Sesamöl|gewuerz
essig|Essig|gewuerz
paprikapulver|Paprikapulver|gewuerz
kreuzkümmel|Kreuzkümmel|gewuerz
curry|Currypulver|gewuerz
garam_masala|Garam Masala|gewuerz
kurkuma|Kurkuma|gewuerz
oregano|Oregano|gewuerz
rosmarin|Rosmarin|gewuerz
muskat|Muskat|gewuerz
chiliflocken|Chiliflocken|gewuerz
lorbeer|Lorbeerblätter|gewuerz
erbsen|Erbsen (TK)|tiefk
`;

const ING = {};
ING_SRC.trim().split('\n').forEach(l => {
  const p = l.split('|');
  ING[p[0]] = { id: p[0], name: p[1], cat: p[2], flags: p[3] || '' };
});

/* Grundzutaten: zählen nicht für das Lernen und sind standardmäßig im Vorrat */
const BASICS = ['salz', 'pfeffer', 'öl', 'olivenöl', 'zucker', 'mehl', 'essig', 'senf', 'paprikapulver', 'kreuzkümmel',
  'curry', 'oregano', 'muskat', 'lorbeer', 'chiliflocken', 'rosmarin', 'garam_masala', 'kurkuma', 'sesamöl', 'brühe'];

/* Saison (Monate), nur für Bonus bei den Vorschlägen */
const SEASON = {
  spargel: [4, 5, 6], kürbis: [9, 10, 11, 12], tomaten: [6, 7, 8, 9], cherrytomaten: [6, 7, 8, 9], zucchini: [6, 7, 8, 9],
  aubergine: [7, 8, 9], beeren: [6, 7, 8], gurke: [5, 6, 7, 8, 9], paprika: [6, 7, 8, 9]
};

/* Rezepte: name|emoji|küche|art|minuten|portionen|schwierigkeit|tags|monate|zutaten|schritte
   Zutaten: "id menge einheit;…"   Schritte durch ^ getrennt */
const REC_SRC = `
Spaghetti Aglio e Olio|🍝|italienisch|main|20|2|1|pasta,schnell|-|spaghetti 200 g;knoblauch 4 Zehe;olivenöl 5 EL;chiliflocken 1 TL;petersilie 0.5 Bund;salz 1 Prise|Spaghetti in reichlich Salzwasser al dente kochen, eine Tasse Nudelwasser aufheben.^Knoblauch in dünne Scheiben schneiden und im Olivenöl bei niedriger Hitze goldgelb braten, Chiliflocken zugeben.^Nudeln mit einem Schluck Nudelwasser in die Pfanne geben, schwenken, gehackte Petersilie unterheben.
Spaghetti Carbonara|🍝|italienisch|main|25|2|2|pasta,herzhaft|-|spaghetti 200 g;speck 100 g;eier 2 Stk;parmesan 50 g;pfeffer 1 TL|Spaghetti in Salzwasser al dente kochen, Nudelwasser aufheben.^Speck in einer Pfanne ohne Fett knusprig braten.^Eier mit geriebenem Parmesan und reichlich Pfeffer verrühren.^Nudeln zum Speck geben, Pfanne vom Herd nehmen, Eiermischung mit etwas Nudelwasser schnell unterrühren, bis eine cremige Sauce entsteht.
Spaghetti Bolognese|🍝|italienisch|main|50|2|2|pasta,herzhaft,comfort|-|spaghetti 200 g;hackfleisch 250 g;zwiebel 1 Stk;möhren 1 Stk;knoblauch 2 Zehe;tomatenmark 2 EL;tomaten_dose 1 Dose;oregano 1 TL;olivenöl 2 EL;parmesan 30 g|Zwiebel, Möhre und Knoblauch fein würfeln und in Olivenöl anbraten.^Hackfleisch zugeben und krümelig braten, Tomatenmark kurz mitrösten.^Tomaten und Oregano zugeben, salzen, pfeffern und 25 Minuten köcheln lassen.^Spaghetti kochen, mit der Sauce mischen und mit Parmesan servieren.
Penne Arrabbiata|🌶️|italienisch|main|25|2|1|pasta,scharf,schnell|-|penne 200 g;knoblauch 3 Zehe;chiliflocken 1 TL;tomaten_dose 1 Dose;olivenöl 2 EL;basilikum 0.5 Bund|Penne nach Packungsangabe kochen.^Knoblauch in Olivenöl anbraten, Chiliflocken kurz mitbraten.^Tomaten zugeben und 10 Minuten einkochen, salzen.^Nudeln unter die Sauce mischen, mit Basilikum servieren.
Pesto-Pasta mit Cherrytomaten|🍝|italienisch|main|20|2|1|pasta,schnell|-|penne 200 g;pesto 4 EL;cherrytomaten 200 g;parmesan 30 g;pinienkerne 2 EL|Penne in Salzwasser kochen.^Cherrytomaten halbieren, Pinienkerne in einer trockenen Pfanne rösten.^Nudeln mit Pesto und Tomaten mischen, mit Parmesan und Pinienkernen bestreuen.
Spinat-Gorgonzola-Nudeln|🧀|italienisch|main|25|2|1|pasta,herzhaft|-|penne 200 g;spinat 200 g;gorgonzola 100 g;sahne 100 ml;walnüsse 30 g;zwiebel 1 Stk|Nudeln kochen.^Zwiebel würfeln und anschwitzen, Spinat zugeben und zusammenfallen lassen.^Sahne und Gorgonzola einrühren, schmelzen lassen, pfeffern.^Nudeln unterheben und mit gehackten Walnüssen servieren.
Ofengnocchi mit Tomate und Mozzarella|🍅|italienisch|main|35|2|1|ofen,comfort|-|gnocchi 500 g;cherrytomaten 250 g;mozzarella 125 g;knoblauch 2 Zehe;olivenöl 2 EL;basilikum 0.5 Bund;oregano 1 TL|Ofen auf 200 °C vorheizen.^Gnocchi, halbierte Tomaten, Knoblauch, Öl und Oregano in einer Form mischen, salzen und pfeffern.^20 Minuten backen, zerpflückten Mozzarella darüber geben und weitere 8 Minuten überbacken.^Mit Basilikum servieren.
Tomatensuppe|🍅|italienisch|soup|30|2|1|suppe,comfort|-|tomaten_dose 2 Dose;zwiebel 1 Stk;knoblauch 2 Zehe;brühe 300 ml;sahne 100 ml;olivenöl 1 EL;basilikum 0.5 Bund;brot 4 Scheibe|Zwiebel und Knoblauch in Olivenöl glasig dünsten.^Tomaten und Brühe zugeben, 15 Minuten köcheln.^Pürieren, Sahne einrühren, mit Salz, Pfeffer und Basilikum abschmecken.^Mit Brot servieren.
Minestrone|🥣|italienisch|soup|40|2|1|suppe,eintopf,leicht|-|möhren 2 Stk;sellerie 2 Stk;zucchini 1 Stk;kartoffeln 2 Stk;tomaten_dose 1 Dose;kidneybohnen 1 Dose;nudeln 80 g;zwiebel 1 Stk;brühe 750 ml;olivenöl 2 EL;basilikum 0.5 Bund|Zwiebel in Olivenöl andünsten, gewürfeltes Gemüse zugeben und kurz mitbraten.^Tomaten und Brühe zugeben, 15 Minuten köcheln.^Bohnen und Nudeln zugeben und weitere 10 Minuten garen.^Mit Basilikum, Salz und Pfeffer abschmecken.
Thunfisch-Pasta|🐟|italienisch|main|20|2|1|pasta,schnell|-|penne 200 g;thunfisch 1 Dose;tomaten_dose 1 Dose;zwiebel 1 Stk;knoblauch 1 Zehe;oliven 30 g;olivenöl 2 EL;chiliflocken 0.5 TL|Nudeln kochen.^Zwiebel und Knoblauch in Olivenöl anbraten, Tomaten und Chili zugeben, 8 Minuten köcheln.^Thunfisch und Oliven unterrühren, kurz erwärmen.^Mit den Nudeln mischen.
Kürbis-Risotto|🎃|italienisch|main|45|2|2|comfort,reis|9,10,11,12|risottoreis 180 g;kürbis 0.5 Stk;zwiebel 1 Stk;brühe 800 ml;parmesan 50 g;butter 20 g;olivenöl 1 EL|Kürbis in kleine Würfel schneiden, Zwiebel fein würfeln.^Zwiebel in Öl andünsten, Reis zugeben und glasig werden lassen.^Kürbis zugeben und nach und nach heiße Brühe angießen, dabei oft rühren, ca. 20 Minuten.^Butter und Parmesan einrühren, abschmecken.
Caprese mit Brot|🍅|italienisch|salad|10|2|1|schnell,leicht|-|tomaten 3 Stk;mozzarella 125 g;basilikum 1 Bund;olivenöl 2 EL;essig 1 EL;brot 4 Scheibe|Tomaten und Mozzarella in Scheiben schneiden und abwechselnd anrichten.^Mit Basilikum, Olivenöl, Essig, Salz und Pfeffer würzen.^Mit Brot servieren.
Kürbissuppe|🎃|deutsch|soup|35|2|1|suppe,comfort|9,10,11,12|kürbis 1 Stk;zwiebel 1 Stk;kartoffeln 1 Stk;ingwer 20 g;kokosmilch 0.5 Dose;brühe 500 ml;olivenöl 1 EL|Kürbis, Kartoffel und Zwiebel würfeln, in Öl anbraten.^Ingwer reiben, mit der Brühe zugeben und 20 Minuten weich kochen.^Pürieren, Kokosmilch einrühren, abschmecken.
Kartoffelsuppe|🥔|deutsch|soup|40|2|1|suppe,eintopf,comfort|-|kartoffeln 600 g;möhren 2 Stk;lauch 1 Stk;zwiebel 1 Stk;brühe 800 ml;speck 80 g;petersilie 0.5 Bund;muskat 1 Prise|Speck auslassen, Zwiebel zugeben und glasig braten.^Gewürfeltes Gemüse zugeben, mit Brühe auffüllen und 20 Minuten kochen.^Teilweise pürieren, mit Muskat, Salz und Pfeffer abschmecken, Petersilie darüber streuen.
Linseneintopf|🥘|deutsch|soup|45|2|1|eintopf,herzhaft|-|linsen_braun 200 g;möhren 2 Stk;kartoffeln 2 Stk;zwiebel 1 Stk;sellerie 2 Stk;lorbeer 1 Stk;essig 1 EL;brühe 800 ml|Zwiebel und gewürfeltes Gemüse kurz anbraten.^Linsen, Lorbeer und Brühe zugeben und etwa 30 Minuten köcheln.^Mit Essig, Salz und Pfeffer abschmecken.
Hühnersuppe|🍲|deutsch|soup|60|2|2|suppe,comfort|-|hähnchen 400 g;möhren 2 Stk;sellerie 2 Stk;lauch 1 Stk;zwiebel 1 Stk;nudeln 80 g;petersilie 0.5 Bund;brühe 1000 ml;lorbeer 1 Stk|Hähnchen mit Brühe und Lorbeer aufkochen und 20 Minuten leise köcheln.^Gemüse würfeln und zugeben, weitere 15 Minuten garen.^Fleisch herausnehmen, zerpflücken und mit den Nudeln in die Suppe geben, 8 Minuten garen.^Mit Petersilie, Salz und Pfeffer servieren.
Käsespätzle|🧀|deutsch|main|30|2|1|comfort,pfanne|-|spätzle 400 g;zwiebel 2 Stk;gouda 150 g;butter 20 g;schnittlauch 1 Bund;muskat 1 Prise|Zwiebeln in Ringe schneiden und in Butter langsam goldbraun braten.^Spätzle nach Packungsangabe zubereiten.^Spätzle lagenweise mit Käse in eine Pfanne geben und unter Rühren schmelzen lassen.^Mit Röstzwiebeln und Schnittlauch servieren.
Bratkartoffeln mit Spiegelei|🍳|deutsch|main|30|2|1|pfanne,comfort|-|kartoffeln 600 g;eier 4 Stk;zwiebel 1 Stk;öl 3 EL;petersilie 0.5 Bund;paprikapulver 1 TL|Kartoffeln kochen, abkühlen lassen und in Scheiben schneiden (oder gekochte vom Vortag nehmen).^In heißem Öl knusprig braten, Zwiebelwürfel zugeben.^Mit Salz, Pfeffer und Paprika würzen.^Spiegeleier braten und darauf servieren, Petersilie darüber.
Rindergulasch|🥘|deutsch|main|120|2|2|eintopf,herzhaft,comfort|-|gulasch 500 g;zwiebel 3 Stk;paprika 1 Stk;tomatenmark 2 EL;paprikapulver 2 EL;brühe 400 ml;kartoffeln 600 g;öl 2 EL;lorbeer 1 Stk|Fleisch in Öl scharf anbraten, herausnehmen.^Zwiebeln würfeln und goldbraun braten, Tomatenmark und Paprikapulver kurz mitrösten.^Fleisch, Brühe und Lorbeer zugeben und zugedeckt 80 Minuten schmoren.^Paprika und Kartoffelwürfel zugeben und 25 Minuten weitergaren.
Schnitzel mit Kartoffeln und Gurkensalat|🍖|deutsch|main|45|2|2|pfanne,comfort|-|schweineschnitzel 300 g;mehl 3 EL;eier 1 Stk;semmelbrösel 5 EL;kartoffeln 600 g;butter 30 g;gurke 1 Stk;essig 1 EL;öl 4 EL|Kartoffeln schälen und in Salzwasser kochen.^Schnitzel dünn klopfen, nacheinander in Mehl, verquirltem Ei und Semmelbröseln wenden.^In heißem Öl 3 Minuten pro Seite goldbraun braten.^Gurke hobeln, mit Essig, Öl, Salz und Pfeffer anmachen. Kartoffeln in Butter schwenken.
Brokkoli-Käse-Auflauf|🥦|deutsch|main|45|2|1|ofen,comfort|-|brokkoli 400 g;kartoffeln 400 g;sahne 150 ml;gouda 100 g;muskat 1 Prise;knoblauch 1 Zehe;butter 10 g|Ofen auf 200 °C vorheizen, Form mit Butter einfetten.^Kartoffeln in Scheiben schneiden und 8 Minuten vorkochen, Brokkoli in Röschen teilen.^Alles in die Form schichten, Sahne mit Knoblauch, Muskat, Salz und Pfeffer verrühren und darüber gießen.^Mit Käse bestreuen und 25 Minuten backen.
Spargel mit Kartoffeln und Schinken|🌱|deutsch|main|40|2|1|comfort|4,5,6|spargel 750 g;kartoffeln 600 g;schinken 150 g;butter 60 g;zitrone 0.5 Stk;petersilie 0.5 Bund|Spargel schälen, Enden abschneiden.^Kartoffeln schälen und kochen, Spargel in Salzwasser mit etwas Zitronensaft 12 Minuten garen.^Butter zerlassen.^Alles mit Schinken anrichten und mit Butter und Petersilie servieren.
Champignon-Rahm-Nudeln|🍄|deutsch|main|30|2|1|pasta,pfanne|-|nudeln 250 g;champignons 300 g;zwiebel 1 Stk;sahne 150 ml;petersilie 0.5 Bund;butter 20 g;knoblauch 1 Zehe|Nudeln kochen.^Pilze in Scheiben schneiden und in Butter kräftig anbraten, Zwiebel und Knoblauch zugeben.^Mit Sahne ablöschen und kurz einkochen, würzen.^Nudeln unterheben und mit Petersilie servieren.
Rote-Linsen-Dal|🍛|indisch|main|30|2|1|curry,reis,leicht|-|linsen_rot 200 g;zwiebel 1 Stk;knoblauch 2 Zehe;ingwer 15 g;kokosmilch 0.5 Dose;curry 2 TL;kurkuma 1 TL;tomaten_dose 0.5 Dose;basmatireis 150 g;koriander 0.5 Bund|Reis nach Packungsangabe kochen.^Zwiebel, Knoblauch und Ingwer anbraten, Gewürze kurz mitrösten.^Linsen, Tomaten, Kokosmilch und 400 ml Wasser zugeben, 15 Minuten köcheln.^Mit Salz abschmecken und mit Koriander über Reis servieren.
Kichererbsen-Spinat-Curry|🍛|indisch|main|30|2|1|curry,reis|-|kichererbsen 1 Dose;spinat 150 g;zwiebel 1 Stk;knoblauch 2 Zehe;ingwer 15 g;tomaten_dose 1 Dose;kokosmilch 0.5 Dose;garam_masala 2 TL;kreuzkümmel 1 TL;basmatireis 150 g|Reis kochen.^Zwiebel, Knoblauch und Ingwer anbraten, Gewürze zugeben.^Tomaten, Kokosmilch und abgetropfte Kichererbsen zugeben, 12 Minuten köcheln.^Spinat unterheben, bis er zusammenfällt, abschmecken.
Hähnchen-Tikka-Masala|🍛|indisch|main|45|2|2|curry,reis,herzhaft|-|hähnchen 400 g;joghurt 100 g;zwiebel 1 Stk;knoblauch 2 Zehe;ingwer 15 g;tomaten_dose 1 Dose;sahne 100 ml;garam_masala 2 TL;paprikapulver 1 TL;basmatireis 150 g|Hähnchen würfeln und in Joghurt mit der Hälfte der Gewürze 15 Minuten marinieren.^Reis kochen.^Hähnchen in einer Pfanne anbraten, herausnehmen. Zwiebel, Knoblauch und Ingwer anbraten, restliche Gewürze und Tomaten zugeben, 10 Minuten köcheln.^Sahne und Hähnchen zugeben, 8 Minuten ziehen lassen.
Rotes Thai-Curry mit Hähnchen|🍛|asiatisch|main|30|2|1|curry,reis,scharf|-|hähnchen 300 g;currypaste_rot 2 EL;kokosmilch 1 Dose;paprika 1 Stk;zucchini 1 Stk;basmatireis 150 g;limette 1 Stk;sojasauce 1 EL;öl 1 EL|Reis kochen.^Currypaste in Öl anrösten, Hähnchenstreifen zugeben und anbraten.^Kokosmilch angießen, Gemüse zugeben und 10 Minuten köcheln.^Mit Sojasauce und Limettensaft abschmecken.
Gebratener Reis mit Ei und Gemüse|🍚|asiatisch|main|25|2|1|reis,pfanne,schnell|-|reis 200 g;eier 2 Stk;erbsen 100 g;möhren 1 Stk;frühlingszwiebeln 3 Stk;sojasauce 3 EL;sesamöl 1 TL;öl 2 EL;knoblauch 2 Zehe|Reis am besten schon am Vortag kochen oder kalt verwenden.^Gemüse und Knoblauch in heißem Öl im Wok anbraten, Eier hineinrühren und stocken lassen.^Reis zugeben und unter Rühren kräftig braten, mit Sojasauce und Sesamöl würzen.^Mit Frühlingszwiebeln bestreuen.
Gemüse-Wok mit Reisnudeln|🥢|asiatisch|main|25|2|1|pfanne,schnell,leicht|-|reisnudeln 150 g;paprika 1 Stk;brokkoli 200 g;möhren 1 Stk;knoblauch 2 Zehe;ingwer 10 g;sojasauce 3 EL;sesamöl 1 TL;öl 2 EL;sesam 1 EL|Reisnudeln nach Packungsangabe einweichen oder kochen.^Gemüse in Streifen schneiden und im Wok mit Knoblauch und Ingwer 5 Minuten braten.^Nudeln und Sojasauce zugeben, schwenken, mit Sesamöl und Sesam abrunden.
Teriyaki-Lachs mit Reis|🍣|asiatisch|main|30|2|1|reis,leicht|-|lachs 300 g;sojasauce 3 EL;honig 1 EL;ingwer 10 g;knoblauch 1 Zehe;reis 150 g;brokkoli 200 g;sesam 1 EL|Reis kochen, Brokkoli dämpfen.^Sojasauce, Honig, geriebenen Ingwer und Knoblauch verrühren.^Lachs in einer Pfanne 3 Minuten pro Seite braten, Sauce zugeben und glasig einkochen.^Mit Sesam über Reis und Brokkoli servieren.
Erdnuss-Nudeln|🥜|asiatisch|main|20|2|1|pasta,schnell,pfanne|-|reisnudeln 200 g;erdnussbutter 3 EL;sojasauce 2 EL;limette 1 Stk;knoblauch 1 Zehe;ingwer 10 g;chiliflocken 0.5 TL;gurke 0.5 Stk;frühlingszwiebeln 2 Stk;erdnüsse 30 g|Nudeln kochen und abschrecken.^Erdnussbutter, Sojasauce, Limettensaft, Knoblauch, Ingwer, Chili und etwas warmes Wasser zu einer Sauce verrühren.^Nudeln mit Sauce, Gurkenstreifen und Frühlingszwiebeln mischen, mit gehackten Erdnüssen bestreuen.
Knuspriger Tofu mit Reis|🍚|asiatisch|main|30|2|1|reis,pfanne|-|tofu 250 g;mehl 1 EL;sojasauce 3 EL;reis 150 g;brokkoli 200 g;knoblauch 1 Zehe;ingwer 10 g;sesamöl 1 TL;öl 3 EL|Tofu pressen, würfeln und in Mehl wenden.^Reis kochen. Tofu in heißem Öl rundum knusprig braten.^Brokkoli kurz mitbraten, Knoblauch und Ingwer zugeben, mit Sojasauce und Sesamöl ablöschen.
Ramen-Style Nudelsuppe|🍜|asiatisch|soup|25|2|1|suppe,schnell|-|nudeln 150 g;brühe 700 ml;sojasauce 2 EL;eier 2 Stk;champignons 150 g;frühlingszwiebeln 2 Stk;ingwer 10 g;sesamöl 1 TL;spinat 50 g|Eier 7 Minuten kochen, abschrecken und schälen.^Brühe mit Sojasauce und Ingwer erhitzen, Pilze 5 Minuten mitkochen.^Nudeln separat garen und in Schalen verteilen, Spinat und Brühe darüber geben.^Mit halbierten Eiern, Frühlingszwiebeln und Sesamöl toppen.
Chili con Carne|🌶️|mexikanisch|main|50|2|1|eintopf,scharf,herzhaft|-|hackfleisch 300 g;kidneybohnen 1 Dose;mais 1 Dose;tomaten_dose 1 Dose;zwiebel 1 Stk;paprika 1 Stk;knoblauch 2 Zehe;tomatenmark 1 EL;kreuzkümmel 1 TL;paprikapulver 1 TL;chiliflocken 0.5 TL;öl 1 EL|Zwiebel und Knoblauch anbraten, Hackfleisch krümelig braten.^Tomatenmark und Gewürze kurz mitrösten.^Tomaten, Paprikawürfel, Bohnen und Mais zugeben, 30 Minuten köcheln.^Mit Salz abschmecken.
Veggie-Bohnen-Chili|🌶️|mexikanisch|main|40|2|1|eintopf,scharf,leicht|-|kidneybohnen 1 Dose;mais 1 Dose;tomaten_dose 1 Dose;paprika 1 Stk;zwiebel 1 Stk;knoblauch 2 Zehe;süßkartoffeln 1 Stk;tomatenmark 1 EL;kreuzkümmel 1 TL;paprikapulver 1 TL;öl 1 EL|Zwiebel, Knoblauch und Süßkartoffelwürfel anbraten.^Tomatenmark und Gewürze zugeben.^Tomaten, Paprika, Bohnen, Mais und 100 ml Wasser zugeben, 25 Minuten köcheln.
Quesadillas mit Bohnen und Käse|🧀|mexikanisch|main|20|2|1|pfanne,schnell|-|tortillas 4 Stk;kidneybohnen 0.5 Dose;mais 0.5 Dose;gouda 120 g;paprika 1 Stk;frühlingszwiebeln 2 Stk;schmand 2 EL|Paprika würfeln und mit Bohnen und Mais mischen.^Tortilla mit Füllung und Käse belegen, zweite Tortilla darauf legen.^In einer Pfanne ohne Fett von beiden Seiten goldbraun braten, schneiden und mit Schmand servieren.
Hack-Tacos|🌮|mexikanisch|main|30|2|1|herzhaft|-|tortillas 6 Stk;hackfleisch 250 g;paprikapulver 1 TL;kreuzkümmel 1 TL;tomaten 2 Stk;salat 0.5 Stk;avocado 1 Stk;schmand 3 EL;gouda 50 g;zwiebel 1 Stk;limette 1 Stk|Hackfleisch mit Zwiebel anbraten und mit Gewürzen, Salz und etwas Limettensaft abschmecken.^Tomaten würfeln, Salat schneiden, Avocado zerdrücken.^Tortillas kurz erwärmen und mit allem füllen.
Burrito-Bowl|🥗|mexikanisch|main|30|2|1|reis,bowl,leicht|-|reis 150 g;kidneybohnen 1 Dose;mais 1 Dose;avocado 1 Stk;tomaten 2 Stk;limette 1 Stk;koriander 0.5 Bund;schmand 3 EL|Reis kochen.^Bohnen und Mais kurz erwärmen.^Tomaten würfeln, Avocado schneiden.^Alles in Schalen anrichten, mit Limettensaft, Koriander und Schmand abschließen.
Gefüllte Süßkartoffeln mit Bohnen|🍠|mexikanisch|main|45|2|1|ofen,leicht|-|süßkartoffeln 2 Stk;kidneybohnen 0.5 Dose;mais 0.5 Dose;schmand 3 EL;gouda 50 g;paprikapulver 1 TL;limette 1 Stk|Süßkartoffeln einstechen und bei 200 °C etwa 35 Minuten backen.^Bohnen und Mais mit Paprikapulver erwärmen.^Kartoffeln aufschneiden, füllen, mit Käse überbacken und mit Schmand und Limette servieren.
Wraps mit Hähnchen und Salat|🌯|international|main|20|2|1|schnell,pfanne|-|tortillas 4 Stk;hähnchen 250 g;salat 0.5 Stk;gurke 0.5 Stk;tomaten 2 Stk;joghurt 100 g;paprikapulver 1 TL;öl 1 EL|Hähnchen in Streifen schneiden, mit Paprikapulver würzen und in Öl braten.^Joghurt mit Salz und Pfeffer anrühren.^Tortillas mit Salat, Gemüse, Hähnchen und Joghurtsauce füllen und einrollen.
Shakshuka|🍳|orientalisch|main|30|2|1|pfanne,herzhaft|-|eier 4 Stk;tomaten_dose 1 Dose;paprika 1 Stk;zwiebel 1 Stk;knoblauch 2 Zehe;kreuzkümmel 1 TL;paprikapulver 1 TL;feta 60 g;petersilie 0.5 Bund;brot 4 Scheibe;olivenöl 2 EL|Zwiebel, Paprika und Knoblauch in Olivenöl anbraten, Gewürze zugeben.^Tomaten zugeben und 10 Minuten einkochen.^Mulden formen, Eier hineingleiten lassen, zugedeckt 6–8 Minuten stocken lassen.^Mit Feta und Petersilie bestreuen, Brot dazu.
Couscous-Salat mit Feta|🥗|orientalisch|salad|20|2|1|schnell,leicht|-|couscous 150 g;gurke 1 Stk;tomaten 2 Stk;feta 100 g;kichererbsen 0.5 Dose;zitrone 1 Stk;olivenöl 3 EL;petersilie 0.5 Bund|Couscous mit heißem Wasser (gleiche Menge) übergießen und 5 Minuten quellen lassen.^Gemüse würfeln, Kichererbsen abtropfen.^Alles mit Zitronensaft, Olivenöl, Salz und Pfeffer mischen, Feta darüber krümeln.
Griechischer Salat mit Brot|🥗|griechisch|salad|15|2|1|schnell,leicht|-|gurke 1 Stk;tomaten 3 Stk;paprika 1 Stk;zwiebel 1 Stk;feta 150 g;oliven 50 g;olivenöl 3 EL;oregano 1 TL;essig 1 EL;brot 4 Scheibe|Gemüse in grobe Stücke schneiden, Zwiebel in Ringe.^Mit Oliven mischen, mit Öl, Essig, Oregano, Salz und Pfeffer anmachen.^Feta darauflegen und mit Brot servieren.
Hähnchen-Gyros-Pfanne|🍗|griechisch|main|30|2|1|pfanne,herzhaft|-|hähnchen 400 g;zwiebel 1 Stk;paprika 1 Stk;paprikapulver 2 TL;oregano 1 TL;knoblauch 2 Zehe;joghurt 150 g;gurke 0.5 Stk;reis 150 g;öl 2 EL|Reis kochen.^Hähnchen in Streifen mit Paprikapulver, Oregano und Knoblauch würzen und in Öl braten, Zwiebel und Paprika zugeben.^Joghurt mit geriebener Gurke, Salz und Knoblauch zu Tzatziki verrühren und dazu servieren.
Ofengemüse mit Feta|🍅|mediterran|main|40|2|1|ofen,leicht|-|zucchini 1 Stk;paprika 2 Stk;aubergine 1 Stk;cherrytomaten 200 g;zwiebel 1 Stk;feta 150 g;olivenöl 3 EL;oregano 1 TL;knoblauch 2 Zehe;brot 4 Scheibe|Ofen auf 200 °C vorheizen.^Gemüse in grobe Stücke schneiden, mit Öl, Oregano, Salz und Pfeffer mischen und auf einem Blech 25 Minuten backen.^Feta darauf legen und 8 Minuten weiterbacken. Mit Brot servieren.
Hähnchen mit Ofenkartoffeln|🍗|mediterran|main|50|2|1|ofen,herzhaft|-|hähnchen 400 g;kartoffeln 600 g;möhren 2 Stk;rosmarin 1 TL;knoblauch 3 Zehe;olivenöl 3 EL;zitrone 0.5 Stk|Ofen auf 200 °C vorheizen.^Kartoffeln und Möhren in Stücke schneiden, mit Öl, Rosmarin, Knoblauch, Salz und Pfeffer mischen.^Hähnchen darauflegen und 35 Minuten backen, mit Zitronensaft beträufeln.
Lachs aus dem Ofen mit Kartoffeln|🐟|international|main|35|2|1|ofen,leicht|-|lachs 300 g;kartoffeln 500 g;brokkoli 300 g;zitrone 1 Stk;olivenöl 2 EL;petersilie 0.5 Bund|Ofen auf 200 °C vorheizen, Kartoffelspalten mit Öl und Salz 15 Minuten backen.^Brokkoli und Lachs auf das Blech geben, mit Zitrone und Öl beträufeln, 12 Minuten backen.^Mit Petersilie servieren.
Garnelen-Knoblauch-Pfanne|🦐|mediterran|main|20|2|1|pfanne,schnell|-|garnelen 250 g;knoblauch 4 Zehe;chiliflocken 0.5 TL;olivenöl 3 EL;zitrone 1 Stk;petersilie 0.5 Bund;brot 4 Scheibe|Knoblauch in Scheiben in Olivenöl bei mittlerer Hitze anbraten, Chili zugeben.^Garnelen zugeben und 3 Minuten pro Seite braten.^Mit Zitronensaft und Petersilie abschmecken, mit Brot servieren.
Frittata mit Gemüse|🍳|mediterran|main|25|2|1|pfanne,leicht|-|eier 6 Stk;zucchini 1 Stk;paprika 1 Stk;zwiebel 1 Stk;feta 80 g;olivenöl 2 EL;schnittlauch 1 Bund|Gemüse klein würfeln und in Olivenöl 6 Minuten anbraten.^Eier verquirlen, würzen, über das Gemüse gießen und Feta darüber krümeln.^Zugedeckt bei kleiner Hitze 10 Minuten stocken lassen, mit Schnittlauch servieren.
Bowl mit Süßkartoffel und Kichererbsen|🍠|international|main|40|2|1|bowl,ofen,leicht|-|süßkartoffeln 2 Stk;kichererbsen 1 Dose;spinat 100 g;avocado 1 Stk;paprikapulver 1 TL;kreuzkümmel 1 TL;olivenöl 2 EL;zitrone 1 Stk|Süßkartoffeln würfeln, mit Kichererbsen, Öl und Gewürzen mischen und 25 Minuten bei 200 °C backen.^Spinat und Avocado anrichten, das Ofengemüse darauf geben.^Mit Zitronensaft, Salz und Pfeffer abschmecken.
Pfannkuchen mit Beeren|🥞|deutsch|breakfast|20|2|1|pfanne,süß|-|mehl 150 g;milch 300 ml;eier 2 Stk;butter 20 g;zucker 1 EL;beeren 150 g|Mehl, Milch, Eier und Zucker zu einem glatten Teig verrühren, 10 Minuten quellen lassen.^Butter in einer Pfanne erhitzen, dünn Teig eingießen und von beiden Seiten goldbraun backen.^Mit Beeren servieren.
Overnight Oats|🥣|international|breakfast|5|2|1|schnell,süß|-|haferflocken 100 g;joghurt 150 g;milch 150 ml;beeren 100 g;honig 1 EL;walnüsse 20 g|Haferflocken, Joghurt und Milch verrühren und über Nacht in den Kühlschrank stellen.^Morgens mit Beeren, Honig und Walnüssen toppen.
Rührei mit Tomate und Brot|🍳|international|breakfast|10|2|1|schnell,pfanne|-|eier 4 Stk;cherrytomaten 100 g;schnittlauch 1 Bund;brot 4 Scheibe;butter 10 g|Eier verquirlen, salzen und pfeffern.^Tomaten halbieren und in Butter kurz anbraten, Eier zugeben und unter Rühren stocken lassen.^Mit Schnittlauch auf Brot servieren.
Avocado-Brot mit Ei|🥑|international|breakfast|10|2|1|schnell|-|brot 4 Scheibe;avocado 1 Stk;eier 2 Stk;zitrone 0.5 Stk;chiliflocken 0.5 TL|Eier 7 Minuten kochen.^Avocado mit Zitronensaft, Salz und Pfeffer zerdrücken und auf das Brot streichen.^Eier in Scheiben darauflegen, mit Chiliflocken bestreuen.
`;

const RECIPES = [];
REC_SRC.trim().split('\n').forEach((line, i) => {
  const f = line.split('|');
  const ing = f[9].split(';').map(s => {
    const p = s.trim().split(' ');
    return { id: p[0], amount: parseFloat(p[1]), unit: p.slice(2).join(' ') };
  });
  const tags = f[7] ? f[7].split(',') : [];
  const minutes = parseInt(f[4], 10);
  if (minutes <= 25 && tags.indexOf('schnell') < 0) tags.push('schnell');
  RECIPES.push({
    id: 'r' + (i + 1), name: f[0], emoji: f[1], cuisine: f[2], meal: f[3], minutes, servings: parseInt(f[5], 10),
    level: parseInt(f[6], 10), tags, months: f[8] === '-' ? null : f[8].split(',').map(Number),
    ing, steps: f[10].split('^'), custom: false
  });
});
