/* Zutaten und Rezepte. Hinweise zu Zutaten-Kennzeichen (Flags):
   m Fleisch, f Fisch, s Meeresfrüchte, d Milch/Laktose, e Ei, g Gluten, n Nüsse, a sonstiges Tierisches (z. B. Honig). */
const CATS = [
  ['obst', 'Obst & Gemüse'], ['kuehl', 'Kühlregal & Milchprodukte'], ['fleisch', 'Fleisch & Fisch'],
  ['brot', 'Brot & Backwaren'], ['trocken', 'Nudeln, Reis & Trockenware'], ['konserve', 'Konserven & Saucen'],
  ['gewuerz', 'Gewürze, Öl & Essig'], ['backen', 'Backen & Frühstück'], ['snacks', 'Süßes & Snacks'], ['getraenke', 'Getränke'],
  ['tiefk', 'Tiefkühl'], ['haushalt', 'Drogerie & Haushalt'], ['sonst', 'Sonstiges']
];

/* Stichwörter, um selbst eingetragene Dinge einer Abteilung zuzuordnen (Wortteile, klein geschrieben) */
const CAT_WORDS = [
  ['haushalt', 'klopapier toilettenpapier küchenrolle küchenpapier taschentü spülmittel spültabs tabs waschmittel weichspüler müllbeutel müllsäcke müllsack alufolie frischhaltefolie gefrierbeutel schwamm seife shampoo spülung duschgel zahnpasta zahnbürste zahnseide deo rasier windel feuchttücher batterie putzmittel reiniger entkalker kerze servietten wattepads wattestäbchen binden tampons pflaster sonnencreme handcreme bodylotion'],
  ['getraenke', 'wasser sprudel schorle saft limo cola fanta sprite bier wein sekt prosecco eistee energy smoothie mate'],
  ['tiefk', 'tk tiefkühl pizza pommes eis fischstäbchen kroketten'],
  ['snacks', 'chips schoko keks gummibär bonbon riegel popcorn salzstangen nüsse cracker lakritz praline'],
  ['backen', 'kaffee tee müsli cornflakes marmelade konfitüre honig nutella hefe zucker mehl kakao backpapier'],
  ['brot', 'brot brötchen semmel toast baguette croissant brezel laugen kuchen wraps'],
  ['kuehl', 'milch käse joghurt jogurt quark sahne butter margarine skyr kefir buttermilch ei eier aufstrich hummus'],
  ['fleisch', 'fleisch hähnchen huhn pute rind schwein lamm hack wurst salami schinken aufschnitt fisch lachs forelle'],
  ['obst', 'obst gemüse salat apfel äpfel birne traube kiwi pfirsich nektarine pflaume melone erdbeer himbeer heidelbeer blaubeer banane zitrone orange mandarine clementine pilz spinat kohl möhre karotte rübe sellerie spargel bohnen kräuter lauch'],
  ['trocken', 'nudel pasta reis linsen getreide'],
  ['konserve', 'dose soße sauce ketchup senf brühe suppe mayo dressing'],
  ['gewuerz', 'gewürz salz pfeffer öl essig']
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
blumenkohl|Blumenkohl|obst
rotkohl|Rotkohl|obst
weißkohl|Weißkohl|obst
radieschen|Radieschen|obst
rote_bete|Rote Bete (vorgekocht)|obst
fenchel|Fenchel|obst
kohlrabi|Kohlrabi|obst
apfel|Äpfel|obst
banane|Bananen|obst
minze|Minze|obst
dill|Dill|obst
thymian|Thymian|obst
salbei|Salbei|obst
mango|Mango|obst
orange|Orangen|obst
pak_choi|Pak Choi|obst
quark|Quark|kuehl|d
frischkäse|Frischkäse|kuehl|d
halloumi|Halloumi|kuehl|d
tortellini|Tortellini (frisch)|kuehl|gde
blätterteig|Blätterteig|kuehl|gd
pizzateig|Pizzateig|kuehl|g
maultaschen|Maultaschen|kuehl|gme
hähnchenschenkel|Hähnchenschenkel|fleisch|m
schweinefilet|Schweinefilet|fleisch|m
bratwurst|Bratwurst|fleisch|m
würstchen|Würstchen|fleisch|m
geschnetzeltes|Geschnetzeltes (Schwein)|fleisch|m
rindersteak|Rindersteak|fleisch|m
kabeljau|Kabeljaufilet|fleisch|f
räucherlachs|Räucherlachs|fleisch|f
brötchen|Brötchen|brot|g
toast|Toastbrot|brot|g
fladenbrot|Fladenbrot|brot|g
bulgur|Bulgur|trocken|g
quinoa|Quinoa|trocken
bandnudeln|Bandnudeln|trocken|ge
lasagneplatten|Lasagneplatten|trocken|g
udon|Udon-Nudeln|trocken|g
weiße_bohnen|Weiße Bohnen (Dose)|konserve
passata|Passierte Tomaten|konserve
hoisin|Hoisin-Sauce|konserve|g
fischsauce|Fischsauce|konserve|f
miso|Miso-Paste|konserve|g
tahini|Tahini|konserve
sambal|Sambal Oelek|konserve
ketchup|Ketchup|konserve
mayo|Mayonnaise|konserve|e
kapern|Kapern|konserve
artischocken|Artischocken (Glas)|konserve
sauerkraut|Sauerkraut|konserve
zimt|Zimt|gewuerz
ras_el_hanout|Ras el Hanout|gewuerz
backpulver|Backpulver|gewuerz
speisestärke|Speisestärke|gewuerz
chilipulver|Chilipulver|gewuerz
mandeln|Mandeln|backen|n
cashews|Cashewkerne|backen|n
rosinen|Rosinen|backen
kokosraspeln|Kokosraspeln|backen
chiasamen|Chiasamen|backen
tk_gemüse|Gemüsemischung (TK)|tiefk
rosenkohl|Rosenkohl|obst
rhabarber|Rhabarber|obst
mascarpone|Mascarpone|kuehl|d
ricotta|Ricotta|kuehl|d
kakao|Kakaopulver|backen
schokolade|Schokolade (Zartbitter)|backen|d
vanillezucker|Vanillezucker|backen
gelatine|Gelatine|backen|a
löffelbiskuit|Löffelbiskuits|backen|gde
butterkeks|Butterkekse|backen|gde
espresso|Espresso|backen
puderzucker|Puderzucker|backen
vanilleeis|Vanilleeis|tiefk|d
kirschen_glas|Kirschen (Glas)|konserve
trockenhefe|Trockenhefe|backen
milchreis|Milchreis|trocken|d
grieß|Weizengrieß|trocken|g
marmelade|Marmelade|backen
haselnussaufstrich|Nuss-Nougat-Creme|backen|nd
puddingpulver|Vanille-Puddingpulver|backen
apfelmus|Apfelmus|konserve
ananas_dose|Ananas (Dose)|konserve
spitzkohl|Spitzkohl|obst
wirsing|Wirsing|obst
grünkohl|Grünkohl|obst
chinakohl|Chinakohl|obst
mangold|Mangold|obst
feldsalat|Feldsalat|obst
eisbergsalat|Eisbergsalat|obst
romanasalat|Romanasalat|obst
kresse|Kresse|obst
pastinaken|Pastinaken|obst
petersilienwurzel|Petersilienwurzel|obst
knollensellerie|Knollensellerie|obst
steckrübe|Steckrübe|obst
rote_zwiebeln|Rote Zwiebeln|obst
schalotten|Schalotten|obst
grüne_bohnen|Grüne Bohnen|obst
zuckerschoten|Zuckerschoten|obst
chili|Chilischoten|obst
kräuterseitlinge|Kräuterseitlinge|obst
pfifferlinge|Pfifferlinge|obst
birnen|Birnen|obst
trauben|Weintrauben|obst
kiwi|Kiwis|obst
pflaumen|Pflaumen / Zwetschgen|obst
erdbeeren|Erdbeeren|obst
himbeeren|Himbeeren|obst
heidelbeeren|Heidelbeeren|obst
kirschen|Kirschen|obst
pfirsiche|Pfirsiche / Nektarinen|obst
aprikosen|Aprikosen|obst
melone|Honigmelone|obst
wassermelone|Wassermelone|obst
mandarinen|Mandarinen / Clementinen|obst
grapefruit|Grapefruit|obst
ananas|Ananas (frisch)|obst
granatapfel|Granatapfel|obst
feigen|Feigen|obst
creme_fraiche|Crème fraîche|kuehl|d
saure_sahne|Saure Sahne|kuehl|d
buttermilch|Buttermilch|kuehl|d
griech_joghurt|Griechischer Joghurt|kuehl|d
skyr|Skyr|kuehl|d
hüttenkäse|Hüttenkäse|kuehl|d
emmentaler|Emmentaler|kuehl|d
bergkäse|Bergkäse|kuehl|d
cheddar|Cheddar|kuehl|d
ziegenkäse|Ziegenkäse|kuehl|d
camembert|Camembert|kuehl|d
burrata|Burrata|kuehl|d
hafermilch|Hafermilch|kuehl
räuchertofu|Räuchertofu|kuehl
tempeh|Tempeh|kuehl
schupfnudeln|Schupfnudeln|kuehl|ge
putenbrust|Putenbrust|fleisch|m
hack_gemischt|Hackfleisch (gemischt)|fleisch|m
lamm|Lammfleisch|fleisch|m
rouladen|Rinderrouladen|fleisch|m
kassler|Kasseler|fleisch|m
schweinebauch|Schweinebauch|fleisch|m
chorizo|Chorizo|fleisch|m
salami|Salami|fleisch|m
entenbrust|Entenbrust|fleisch|m
seelachs|Seelachsfilet|fleisch|f
forelle|Forelle|fleisch|f
baguette|Baguette|brot|g
ciabatta|Ciabatta|brot|g
vollkornbrot|Vollkornbrot|brot|g
burgerbrötchen|Burger-Brötchen|brot|g
laugenbrezel|Laugenbrezeln|brot|g
knäckebrot|Knäckebrot|brot|g
fusilli|Fusilli|trocken|g
rigatoni|Rigatoni|trocken|g
farfalle|Farfalle|trocken|g
orzo|Orzo (Kritharaki)|trocken|g
vollkornnudeln|Vollkornnudeln|trocken|g
glasnudeln|Glasnudeln|trocken
mie_nudeln|Mie-Nudeln|trocken|ge
polenta|Polenta|trocken
hirse|Hirse|trocken
belugalinsen|Belugalinsen|trocken
schwarze_bohnen|Schwarze Bohnen (Dose)|konserve
getr_tomaten|Getrocknete Tomaten|konserve
gewürzgurken|Gewürzgurken|konserve
jalapenos|Jalapeños|konserve
sardellen|Sardellen|konserve|f
currypaste_grün|Grüne Currypaste|konserve
sriracha|Sriracha|konserve
worcester|Worcestersauce|konserve|f
rinderbrühe|Rinderbrühe|konserve
balsamico|Balsamico|gewuerz
butterschmalz|Butterschmalz|gewuerz|d
majoran|Majoran|gewuerz
kümmel|Kümmel|gewuerz
nelken|Nelken|gewuerz
kardamom|Kardamom|gewuerz
wacholder|Wacholderbeeren|gewuerz
rauchpaprika|Rauchpaprika|gewuerz
cayenne|Cayennepfeffer|gewuerz
ital_kräuter|Italienische Kräuter|gewuerz
kräuter_provence|Kräuter der Provence|gewuerz
vanille|Vanilleschote|backen
ahornsirup|Ahornsirup|backen
datteln|Datteln|backen
haselnüsse|Haselnüsse|backen|n
pistazien|Pistazien|backen|n
sonnenblumenkerne|Sonnenblumenkerne|backen
kürbiskerne|Kürbiskerne|backen
leinsamen|Leinsamen|backen
müsli|Müsli|backen|gn
cornflakes|Cornflakes|backen|g
weißwein|Weißwein (zum Kochen)|getraenke
rotwein|Rotwein (zum Kochen)|getraenke
tk_spinat|Spinat (TK)|tiefk
tk_beeren|Beerenmischung (TK)|tiefk
edamame|Edamame (TK)|tiefk
pommes|Pommes (TK)|tiefk
fischstäbchen|Fischstäbchen (TK)|tiefk|fg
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
  aubergine: [7, 8, 9], rotkohl: [10, 11, 12, 1, 2], weißkohl: [10, 11, 12, 1, 2], kohlrabi: [5, 6, 7, 8, 9, 10], blumenkohl: [6, 7, 8, 9, 10, 11], radieschen: [4, 5, 6, 7, 8, 9], apfel: [9, 10, 11, 12, 1], rosenkohl: [10, 11, 12, 1, 2], rhabarber: [4, 5, 6], beeren: [6, 7, 8], gurke: [5, 6, 7, 8, 9], paprika: [6, 7, 8, 9],
  spitzkohl: [5, 6, 7, 8, 9, 10, 11], wirsing: [9, 10, 11, 12, 1, 2, 3], grünkohl: [11, 12, 1, 2], feldsalat: [10, 11, 12, 1, 2, 3], pastinaken: [10, 11, 12, 1, 2, 3],
  steckrübe: [10, 11, 12, 1, 2], knollensellerie: [9, 10, 11, 12, 1, 2, 3], mangold: [6, 7, 8, 9, 10], grüne_bohnen: [7, 8, 9], zuckerschoten: [5, 6, 7],
  pfifferlinge: [7, 8, 9, 10], birnen: [8, 9, 10, 11], pflaumen: [8, 9, 10], erdbeeren: [5, 6, 7], himbeeren: [6, 7, 8, 9], heidelbeeren: [7, 8],
  kirschen: [6, 7], aprikosen: [6, 7, 8], pfirsiche: [7, 8, 9], trauben: [9, 10], wassermelone: [7, 8]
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
Lasagne|🍝|italienisch|main|75|4|2|ofen,herzhaft,comfort|-|lasagneplatten 250 g;hackfleisch 400 g;zwiebel 1 Stk;möhren 1 Stk;tomaten_dose 2 Dose;tomatenmark 2 EL;milch 500 ml;butter 40 g;mehl 40 g;parmesan 60 g;muskat 1 Prise;olivenöl 2 EL|Zwiebel und Möhre fein würfeln und im Olivenöl anbraten. Hackfleisch zugeben und krümelig braten.^Tomatenmark kurz mitrösten, Tomaten zugeben und 20 Minuten köcheln lassen. Salzen und pfeffern.^Butter schmelzen, Mehl einrühren, Milch nach und nach zugeben und zu einer Béchamel köcheln. Mit Muskat abschmecken.^Ofen auf 180 Grad vorheizen. Auflaufform abwechselnd mit Sauce, Lasagneplatten und Béchamel schichten. Mit Béchamel und Parmesan abschließen.^35 Minuten backen, bis die Oberfläche goldbraun ist.
Pizza Margherita|🍕|italienisch|main|40|2|2|ofen,comfort|-|pizzateig 1 Stk;passata 150 ml;mozzarella 250 g;basilikum 0.5 Bund;olivenöl 1 EL|Ofen mit Blech auf höchster Stufe (mindestens 230 Grad) vorheizen.^Teig auf Backpapier dünn ausrollen. Passata mit etwas Salz darauf verstreichen.^Mozzarella zerzupfen und verteilen. Mit Olivenöl beträufeln.^8 bis 12 Minuten backen, bis der Rand goldbraun ist. Mit Basilikum belegen.
Gnocchi mit Salbeibutter|🧈|italienisch|main|15|2|1|schnell,pfanne|-|gnocchi 500 g;butter 50 g;salbei 0.5 Bund;parmesan 40 g;pfeffer 0.5 TL|Gnocchi in Salzwasser kochen, bis sie oben schwimmen. Abgießen.^Butter in der Pfanne schmelzen, Salbeiblätter zugeben und knusprig braten.^Gnocchi in der Salbeibutter kurz schwenken. Mit Parmesan und Pfeffer servieren.
Tortellini mit Schinken-Sahne-Sauce|🍝|italienisch|main|20|2|1|pasta,schnell|-|tortellini 400 g;schinken 100 g;sahne 150 ml;erbsen 100 g;parmesan 30 g;zwiebel 1 Stk|Tortellini nach Packungsanweisung kochen.^Zwiebel würfeln und mit dem Schinken anbraten. Erbsen zugeben.^Sahne angießen und kurz einkochen lassen. Parmesan einrühren.^Tortellini unter die Sauce mischen.
Zucchini-Zitronen-Pasta|🍋|italienisch|main|25|2|1|pasta,leicht|6,7,8,9|spaghetti 200 g;zucchini 2 Stk;zitrone 1 Stk;parmesan 50 g;knoblauch 2 Zehe;olivenöl 3 EL;chiliflocken 0.5 TL|Spaghetti in Salzwasser al dente kochen. Etwas Nudelwasser aufheben.^Zucchini raspeln und im Olivenöl mit Knoblauch und Chili 5 Minuten braten.^Spaghetti, Zitronenabrieb, Saft einer halben Zitrone und Parmesan zugeben. Mit Nudelwasser cremig rühren.
Pasta alla Norma|🍆|italienisch|main|35|2|1|pasta,herzhaft|7,8,9|penne 200 g;aubergine 1 Stk;tomaten_dose 1 Dose;knoblauch 2 Zehe;basilikum 0.5 Bund;parmesan 30 g;olivenöl 4 EL|Aubergine würfeln und im Olivenöl rundherum goldbraun braten.^Knoblauch zugeben, Tomaten angießen und 15 Minuten köcheln lassen.^Penne kochen und mit der Sauce mischen.^Mit Basilikum und Parmesan servieren.
Pilz-Risotto|🍄|italienisch|main|40|2|2|reis,comfort|-|risottoreis 180 g;champignons 300 g;zwiebel 1 Stk;brühe 800 ml;parmesan 50 g;butter 20 g;petersilie 0.5 Bund;olivenöl 1 EL|Pilze in Scheiben schneiden und in einer Pfanne kräftig anbraten. Beiseitestellen.^Zwiebel würfeln, in Olivenöl glasig dünsten. Reis zugeben und kurz mitbraten.^Heiße Brühe kellenweise zugeben und unter Rühren etwa 18 Minuten garen.^Pilze, Butter und Parmesan unterrühren. Mit Petersilie servieren.
Panzanella|🥗|italienisch|salad|15|2|1|leicht,schnell|6,7,8,9|brot 4 Scheibe;tomaten 4 Stk;gurke 0.5 Stk;zwiebel 0.5 Stk;basilikum 0.5 Bund;olivenöl 3 EL;essig 2 EL|Brot würfeln und in einer Pfanne ohne Fett knusprig rösten.^Tomaten, Gurke und Zwiebel klein schneiden.^Aus Olivenöl, Essig, Salz und Pfeffer ein Dressing rühren. Alles mischen und 5 Minuten ziehen lassen.
Toskanische Bohnensuppe|🥣|italienisch|soup|40|2|1|suppe,eintopf|-|weiße_bohnen 2 Dose;möhren 2 Stk;sellerie 2 Stk;zwiebel 1 Stk;tomaten_dose 1 Dose;spinat 150 g;brot 2 Scheibe;olivenöl 2 EL;brühe 600 ml|Zwiebel, Möhren und Sellerie würfeln und im Olivenöl 5 Minuten andünsten.^Tomaten, Brühe und abgetropfte Bohnen zugeben. 20 Minuten köcheln lassen.^Spinat zugeben und zusammenfallen lassen. Brot würfeln, rösten und über die Suppe geben.
Hähnchen-Saltimbocca mit Kartoffeln|🍗|italienisch|main|35|2|2|pfanne|-|hähnchen 400 g;schinken 100 g;salbei 0.5 Bund;butter 20 g;mehl 2 EL;kartoffeln 400 g|Kartoffeln schälen und in Salzwasser garen.^Hähnchen in Scheiben schneiden, flach klopfen, mit Schinken und Salbei belegen und mit Zahnstochern fixieren. Leicht mehlieren.^In Butter von beiden Seiten 4 Minuten braten. Mit den Kartoffeln servieren.
Ofenpasta mit Mozzarella|🍝|italienisch|main|40|2|1|pasta,ofen,comfort|-|penne 250 g;passata 400 ml;mozzarella 125 g;knoblauch 2 Zehe;basilikum 0.5 Bund;parmesan 30 g;olivenöl 1 EL|Penne 3 Minuten kürzer als angegeben kochen.^Passata mit Knoblauch, Olivenöl, Salz und Pfeffer verrühren. Mit den Nudeln in eine Auflaufform geben.^Mozzarella und Parmesan darauf verteilen. Bei 200 Grad 20 Minuten backen. Mit Basilikum servieren.
Bratwurst mit Sauerkraut und Kartoffelpüree|🌭|deutsch|main|35|2|1|herzhaft,comfort|-|bratwurst 4 Stk;sauerkraut 400 g;kartoffeln 600 g;milch 100 ml;butter 30 g;senf 1 EL;muskat 1 Prise|Kartoffeln schälen, in Salzwasser weich kochen, abgießen und mit Milch, Butter und Muskat stampfen.^Sauerkraut in einem Topf 10 Minuten erhitzen.^Bratwürste in der Pfanne rundherum braun braten. Mit Senf servieren.
Frikadellen mit Kartoffelsalat|🍖|deutsch|main|50|2|2|pfanne,herzhaft|-|hackfleisch 400 g;zwiebel 1 Stk;eier 1 Stk;semmelbrösel 3 EL;senf 1 EL;kartoffeln 600 g;gurke 0.5 Stk;essig 2 EL;brühe 100 ml;öl 3 EL;schnittlauch 0.5 Bund|Kartoffeln kochen, pellen und in Scheiben schneiden. Warme Brühe, Essig, Öl, Salz und Pfeffer darübergeben und ziehen lassen. Gurke und Schnittlauch unterheben.^Hack, gewürfelte Zwiebel, Ei, Semmelbrösel, Senf, Salz und Pfeffer verkneten. Zu Bällchen formen und flach drücken.^In Öl bei mittlerer Hitze 5 Minuten pro Seite braten.
Rahmgeschnetzeltes mit Nudeln|🍲|deutsch|main|35|2|1|pfanne,comfort|-|geschnetzeltes 350 g;champignons 200 g;zwiebel 1 Stk;sahne 200 ml;brühe 100 ml;nudeln 250 g;petersilie 0.5 Bund;öl 1 EL|Nudeln kochen.^Fleisch im heißen Öl kräftig anbraten und herausnehmen. Zwiebel und Pilze in der Pfanne anbraten.^Mit Brühe und Sahne ablöschen, 5 Minuten einkochen. Fleisch zurückgeben, mit Salz und Pfeffer würzen. Mit Petersilie über die Nudeln geben.
Maultaschen in Brühe|🥟|deutsch|soup|20|2|1|suppe,schnell,comfort|-|maultaschen 6 Stk;brühe 800 ml;möhren 1 Stk;zwiebel 1 Stk;schnittlauch 1 Bund|Brühe mit Möhrenscheiben zum Kochen bringen.^Maultaschen zugeben und 8 Minuten ziehen lassen.^Zwiebel in Ringen separat in der Pfanne rösten. Suppe mit Zwiebeln und Schnittlauch servieren.
Kartoffelgratin|🥔|deutsch|main|60|2|1|ofen,comfort|-|kartoffeln 700 g;sahne 250 ml;milch 100 ml;knoblauch 1 Zehe;gouda 80 g;muskat 1 Prise;butter 10 g|Kartoffeln schälen und in dünne Scheiben schneiden. Form mit Butter und Knoblauch ausreiben.^Kartoffeln einschichten. Sahne und Milch mit Salz, Pfeffer und Muskat verrühren und darübergießen.^Mit Käse bestreuen. Bei 180 Grad 45 Minuten backen.
Kohlrabi-Kartoffel-Pfanne|🥬|deutsch|main|30|2|1|pfanne,leicht|-|kohlrabi 2 Stk;kartoffeln 400 g;zwiebel 1 Stk;schinken 100 g;sahne 100 ml;petersilie 0.5 Bund;butter 20 g|Kohlrabi und Kartoffeln schälen und in kleine Würfel schneiden.^In Butter 10 Minuten braten, Zwiebel und Schinken zugeben und weitere 5 Minuten braten.^Sahne angießen, kurz köcheln. Mit Salz, Pfeffer und Petersilie abschmecken.
Linsen mit Spätzle und Würstchen|🥘|deutsch|main|40|2|1|eintopf,comfort|-|linsen_braun 200 g;spätzle 300 g;würstchen 2 Stk;möhren 1 Stk;zwiebel 1 Stk;essig 1 EL;brühe 500 ml;lorbeer 1 Stk;speck 50 g|Speck auslassen, Zwiebel und Möhre würfeln und kurz anbraten.^Linsen, Brühe und Lorbeer zugeben und 25 Minuten garen. Mit Essig, Salz und Pfeffer abschmecken.^Spätzle in der Pfanne erwärmen. Würstchen in der Linsensuppe heiß werden lassen. Zusammen servieren.
Pellkartoffeln mit Kräuterquark|🥔|deutsch|main|35|2|1|leicht,comfort|-|kartoffeln 800 g;quark 400 g;schnittlauch 1 Bund;petersilie 0.5 Bund;zitrone 0.5 Stk;radieschen 1 Bund|Kartoffeln mit Schale in Salzwasser 25 Minuten kochen.^Quark mit gehackten Kräutern, Zitronensaft, Salz und Pfeffer verrühren. Radieschen in Scheiben schneiden.^Kartoffeln pellen und mit Quark und Radieschen servieren.
Erbsensuppe mit Würstchen|🥣|deutsch|soup|45|2|1|suppe,eintopf,herzhaft|-|erbsen 400 g;kartoffeln 2 Stk;möhren 1 Stk;zwiebel 1 Stk;würstchen 2 Stk;brühe 800 ml;petersilie 0.5 Bund|Zwiebel, Kartoffeln und Möhre würfeln und in einem Topf kurz andünsten.^Brühe zugeben, 15 Minuten kochen. Erbsen zugeben und weitere 10 Minuten garen.^Die Hälfte pürieren, Würstchenscheiben zugeben und erhitzen. Mit Petersilie servieren.
Flammkuchen|🥧|deutsch|main|30|2|1|ofen,herzhaft|-|pizzateig 1 Stk;schmand 150 g;speck 100 g;zwiebel 1 Stk;pfeffer 0.5 TL;muskat 1 Prise|Ofen auf 250 Grad vorheizen. Teig sehr dünn ausrollen.^Schmand mit Salz, Pfeffer und Muskat verrühren und auf dem Teig verstreichen.^Zwiebel in Ringen und Speck darauf verteilen. 10 bis 12 Minuten backen.
Gefüllte Paprika|🫑|deutsch|main|60|2|2|ofen,herzhaft|-|paprika 4 Stk;hackfleisch 300 g;reis 100 g;zwiebel 1 Stk;tomaten_dose 1 Dose;gouda 60 g;paprikapulver 1 TL;knoblauch 1 Zehe|Reis kochen. Paprika Deckel abschneiden und entkernen.^Hack mit gewürfelter Zwiebel, Knoblauch und Gewürzen anbraten, mit Reis mischen und in die Paprika füllen.^Tomaten in eine Auflaufform geben, Paprika hineinstellen, mit Käse bestreuen. Bei 190 Grad 35 Minuten backen.
Spinat mit Kartoffeln und Spiegelei|🥬|deutsch|main|30|2|1|pfanne,comfort|-|spinat 400 g;kartoffeln 600 g;eier 4 Stk;sahne 80 ml;zwiebel 1 Stk;muskat 1 Prise;butter 20 g|Kartoffeln kochen.^Zwiebel in Butter andünsten, Spinat zugeben und zusammenfallen lassen. Sahne zugeben, mit Muskat, Salz und Pfeffer würzen.^Eier als Spiegeleier braten. Alles zusammen servieren.
Bandnudeln mit Lachs und Spinat|🍝|deutsch|main|25|2|1|pasta,schnell|-|bandnudeln 250 g;lachs 250 g;sahne 150 ml;spinat 100 g;zitrone 0.5 Stk;dill 0.5 Bund;zwiebel 1 Stk|Nudeln kochen.^Zwiebel andünsten, Lachs in Würfeln zugeben und 4 Minuten braten.^Sahne und Spinat zugeben, kurz köcheln. Mit Zitronensaft, Salz und Pfeffer abschmecken. Mit Dill unter die Nudeln mischen.
Hähnchen-Gemüse-Auflauf|🍗|deutsch|main|50|2|1|ofen,herzhaft|-|hähnchen 350 g;kartoffeln 500 g;brokkoli 250 g;sahne 150 ml;gouda 80 g;knoblauch 1 Zehe;paprikapulver 1 TL|Kartoffeln in dünne Scheiben schneiden und 5 Minuten vorkochen. Brokkoli in Röschen teilen.^Hähnchen würfeln, mit Salz, Pfeffer und Paprikapulver würzen.^Alles in eine Form schichten. Sahne mit Knoblauch darübergießen, Käse darauf. Bei 190 Grad 35 Minuten backen.
Rotkohl-Apfel-Salat|🥗|deutsch|salad|15|2|1|leicht|-|rotkohl 300 g;apfel 1 Stk;walnüsse 30 g;essig 2 EL;olivenöl 2 EL;honig 1 TL;senf 1 TL|Rotkohl sehr fein hobeln und mit Salz kräftig durchkneten.^Apfel in Streifen schneiden. Aus Essig, Öl, Honig und Senf ein Dressing rühren.^Alles mischen, Walnüsse darüber geben und 10 Minuten ziehen lassen.
Weißkohl-Hack-Pfanne|🥬|deutsch|main|30|2|1|pfanne,herzhaft|-|weißkohl 400 g;hackfleisch 250 g;zwiebel 1 Stk;paprikapulver 1 TL;kreuzkümmel 0.5 TL;tomatenmark 1 EL;brühe 100 ml;reis 100 g|Reis kochen.^Hack und Zwiebel anbraten. Tomatenmark und Gewürze zugeben.^Weißkohl in Streifen zugeben, Brühe angießen und 15 Minuten schmoren. Mit Reis servieren.
Blumenkohl-Käse-Gratin|🥦|deutsch|main|45|2|1|ofen,comfort|-|blumenkohl 1 Stk;sahne 150 ml;gouda 100 g;muskat 1 Prise;butter 10 g;semmelbrösel 2 EL;kartoffeln 300 g|Blumenkohl in Röschen teilen, Kartoffeln würfeln. Beides 8 Minuten in Salzwasser vorkochen.^In eine gebutterte Form geben. Sahne mit Muskat, Salz und Pfeffer darübergießen.^Käse und Semmelbrösel darauf streuen. Bei 200 Grad 25 Minuten backen.
Pad Thai|🍜|asiatisch|main|30|2|2|pfanne,herzhaft|-|reisnudeln 200 g;garnelen 200 g;eier 2 Stk;erdnüsse 30 g;limette 1 Stk;sojasauce 2 EL;fischsauce 1 EL;zucker 1 TL;frühlingszwiebeln 3 Stk;knoblauch 2 Zehe;öl 2 EL|Reisnudeln nach Packung einweichen und abgießen.^Sojasauce, Fischsauce, Zucker und Limettensaft verrühren.^Garnelen mit Knoblauch im Öl braten. Eier zugeben und stocken lassen.^Nudeln und Sauce zugeben und 2 Minuten schwenken. Mit Frühlingszwiebeln und gehackten Erdnüssen servieren.
Kokos-Curry mit Tofu und Gemüse|🍛|asiatisch|main|30|2|1|curry,reis,leicht|-|tofu 250 g;currypaste_rot 2 EL;kokosmilch 1 Dose;brokkoli 200 g;paprika 1 Stk;möhren 1 Stk;basmatireis 150 g;limette 0.5 Stk;öl 1 EL|Reis kochen.^Tofu würfeln und im Öl knusprig braten.^Currypaste kurz anrösten, Kokosmilch zugeben. Gemüse zugeben und 8 Minuten köcheln.^Tofu unterheben, mit Limettensaft abschmecken.
Bibimbap-Reisschüssel|🍚|asiatisch|main|35|2|2|bowl,reis|-|reis 180 g;hackfleisch 200 g;möhren 1 Stk;spinat 150 g;gurke 0.5 Stk;eier 2 Stk;sojasauce 3 EL;sesamöl 1 TL;sesam 1 EL;honig 1 TL;knoblauch 1 Zehe;sambal 0.5 TL|Reis kochen.^Hack mit Knoblauch, 2 EL Sojasauce, Honig und Sambal knusprig braten.^Möhre und Gurke in Streifen schneiden. Spinat kurz dünsten und mit Sesamöl und restlicher Sojasauce würzen.^Spiegeleier braten. Alles auf dem Reis anrichten, mit Sesam bestreuen.
Miso-Suppe mit Tofu|🍲|asiatisch|soup|15|2|1|suppe,schnell,leicht|-|miso 3 EL;tofu 200 g;brühe 700 ml;frühlingszwiebeln 2 Stk;pak_choi 1 Stk;ingwer 10 g|Brühe mit Ingwerscheiben erhitzen.^Pak Choi in Streifen schneiden und 3 Minuten mitgaren. Tofu in Würfeln zugeben.^Topf vom Herd nehmen, Miso einrühren und mit Frühlingszwiebeln servieren. Nicht mehr kochen lassen.
Süß-saures Hähnchen|🍍|asiatisch|main|35|2|1|pfanne,reis|-|hähnchen 350 g;paprika 1 Stk;zwiebel 1 Stk;ketchup 3 EL;essig 2 EL;zucker 1 EL;sojasauce 2 EL;speisestärke 1 EL;reis 150 g;öl 2 EL|Reis kochen.^Hähnchen würfeln, mit Speisestärke vermengen und im Öl goldbraun braten.^Paprika und Zwiebel zugeben, 4 Minuten braten.^Ketchup, Essig, Zucker, Sojasauce und etwas Wasser verrühren, zugeben und einkochen lassen.
Gebratene Nudeln mit Gemüse|🥢|asiatisch|main|20|2|1|pfanne,schnell|-|nudeln 200 g;tk_gemüse 300 g;sojasauce 3 EL;hoisin 1 EL;knoblauch 2 Zehe;ingwer 10 g;sesamöl 1 TL;eier 2 Stk;öl 2 EL|Nudeln kochen und abgießen.^Knoblauch und Ingwer im Öl anbraten, Gemüse zugeben und 5 Minuten braten.^Eier zugeben und stocken lassen. Nudeln, Sojasauce, Hoisin und Sesamöl zugeben und schwenken.
Pak Choi mit Tofu und Reis|🥬|asiatisch|main|25|2|1|pfanne,leicht,reis|-|pak_choi 3 Stk;tofu 250 g;reis 150 g;sojasauce 2 EL;knoblauch 2 Zehe;ingwer 10 g;honig 1 TL;sesam 1 EL;öl 1 EL|Reis kochen.^Tofu würfeln und im Öl knusprig braten.^Knoblauch, Ingwer und Pak Choi zugeben, 3 Minuten braten. Sojasauce und Honig zugeben.^Mit Sesam über dem Reis servieren.
Udon-Pfanne mit Rind|🍜|asiatisch|main|25|2|1|pfanne,schnell|-|udon 300 g;rindersteak 250 g;paprika 1 Stk;möhren 1 Stk;sojasauce 3 EL;hoisin 1 EL;knoblauch 1 Zehe;frühlingszwiebeln 2 Stk;öl 2 EL|Udon nach Packung kochen.^Rindfleisch in dünnen Streifen im heißen Öl 2 Minuten scharf anbraten und herausnehmen.^Gemüse und Knoblauch braten. Nudeln, Fleisch, Sojasauce und Hoisin zugeben und schwenken.
Kokossuppe mit Garnelen|🍲|asiatisch|soup|25|2|1|suppe,scharf|-|garnelen 200 g;kokosmilch 1 Dose;brühe 400 ml;champignons 150 g;currypaste_rot 1 EL;limette 1 Stk;fischsauce 1 EL;ingwer 15 g;koriander 0.5 Bund|Currypaste und Ingwer in einem Topf kurz anrösten.^Kokosmilch und Brühe zugeben, Pilze in Scheiben zugeben, 8 Minuten köcheln.^Garnelen 3 Minuten mitgaren. Mit Limettensaft und Fischsauce abschmecken. Koriander darüber geben.
Asiatischer Gurkensalat|🥒|asiatisch|salad|10|2|1|schnell,leicht|-|gurke 2 Stk;sojasauce 2 EL;essig 1 EL;sesamöl 1 TL;sesam 1 EL;knoblauch 1 Zehe;chiliflocken 0.5 TL;zucker 1 TL|Gurken leicht andrücken und in Stücke brechen.^Alle anderen Zutaten zu einem Dressing verrühren.^Gurken mit dem Dressing mischen und 5 Minuten ziehen lassen.
Reisnudelsalat mit Erdnussdressing|🥗|asiatisch|salad|25|2|1|leicht|-|reisnudeln 150 g;möhren 1 Stk;gurke 0.5 Stk;paprika 1 Stk;erdnussbutter 2 EL;sojasauce 2 EL;limette 1 Stk;koriander 0.5 Bund;erdnüsse 20 g;chiliflocken 0.5 TL|Reisnudeln nach Packung zubereiten, abschrecken.^Gemüse in feine Streifen schneiden.^Erdnussbutter, Sojasauce, Limettensaft, Chili und etwas Wasser zu einem Dressing verrühren. Alles mischen und mit Erdnüssen und Koriander servieren.
Poke-Bowl mit Räucherlachs|🍣|asiatisch|main|25|2|1|bowl,reis,leicht|-|räucherlachs 200 g;reis 180 g;avocado 1 Stk;gurke 0.5 Stk;sojasauce 3 EL;sesamöl 1 TL;sesam 1 EL;limette 0.5 Stk;frühlingszwiebeln 2 Stk;radieschen 0.5 Bund|Reis kochen und etwas abkühlen lassen.^Gurke, Radieschen und Avocado in Scheiben schneiden.^Sojasauce, Sesamöl und Limettensaft verrühren.^Alles auf dem Reis anrichten, mit Dressing, Sesam und Frühlingszwiebeln servieren.
Kürbis-Kokos-Curry|🎃|asiatisch|main|35|2|1|curry,reis|9,10,11,12|kürbis 0.5 Stk;kokosmilch 1 Dose;currypaste_rot 2 EL;kichererbsen 0.5 Dose;spinat 100 g;basmatireis 150 g;ingwer 10 g;limette 0.5 Stk|Reis kochen. Kürbis in Würfel schneiden.^Currypaste und Ingwer anrösten, Kokosmilch und Kürbis zugeben und 15 Minuten köcheln.^Kichererbsen und Spinat zugeben, 3 Minuten ziehen lassen. Mit Limettensaft abschmecken.
Aloo Gobi|🍛|indisch|main|40|2|1|curry,leicht|-|kartoffeln 400 g;blumenkohl 0.5 Stk;zwiebel 1 Stk;tomaten 2 Stk;ingwer 15 g;knoblauch 2 Zehe;kurkuma 1 TL;kreuzkümmel 1 TL;garam_masala 1 TL;öl 2 EL;koriander 0.5 Bund|Kartoffeln würfeln, Blumenkohl in Röschen teilen.^Zwiebel, Knoblauch und Ingwer im Öl anbraten. Gewürze kurz mitrösten.^Kartoffeln, Blumenkohl und Tomaten zugeben, mit etwas Wasser 20 Minuten zugedeckt garen. Mit Koriander servieren.
Butter Chicken|🍛|indisch|main|50|2|2|curry,reis,herzhaft|-|hähnchen 450 g;joghurt 100 g;tomaten_dose 1 Dose;sahne 100 ml;butter 30 g;zwiebel 1 Stk;knoblauch 3 Zehe;ingwer 15 g;garam_masala 2 TL;paprikapulver 1 TL;basmatireis 200 g|Hähnchen würfeln und mit Joghurt, 1 TL Garam Masala, Paprikapulver und Salz marinieren.^Butter schmelzen, Zwiebel, Knoblauch und Ingwer anbraten. Tomaten zugeben und 10 Minuten köcheln, dann pürieren.^Hähnchen in der Pfanne anbraten, in die Sauce geben und 10 Minuten garen. Sahne und restliches Garam Masala einrühren. Mit Reis servieren.
Chana Masala|🍛|indisch|main|35|2|1|curry,reis,leicht|-|kichererbsen 2 Dose;tomaten_dose 1 Dose;zwiebel 1 Stk;knoblauch 3 Zehe;ingwer 15 g;garam_masala 2 TL;kreuzkümmel 1 TL;kurkuma 0.5 TL;öl 2 EL;basmatireis 150 g;koriander 0.5 Bund|Reis kochen.^Zwiebel im Öl goldbraun braten, Knoblauch, Ingwer und Gewürze zugeben.^Tomaten und Kichererbsen zugeben, 15 Minuten köcheln lassen. Mit Salz abschmecken, Koriander darüber geben.
Rote-Linsen-Kokos-Suppe|🥣|indisch|soup|30|2|1|suppe,leicht|-|linsen_rot 150 g;kokosmilch 0.5 Dose;möhren 1 Stk;zwiebel 1 Stk;ingwer 10 g;curry 2 TL;brühe 600 ml;zitrone 0.5 Stk;koriander 0.5 Bund|Zwiebel, Möhre und Ingwer würfeln und mit Curry andünsten.^Linsen und Brühe zugeben und 15 Minuten kochen.^Kokosmilch zugeben, grob pürieren und mit Zitronensaft und Salz abschmecken.
Gemüse-Biryani|🍚|indisch|main|45|2|2|reis,herzhaft|-|basmatireis 200 g;möhren 1 Stk;erbsen 100 g;blumenkohl 0.5 Stk;zwiebel 2 Stk;joghurt 100 g;garam_masala 2 TL;kurkuma 1 TL;zimt 0.5 TL;rosinen 2 EL;cashews 30 g;öl 3 EL|Zwiebeln in Ringen im Öl goldbraun braten und beiseitestellen. Cashews kurz rösten.^Gemüse klein schneiden und im selben Öl mit den Gewürzen anbraten. Joghurt unterrühren.^Reis halb gar kochen, mit dem Gemüse schichten, mit Röstzwiebeln, Rosinen und Cashews belegen. 15 Minuten zugedeckt bei kleiner Hitze dämpfen.
Süßkartoffel-Curry|🍠|indisch|main|35|2|1|curry,reis,leicht|-|süßkartoffeln 2 Stk;kichererbsen 1 Dose;kokosmilch 1 Dose;spinat 100 g;zwiebel 1 Stk;currypaste_rot 1 EL;curry 1 TL;basmatireis 150 g;ingwer 10 g|Reis kochen.^Zwiebel und Ingwer andünsten, Currypaste und Curry kurz mitrösten.^Süßkartoffelwürfel und Kokosmilch zugeben und 15 Minuten köcheln. Kichererbsen und Spinat zugeben und weitere 3 Minuten garen.
Enchiladas mit Hähnchen|🌯|mexikanisch|main|45|2|2|ofen,herzhaft|-|tortillas 6 Stk;hähnchen 300 g;passata 300 ml;gouda 120 g;zwiebel 1 Stk;paprika 1 Stk;mais 0.5 Dose;kreuzkümmel 1 TL;paprikapulver 1 TL;schmand 3 EL|Hähnchen, Zwiebel und Paprika würfeln und mit den Gewürzen anbraten. Mais zugeben.^Tortillas mit der Füllung belegen, aufrollen und in eine Auflaufform legen.^Passata mit Schmand verrühren, darübergießen, Käse darauf. Bei 200 Grad 20 Minuten backen.
Huevos Rancheros|🍳|mexikanisch|breakfast|25|2|1|pfanne,herzhaft|-|eier 4 Stk;tortillas 4 Stk;kidneybohnen 0.5 Dose;tomaten_dose 0.5 Dose;zwiebel 0.5 Stk;avocado 1 Stk;koriander 0.25 Bund;paprikapulver 1 TL;chilipulver 0.5 TL|Zwiebel andünsten, Tomaten, Bohnen, Paprikapulver und Chili zugeben und 8 Minuten köcheln.^Tortillas in der Pfanne kurz erwärmen.^Eier als Spiegeleier braten. Tortillas mit Bohnensauce, Ei, Avocado und Koriander belegen.
Mexikanische Reispfanne|🍚|mexikanisch|main|30|2|1|reis,pfanne,herzhaft|-|reis 180 g;hackfleisch 250 g;mais 1 Dose;kidneybohnen 1 Dose;paprika 1 Stk;tomatenmark 2 EL;zwiebel 1 Stk;paprikapulver 2 TL;kreuzkümmel 1 TL;brühe 400 ml;gouda 60 g|Hack mit Zwiebel anbraten, Tomatenmark und Gewürze zugeben.^Paprika, Reis und Brühe zugeben, 15 Minuten zugedeckt garen.^Mais und Bohnen unterheben, erhitzen. Mit Käse bestreuen.
Hähnchen-Fajitas|🌮|mexikanisch|main|30|2|1|pfanne,herzhaft|-|tortillas 6 Stk;hähnchen 350 g;paprika 2 Stk;zwiebel 1 Stk;paprikapulver 2 TL;kreuzkümmel 1 TL;limette 1 Stk;schmand 4 EL;salat 0.5 Stk;öl 2 EL|Hähnchen in Streifen mit Gewürzen vermengen und im Öl kräftig anbraten.^Paprika und Zwiebel in Streifen zugeben, 5 Minuten braten. Mit Limettensaft ablöschen.^Tortillas erwärmen und mit Füllung, Salat und Schmand servieren.
Tortilla-Suppe|🥣|mexikanisch|soup|35|2|1|suppe,scharf|-|tortillas 2 Stk;tomaten_dose 1 Dose;kidneybohnen 0.5 Dose;mais 0.5 Dose;zwiebel 1 Stk;knoblauch 2 Zehe;brühe 600 ml;kreuzkümmel 1 TL;limette 1 Stk;avocado 1 Stk;gouda 50 g|Zwiebel und Knoblauch andünsten, Kreuzkümmel zugeben.^Tomaten, Brühe, Bohnen und Mais zugeben, 15 Minuten köcheln.^Tortillas in Streifen schneiden und knusprig rösten. Suppe mit Limettensaft abschmecken, mit Tortillastreifen, Avocado und Käse servieren.
Mexikanischer Bohnensalat|🥗|mexikanisch|salad|15|2|1|leicht,schnell|-|kidneybohnen 1 Dose;mais 1 Dose;paprika 1 Stk;tomaten 2 Stk;zwiebel 0.5 Stk;limette 1 Stk;koriander 0.5 Bund;olivenöl 2 EL;kreuzkümmel 0.5 TL|Bohnen und Mais abspülen und abtropfen lassen.^Paprika, Tomaten und Zwiebel würfeln.^Mit Limettensaft, Olivenöl, Kreuzkümmel, Salz und Pfeffer mischen. Koriander darüber geben.
Fisch-Tacos|🌮|mexikanisch|main|30|2|1|pfanne|-|kabeljau 300 g;tortillas 6 Stk;rotkohl 150 g;limette 1 Stk;joghurt 4 EL;paprikapulver 1 TL;kreuzkümmel 0.5 TL;koriander 0.25 Bund;öl 2 EL|Fisch mit Paprikapulver, Kreuzkümmel, Salz und Pfeffer würzen und im Öl 3 Minuten pro Seite braten. Zerpflücken.^Rotkohl fein hobeln, mit Limettensaft und Salz mischen. Joghurt mit etwas Limettensaft verrühren.^Tortillas erwärmen und mit Fisch, Kohl, Joghurtsauce und Koriander füllen.
Ofen-Falafel mit Joghurtsauce|🧆|orientalisch|main|45|2|2|ofen,leicht|-|kichererbsen 2 Dose;zwiebel 1 Stk;knoblauch 2 Zehe;petersilie 1 Bund;kreuzkümmel 2 TL;mehl 3 EL;joghurt 150 g;zitrone 1 Stk;fladenbrot 2 Stk;gurke 0.5 Stk;tomaten 2 Stk|Kichererbsen abspülen. Mit Zwiebel, Knoblauch, Petersilie, Kreuzkümmel, Mehl, Salz und Pfeffer im Mixer zu einer groben Masse verarbeiten.^Kleine Bällchen formen, auf ein Blech setzen und bei 200 Grad 25 Minuten backen, einmal wenden.^Joghurt mit Zitronensaft und Salz verrühren. Mit Fladenbrot, Gurke und Tomaten servieren.
Hummus-Teller mit Fladenbrot|🥙|orientalisch|main|15|2|1|schnell,leicht|-|kichererbsen 1 Dose;tahini 2 EL;zitrone 1 Stk;knoblauch 1 Zehe;olivenöl 3 EL;fladenbrot 2 Stk;gurke 0.5 Stk;cherrytomaten 150 g;paprikapulver 0.5 TL;kreuzkümmel 0.5 TL|Kichererbsen mit Tahini, Zitronensaft, Knoblauch, 2 EL Olivenöl, Kreuzkümmel und etwas Wasser cremig pürieren.^Auf einem Teller verstreichen, mit Olivenöl und Paprikapulver beträufeln.^Mit Fladenbrot, Gurken und Tomaten servieren.
Marokkanischer Gemüse-Couscous|🍲|orientalisch|main|35|2|1|leicht,eintopf|-|couscous 150 g;kichererbsen 1 Dose;möhren 2 Stk;zucchini 1 Stk;zwiebel 1 Stk;tomaten_dose 1 Dose;ras_el_hanout 2 TL;rosinen 2 EL;brühe 300 ml;petersilie 0.5 Bund;olivenöl 2 EL|Zwiebel, Möhren und Zucchini würfeln und im Olivenöl andünsten. Ras el Hanout zugeben.^Tomaten, Brühe und Kichererbsen zugeben und 15 Minuten köcheln. Rosinen zugeben.^Couscous mit heißem Wasser übergießen und 5 Minuten quellen lassen. Mit dem Gemüse und Petersilie servieren.
Hähnchen-Tajine mit Couscous|🍗|orientalisch|main|50|2|2|herzhaft,eintopf|-|hähnchenschenkel 600 g;zwiebel 2 Stk;möhren 2 Stk;kichererbsen 1 Dose;ras_el_hanout 2 TL;zimt 0.5 TL;rosinen 3 EL;brühe 300 ml;couscous 150 g;olivenöl 2 EL;koriander 0.5 Bund|Hähnchenschenkel mit Salz, Pfeffer und Ras el Hanout einreiben und im Olivenöl rundherum anbraten.^Zwiebeln und Möhren zugeben, kurz mitbraten. Brühe, Zimt, Rosinen und Kichererbsen zugeben und 30 Minuten zugedeckt schmoren.^Couscous mit heißem Wasser quellen lassen. Mit Koriander servieren.
Tabouleh|🥗|orientalisch|salad|20|2|1|leicht,schnell|-|bulgur 120 g;petersilie 2 Bund;minze 0.5 Bund;tomaten 3 Stk;gurke 0.5 Stk;zitrone 2 Stk;olivenöl 4 EL;frühlingszwiebeln 2 Stk|Bulgur mit kochendem Wasser übergießen und 10 Minuten quellen lassen.^Petersilie und Minze fein hacken, Tomaten, Gurke und Frühlingszwiebeln sehr klein würfeln.^Alles mit Zitronensaft, Olivenöl, Salz und Pfeffer mischen.
Gefüllte Auberginen|🍆|orientalisch|main|50|2|2|ofen,herzhaft|7,8,9|aubergine 2 Stk;hackfleisch 250 g;zwiebel 1 Stk;tomaten 2 Stk;knoblauch 2 Zehe;zimt 0.5 TL;paprikapulver 1 TL;feta 80 g;petersilie 0.5 Bund;olivenöl 3 EL|Auberginen halbieren, Fruchtfleisch etwas aushöhlen und würfeln. Hälften mit Öl bestreichen und 15 Minuten bei 200 Grad backen.^Hack mit Zwiebel, Knoblauch, Auberginenwürfeln und Gewürzen anbraten. Tomaten zugeben.^Füllung in die Auberginen geben, mit Feta bestreuen und weitere 15 Minuten backen. Mit Petersilie servieren.
Moussaka|🍆|griechisch|main|70|3|2|ofen,herzhaft,comfort|7,8,9|aubergine 2 Stk;kartoffeln 400 g;hackfleisch 300 g;tomaten_dose 1 Dose;zwiebel 1 Stk;milch 400 ml;butter 30 g;mehl 30 g;gouda 60 g;zimt 0.5 TL;olivenöl 3 EL;muskat 1 Prise|Auberginen und Kartoffeln in Scheiben schneiden und im Olivenöl von beiden Seiten anbraten.^Hack mit Zwiebel anbraten, Tomaten und Zimt zugeben und 15 Minuten köcheln.^Aus Butter, Mehl und Milch eine Béchamel kochen, mit Muskat würzen.^Gemüse und Hacksauce schichten, mit Béchamel und Käse abschließen. Bei 190 Grad 35 Minuten backen.
Schweinefilet-Spieße mit Tzatziki|🍢|griechisch|main|40|2|1|pfanne,herzhaft|-|schweinefilet 400 g;paprika 1 Stk;zwiebel 1 Stk;joghurt 200 g;gurke 0.5 Stk;knoblauch 2 Zehe;oregano 1 TL;zitrone 1 Stk;olivenöl 2 EL;fladenbrot 2 Stk|Fleisch würfeln und mit Olivenöl, Oregano, Zitronensaft, einer gehackten Knoblauchzehe, Salz und Pfeffer marinieren.^Mit Paprika- und Zwiebelstücken auf Spieße stecken und in der Pfanne oder auf dem Grill 10 Minuten braten.^Gurke raspeln, mit Joghurt, restlichem Knoblauch und Salz zu Tzatziki verrühren. Mit Fladenbrot servieren.
Ofenbohnen mit Feta|🫘|griechisch|main|50|2|1|ofen,leicht|-|weiße_bohnen 2 Dose;tomaten_dose 1 Dose;zwiebel 1 Stk;knoblauch 2 Zehe;möhren 1 Stk;oregano 1 TL;feta 80 g;olivenöl 3 EL;petersilie 0.5 Bund|Zwiebel, Knoblauch und Möhre würfeln, im Olivenöl andünsten.^Tomaten, Oregano und abgetropfte Bohnen zugeben, in eine Form füllen.^Feta darüber bröckeln. Bei 200 Grad 25 Minuten backen. Mit Petersilie servieren.
Spinat-Feta-Taschen|🥧|griechisch|main|45|2|2|ofen|-|blätterteig 1 Stk;spinat 300 g;feta 150 g;zwiebel 1 Stk;eier 1 Stk;dill 0.5 Bund;muskat 1 Prise;olivenöl 1 EL|Zwiebel in Olivenöl andünsten, Spinat zugeben und zusammenfallen lassen. Gut ausdrücken.^Mit zerbröckeltem Feta, Dill, Muskat, Salz und Pfeffer mischen.^Blätterteig in Quadrate schneiden, Füllung daraufgeben, zu Dreiecken zusammenklappen und mit verquirltem Ei bestreichen. Bei 200 Grad 20 Minuten backen.
Zitronenhähnchen mit Oregano-Kartoffeln|🍋|griechisch|main|50|2|1|ofen,herzhaft|-|hähnchenschenkel 600 g;kartoffeln 500 g;zitrone 2 Stk;knoblauch 3 Zehe;oregano 2 TL;olivenöl 3 EL;brühe 150 ml|Kartoffeln in Spalten schneiden und in eine Form geben. Hähnchenschenkel darauflegen.^Mit Olivenöl, Zitronensaft, Knoblauch, Oregano, Salz und Pfeffer vermischen und angießen.^Brühe zugeben. Bei 200 Grad 40 Minuten backen, dabei einmal wenden.
Ratatouille|🍆|mediterran|main|45|2|1|eintopf,leicht|7,8,9|aubergine 1 Stk;zucchini 1 Stk;paprika 2 Stk;tomaten 3 Stk;zwiebel 1 Stk;knoblauch 2 Zehe;thymian 0.5 Bund;olivenöl 3 EL;brot 4 Scheibe|Gemüse in gleichmäßige Würfel schneiden.^Zwiebel und Knoblauch im Olivenöl andünsten. Aubergine, Paprika und Zucchini nacheinander zugeben und anbraten.^Tomaten und Thymian zugeben und 20 Minuten köcheln. Mit Brot servieren.
Gebackener Feta mit Tomaten|🧀|mediterran|main|30|2|1|ofen,leicht|-|feta 200 g;cherrytomaten 300 g;knoblauch 2 Zehe;olivenöl 3 EL;oregano 1 TL;chiliflocken 0.5 TL;fladenbrot 2 Stk|Tomaten und Knoblauch in eine Form geben, Feta in die Mitte legen.^Mit Olivenöl, Oregano und Chili beträufeln. Bei 200 Grad 20 Minuten backen.^Alles verrühren und mit Fladenbrot servieren.
Spanische Tortilla|🥚|mediterran|main|35|2|1|pfanne,comfort|-|kartoffeln 500 g;eier 6 Stk;zwiebel 1 Stk;olivenöl 5 EL|Kartoffeln und Zwiebel in dünne Scheiben schneiden und im Olivenöl bei mittlerer Hitze 15 Minuten weich garen.^Eier verquirlen, salzen, mit den Kartoffeln vermischen.^In der Pfanne bei kleiner Hitze 6 Minuten stocken lassen, mit einem Teller wenden und von der anderen Seite 4 Minuten braten.
Paella-Pfanne|🥘|mediterran|main|45|2|2|reis,pfanne|-|risottoreis 200 g;hähnchen 250 g;garnelen 150 g;paprika 1 Stk;erbsen 80 g;zwiebel 1 Stk;knoblauch 2 Zehe;paprikapulver 2 TL;brühe 500 ml;zitrone 1 Stk;olivenöl 3 EL|Hähnchen würfeln und im Olivenöl anbraten. Zwiebel, Knoblauch und Paprika zugeben.^Reis und Paprikapulver zugeben, kurz anrösten. Heiße Brühe angießen und 15 Minuten ohne Rühren garen.^Garnelen und Erbsen auflegen und 5 Minuten zugedeckt garen. Mit Zitronenspalten servieren.
Salade Niçoise|🥗|mediterran|salad|20|2|1|leicht,schnell|-|thunfisch 1 Dose;eier 2 Stk;kartoffeln 300 g;tomaten 2 Stk;oliven 40 g;salat 0.5 Stk;kapern 1 EL;olivenöl 3 EL;essig 1 EL;senf 1 TL|Kartoffeln und Eier kochen. Kartoffeln in Scheiben, Eier in Viertel schneiden.^Aus Olivenöl, Essig, Senf, Salz und Pfeffer ein Dressing rühren.^Salat, Tomaten, Kartoffeln, Eier, Oliven, Kapern und Thunfisch anrichten und mit dem Dressing beträufeln.
Gazpacho|🍅|mediterran|soup|15|2|1|suppe,leicht,schnell|6,7,8,9|tomaten 6 Stk;gurke 1 Stk;paprika 1 Stk;knoblauch 1 Zehe;olivenöl 3 EL;essig 2 EL;brot 1 Scheibe|Gemüse grob schneiden. Brot kurz einweichen.^Alles zusammen mit Olivenöl, Essig, Salz und Pfeffer fein pürieren.^Mindestens 30 Minuten kalt stellen und kalt servieren.
Hähnchen mit Artischocken und Penne|🍗|mediterran|main|40|2|1|pfanne,herzhaft|-|hähnchen 400 g;artischocken 200 g;oliven 50 g;tomaten_dose 1 Dose;zwiebel 1 Stk;knoblauch 2 Zehe;olivenöl 2 EL;penne 200 g|Penne kochen.^Hähnchen würfeln und im Olivenöl anbraten. Zwiebel und Knoblauch zugeben.^Tomaten, abgetropfte Artischocken und Oliven zugeben und 10 Minuten köcheln. Mit den Nudeln mischen.
Ofen-Kabeljau mit Tomaten und Kartoffeln|🐟|mediterran|main|30|2|1|ofen,leicht|-|kabeljau 400 g;cherrytomaten 250 g;oliven 40 g;kapern 1 EL;knoblauch 1 Zehe;zitrone 0.5 Stk;olivenöl 2 EL;kartoffeln 400 g;basilikum 0.5 Bund|Kartoffeln in dünne Scheiben schneiden und mit Olivenöl bei 200 Grad 15 Minuten vorbacken.^Fisch, Tomaten, Oliven, Kapern und Knoblauch dazugeben.^Weitere 12 Minuten backen. Mit Zitronensaft und Basilikum servieren.
Cheeseburger|🍔|international|main|30|2|1|pfanne,herzhaft|-|hackfleisch 300 g;brötchen 2 Stk;gouda 60 g;tomaten 1 Stk;salat 0.5 Stk;zwiebel 0.5 Stk;ketchup 2 EL;senf 1 TL;mayo 1 EL|Hack mit Salz und Pfeffer würzen, zu zwei Patties formen.^In einer heißen Pfanne 4 Minuten pro Seite braten, Käse zum Schluss auflegen und schmelzen lassen.^Brötchen aufschneiden und anrösten. Mit Sauce, Salat, Tomate und Zwiebel belegen.
Ofenkartoffeln mit Kräuterquark|🥔|international|main|55|2|1|ofen,leicht|-|kartoffeln 800 g;quark 300 g;schnittlauch 1 Bund;olivenöl 3 EL;paprikapulver 1 TL;zwiebel 0.5 Stk|Kartoffeln waschen, halbieren, mit Olivenöl, Paprikapulver und Salz mischen.^Bei 200 Grad 40 Minuten backen.^Quark mit Schnittlauch, gehackter Zwiebel, Salz und Pfeffer verrühren und dazu servieren.
Caesar Salad mit Hähnchen|🥗|international|salad|25|2|1|leicht|-|hähnchen 250 g;salat 1 Stk;parmesan 40 g;brot 2 Scheibe;joghurt 3 EL;zitrone 0.5 Stk;knoblauch 1 Zehe;senf 1 TL;olivenöl 2 EL|Hähnchen mit Salz und Pfeffer würzen und in der Pfanne 6 Minuten pro Seite braten. In Streifen schneiden.^Brot würfeln und in Olivenöl knusprig rösten.^Joghurt, Zitronensaft, Knoblauch, Senf und die Hälfte des Parmesans zum Dressing verrühren. Alles mit Salat mischen und mit restlichem Parmesan bestreuen.
Gemüse-Quiche|🥧|international|main|60|3|2|ofen|-|blätterteig 1 Stk;zucchini 1 Stk;paprika 1 Stk;zwiebel 1 Stk;eier 3 Stk;sahne 150 ml;gouda 80 g;muskat 1 Prise|Teig in eine gefettete Form legen und mehrfach einstechen.^Gemüse würfeln und 5 Minuten anbraten, auf dem Teig verteilen.^Eier, Sahne, Käse, Muskat, Salz und Pfeffer verrühren und darübergießen. Bei 190 Grad 35 Minuten backen.
Käse-Lauch-Suppe mit Hack|🥣|international|soup|35|3|1|suppe,herzhaft|-|lauch 2 Stk;hackfleisch 300 g;frischkäse 200 g;brühe 700 ml;zwiebel 1 Stk;sahne 100 ml;pfeffer 1 TL|Hack mit gewürfelter Zwiebel krümelig braten.^Lauch in Ringen zugeben und kurz mitbraten. Brühe zugeben und 10 Minuten köcheln.^Frischkäse und Sahne einrühren, mit Salz und Pfeffer abschmecken.
Club Sandwich|🥪|international|main|20|2|1|schnell|-|toast 6 Scheibe;hähnchen 200 g;speck 60 g;tomaten 1 Stk;salat 0.5 Stk;mayo 2 EL;eier 1 Stk|Hähnchen braten und in dünne Scheiben schneiden. Speck knusprig braten. Ei hart kochen und schneiden.^Toast rösten und mit Mayo bestreichen.^Mit Hähnchen, Speck, Ei, Tomate und Salat belegen und zu Sandwiches schichten.
Mac and Cheese|🧀|international|main|30|2|1|pasta,comfort|-|nudeln 250 g;gouda 150 g;milch 300 ml;butter 30 g;mehl 30 g;senf 1 TL;muskat 1 Prise;paprikapulver 0.5 TL|Nudeln kochen.^Butter schmelzen, Mehl einrühren, Milch nach und nach zugeben und zu einer Sauce kochen.^Käse, Senf, Muskat und Paprikapulver einrühren. Nudeln unterheben.
Hähnchen-Nuggets mit Kartoffelspalten|🍗|international|main|45|2|1|ofen,comfort|-|hähnchen 400 g;semmelbrösel 6 EL;eier 1 Stk;mehl 3 EL;kartoffeln 600 g;paprikapulver 1 TL;olivenöl 3 EL;ketchup 2 EL|Kartoffeln in Spalten schneiden, mit Olivenöl und Paprikapulver mischen und bei 200 Grad 35 Minuten backen.^Hähnchen in Stücke schneiden, nacheinander in Mehl, verquirltem Ei und Semmelbröseln wenden.^Auf ein Blech legen und die letzten 20 Minuten mitbacken, einmal wenden. Mit Ketchup servieren.
Reispfanne mit Hähnchen und Gemüse|🍚|international|main|30|2|1|pfanne,reis|-|hähnchen 350 g;tk_gemüse 400 g;reis 180 g;knoblauch 2 Zehe;sojasauce 2 EL;öl 2 EL;paprikapulver 1 TL|Reis kochen.^Hähnchen würfeln und im Öl anbraten. Knoblauch und Gemüse zugeben und 8 Minuten braten.^Mit Sojasauce und Paprikapulver würzen und mit Reis servieren.
Pilzpfanne mit Ei auf Toast|🍄|international|main|20|2|1|pfanne,schnell|-|champignons 400 g;eier 4 Stk;toast 4 Scheibe;butter 20 g;knoblauch 1 Zehe;petersilie 0.5 Bund;zwiebel 1 Stk|Pilze in Scheiben schneiden und in Butter kräftig braten. Zwiebel und Knoblauch zugeben.^Eier daruntergeben und stocken lassen. Mit Salz, Pfeffer und Petersilie würzen.^Toast rösten und die Pilz-Eier darauf servieren.
Linsen-Bolognese|🍝|international|main|40|2|1|pasta,leicht|-|spaghetti 200 g;linsen_rot 150 g;tomaten_dose 1 Dose;zwiebel 1 Stk;möhren 1 Stk;knoblauch 2 Zehe;tomatenmark 2 EL;oregano 1 TL;brühe 300 ml;olivenöl 2 EL|Zwiebel, Möhre und Knoblauch fein würfeln und im Olivenöl anbraten. Tomatenmark zugeben.^Linsen, Tomaten, Brühe und Oregano zugeben und 20 Minuten köcheln, bis die Sauce dick ist.^Spaghetti kochen und mit der Sauce servieren.
Ofengemüse mit Quark-Dip|🥕|international|main|45|2|1|ofen,leicht|-|süßkartoffeln 1 Stk;möhren 2 Stk;blumenkohl 0.5 Stk;zwiebel 1 Stk;olivenöl 3 EL;paprikapulver 1 TL;kreuzkümmel 1 TL;quark 250 g;zitrone 0.5 Stk;petersilie 0.5 Bund|Gemüse in Stücke schneiden, mit Olivenöl, Paprikapulver, Kreuzkümmel, Salz und Pfeffer mischen.^Auf einem Blech bei 210 Grad 30 Minuten rösten.^Quark mit Zitronensaft, gehackter Petersilie und Salz verrühren und dazu servieren.
Quinoa-Bowl mit Röstgemüse|🥗|international|main|35|2|1|bowl,leicht,ofen|-|quinoa 150 g;süßkartoffeln 1 Stk;paprika 1 Stk;zucchini 1 Stk;kichererbsen 0.5 Dose;avocado 1 Stk;zitrone 0.5 Stk;olivenöl 2 EL;sesam 1 EL;tahini 1 EL|Gemüse würfeln, mit Olivenöl, Salz und Pfeffer auf einem Blech bei 210 Grad 25 Minuten rösten. Kichererbsen die letzten 10 Minuten mitrösten.^Quinoa nach Packung kochen.^Tahini mit Zitronensaft und etwas Wasser zum Dressing verrühren. Alles in Schalen anrichten, mit Avocado und Sesam toppen.
Brokkoli-Cremesuppe|🥦|international|soup|30|2|1|suppe,comfort|-|brokkoli 500 g;kartoffeln 1 Stk;zwiebel 1 Stk;brühe 600 ml;sahne 100 ml;muskat 1 Prise;butter 10 g|Zwiebel in Butter andünsten. Kartoffelwürfel, Brokkoli und Brühe zugeben und 15 Minuten kochen.^Pürieren, Sahne zugeben und mit Muskat, Salz und Pfeffer abschmecken.
Möhren-Ingwer-Suppe|🥕|international|soup|30|2|1|suppe,leicht|-|möhren 500 g;ingwer 20 g;zwiebel 1 Stk;kokosmilch 0.5 Dose;brühe 500 ml;orange 1 Stk;olivenöl 1 EL|Zwiebel, Möhren und Ingwer würfeln und im Olivenöl andünsten.^Brühe zugeben und 20 Minuten kochen.^Kokosmilch und Orangensaft zugeben, pürieren und mit Salz und Pfeffer abschmecken.
Zucchini-Cremesuppe|🥒|international|soup|25|2|1|suppe,leicht,schnell|6,7,8,9|zucchini 3 Stk;zwiebel 1 Stk;kartoffeln 1 Stk;brühe 600 ml;frischkäse 80 g;basilikum 0.5 Bund;olivenöl 1 EL|Zwiebel, Zucchini und Kartoffel würfeln und im Olivenöl andünsten.^Brühe zugeben und 12 Minuten kochen.^Frischkäse und Basilikum zugeben, pürieren und abschmecken.
Rote-Bete-Feta-Salat|🥗|deutsch|salad|15|2|1|leicht|-|rote_bete 400 g;feta 100 g;walnüsse 30 g;apfel 1 Stk;olivenöl 2 EL;essig 2 EL;honig 1 TL;rucola 40 g|Rote Bete und Apfel in Scheiben oder Würfel schneiden.^Aus Olivenöl, Essig, Honig, Salz und Pfeffer ein Dressing rühren.^Alles mit Rucola mischen, Feta und Walnüsse darüber geben.
Nudelsalat|🥗|deutsch|salad|25|3|1|leicht|-|nudeln 250 g;schinken 100 g;gurke 0.5 Stk;mais 0.5 Dose;erbsen 100 g;joghurt 4 EL;mayo 2 EL;essig 2 EL;senf 1 TL;schnittlauch 0.5 Bund|Nudeln kochen und abschrecken. Erbsen kurz überbrühen.^Joghurt, Mayo, Essig, Senf, Salz und Pfeffer zu einem Dressing verrühren.^Schinken und Gurke würfeln. Alles mit dem Dressing mischen und 15 Minuten durchziehen lassen.
Linsensalat|🥗|deutsch|salad|25|2|1|leicht|-|linsen_braun 200 g;möhren 1 Stk;gurke 0.5 Stk;zwiebel 0.5 Stk;essig 2 EL;olivenöl 3 EL;senf 1 TL;petersilie 0.5 Bund;feta 60 g|Linsen in Wasser 20 Minuten bissfest kochen, abgießen.^Möhre, Gurke und Zwiebel fein würfeln. Aus Essig, Öl, Senf, Salz und Pfeffer ein Dressing rühren.^Alles mischen, Feta darüber bröseln und mit Petersilie servieren.
Porridge mit Apfel und Zimt|🥣|deutsch|breakfast|10|1|1|schnell,süß|-|haferflocken 60 g;milch 250 ml;apfel 1 Stk;zimt 0.5 TL;honig 1 TL;walnüsse 10 g|Haferflocken mit Milch unter Rühren 5 Minuten köcheln.^Apfel raspeln und mit Zimt unterrühren.^Mit Honig und Walnüssen servieren.
Joghurt-Bowl mit Obst und Nüssen|🥣|international|breakfast|5|1|1|schnell,süß,leicht|-|joghurt 200 g;banane 1 Stk;beeren 80 g;haferflocken 30 g;honig 1 TL;mandeln 15 g|Joghurt in eine Schale geben.^Banane in Scheiben schneiden und mit Beeren, Haferflocken und Mandeln darauf verteilen. Mit Honig beträufeln.
French Toast|🍞|international|breakfast|15|2|1|pfanne,süß|-|toast 4 Scheibe;eier 2 Stk;milch 100 ml;zimt 0.5 TL;butter 20 g;zucker 1 TL;beeren 100 g|Eier mit Milch, Zimt und Zucker verquirlen.^Toast kurz darin wenden.^In Butter von beiden Seiten goldbraun braten. Mit Beeren servieren.
Rührei mit Räucherlachs|🍳|international|breakfast|10|2|1|schnell,pfanne|-|eier 4 Stk;räucherlachs 100 g;schnittlauch 0.5 Bund;butter 10 g;frischkäse 2 EL|Eier mit Frischkäse, Salz und Pfeffer verquirlen.^In Butter bei kleiner Hitze unter Rühren cremig stocken lassen.^Mit Lachsstreifen und Schnittlauch anrichten.
Bananen-Pancakes|🥞|international|breakfast|15|2|1|pfanne,süß,schnell|-|banane 2 Stk;eier 2 Stk;haferflocken 60 g;backpulver 0.5 TL;zimt 0.5 TL;butter 10 g;beeren 80 g|Bananen zerdrücken. Mit Eiern, Haferflocken, Backpulver und Zimt zu einem Teig verrühren.^In Butter kleine Pancakes 2 Minuten pro Seite backen.^Mit Beeren servieren.
Quark-Bowl|🥣|deutsch|breakfast|5|1|1|schnell,leicht|-|quark 250 g;apfel 1 Stk;haferflocken 30 g;honig 1 TL;walnüsse 10 g;zimt 0.25 TL|Quark mit Honig und Zimt verrühren.^Apfel würfeln und mit Haferflocken und Walnüssen darauf geben.
Herzhaftes Frühstücksbrötchen|🥖|deutsch|breakfast|10|2|1|schnell|-|brötchen 4 Stk;eier 2 Stk;schinken 80 g;frischkäse 2 EL;gurke 0.5 Stk;tomaten 1 Stk|Eier hart kochen.^Brötchen aufschneiden und mit Frischkäse bestreichen.^Mit Schinken, Gurken, Tomaten und Eierscheiben belegen.
Chia-Pudding mit Mango|🥥|international|breakfast|5|2|1|süß,leicht|-|chiasamen 50 g;milch 300 ml;honig 1 EL;mango 1 Stk;kokosraspeln 2 EL|Chiasamen mit Milch und Honig verrühren und mindestens 2 Stunden oder über Nacht kühl stellen.^Mango würfeln und mit Kokosraspeln auf dem Pudding verteilen.
Königsberger Klopse|🧆|deutsch|main|50|3|2|comfort,herzhaft|-|hackfleisch 500 g;brötchen 1 Stk;zwiebel 1 Stk;eier 1 Stk;brühe 700 ml;butter 30 g;mehl 30 g;sahne 100 ml;kapern 2 EL;zitrone 0.5 Stk;kartoffeln 700 g|Brötchen einweichen und ausdrücken. Mit Hack, gewürfelter Zwiebel, Ei, Salz und Pfeffer verkneten und Klopse formen.^Brühe aufkochen, Klopse 15 Minuten gar ziehen lassen. Herausnehmen, Brühe aufheben.^Butter schmelzen, Mehl einrühren, 400 ml Brühe angießen und binden. Sahne, Kapern und Zitronensaft zugeben, Klopse hineingeben. Mit Salzkartoffeln servieren.
Gulaschsuppe|🍲|deutsch|soup|75|3|2|suppe,eintopf,herzhaft|-|gulasch 500 g;zwiebel 2 Stk;paprika 2 Stk;kartoffeln 300 g;tomatenmark 2 EL;paprikapulver 2 TL;kreuzkümmel 1 TL;brühe 800 ml;knoblauch 2 Zehe;öl 2 EL|Fleisch in Öl kräftig anbraten. Gewürfelte Zwiebeln und Knoblauch zugeben und bräunen.^Tomatenmark und Gewürze einrühren, Brühe angießen und 45 Minuten zugedeckt köcheln.^Paprika und Kartoffeln würfeln, zugeben und weitere 20 Minuten garen. Mit Salz und Pfeffer abschmecken.
Schnitzel mit Bratkartoffeln|🍖|deutsch|main|45|2|2|pfanne,herzhaft|-|schweineschnitzel 2 Stk;mehl 3 EL;eier 1 Stk;semmelbrösel 6 EL;kartoffeln 600 g;zwiebel 1 Stk;speck 50 g;zitrone 0.5 Stk;butter 30 g;öl 3 EL|Kartoffeln kochen, abkühlen lassen und in Scheiben schneiden.^Schnitzel flach klopfen, salzen, nacheinander in Mehl, Ei und Semmelbröseln wenden.^In Butter und Öl je 3 Minuten pro Seite goldbraun braten.^Speck und Zwiebel anbraten, Kartoffeln zugeben und knusprig braten. Mit Zitrone servieren.
Hühnerfrikassee|🍗|deutsch|main|45|3|1|comfort,reis|-|hähnchen 450 g;champignons 200 g;erbsen 100 g;möhren 1 Stk;butter 30 g;mehl 30 g;brühe 400 ml;sahne 100 ml;zitrone 0.5 Stk;reis 200 g|Hähnchen in Brühe 15 Minuten garen, herausnehmen und zerzupfen. Brühe aufheben.^Butter schmelzen, Pilze und Möhrenwürfel anbraten, Mehl einrühren und mit Brühe und Sahne aufgießen.^Hähnchen und Erbsen zugeben, 5 Minuten köcheln, mit Zitronensaft, Salz und Pfeffer abschmecken. Mit Reis servieren.
Currywurst mit Ofenkartoffeln|🌭|deutsch|main|40|2|1|ofen,herzhaft|-|bratwurst 4 Stk;kartoffeln 600 g;tomatenmark 3 EL;ketchup 3 EL;curry 2 TL;paprikapulver 1 TL;zwiebel 1 Stk;essig 1 EL;olivenöl 2 EL|Kartoffeln in Spalten schneiden, mit Öl und Salz bei 210 Grad 30 Minuten backen.^Zwiebel würfeln, andünsten, Tomatenmark, Ketchup, Curry, Paprikapulver, Essig und 100 ml Wasser zugeben und 10 Minuten köcheln.^Würste braten, in Stücke schneiden und mit der Sauce und den Kartoffeln servieren.
Kartoffelgratin mit Rosenkohl|🥔|deutsch|main|65|3|1|ofen,comfort|10,11,12,1,2|kartoffeln 700 g;rosenkohl 300 g;sahne 250 ml;milch 100 ml;gouda 100 g;knoblauch 1 Zehe;muskat 1 Prise;butter 10 g|Kartoffeln in dünne Scheiben schneiden. Rosenkohl putzen, halbieren und 5 Minuten vorkochen.^Form mit Butter und Knoblauch ausreiben, Kartoffeln und Rosenkohl einschichten.^Sahne und Milch mit Salz, Pfeffer und Muskat verrühren, darübergießen, Käse darauf. Bei 180 Grad 45 Minuten backen.
Rosenkohl-Pfanne mit Speck|🥬|deutsch|main|25|2|1|pfanne,herzhaft|10,11,12,1,2|rosenkohl 500 g;speck 80 g;kartoffeln 400 g;zwiebel 1 Stk;senf 1 TL;sahne 80 ml;muskat 1 Prise|Kartoffeln kochen und würfeln. Rosenkohl putzen und halbieren.^Speck auslassen, Zwiebel und Rosenkohl zugeben und 8 Minuten braten.^Kartoffeln zugeben, mit Sahne, Senf, Muskat, Salz und Pfeffer abschmecken.
Spargel mit Kartoffeln und Sauce Hollandaise|🌿|deutsch|main|45|2|2|leicht|4,5,6|spargel 600 g;kartoffeln 500 g;butter 100 g;eier 2 Stk;zitrone 0.5 Stk;schinken 100 g|Spargel schälen und in Salzwasser mit etwas Butter 12 Minuten garen. Kartoffeln kochen.^Eigelbe mit Zitronensaft und 2 EL Wasser über dem Wasserbad cremig aufschlagen. Geschmolzene Butter langsam einrühren, salzen.^Spargel mit Kartoffeln, Schinken und Sauce servieren.
Lachs aus dem Ofen mit Gemüse|🐟|international|main|35|2|1|ofen,leicht|-|lachs 300 g;kartoffeln 400 g;brokkoli 250 g;zitrone 1 Stk;knoblauch 1 Zehe;dill 0.5 Bund;olivenöl 3 EL|Kartoffeln würfeln, mit Olivenöl und Salz bei 200 Grad 15 Minuten vorbacken.^Brokkoli und Lachs dazugeben, mit Zitronensaft, Knoblauch und Öl beträufeln.^Weitere 15 Minuten backen. Mit Dill bestreuen.
Toast Hawaii|🍍|international|main|15|2|1|schnell,ofen|-|toast 4 Scheibe;schinken 4 Scheibe;ananas_dose 4 Stk;gouda 100 g;butter 10 g|Toast leicht rösten und mit Butter bestreichen.^Mit Schinken, Ananas und Käse belegen.^Im Ofen bei 220 Grad 6 Minuten überbacken, bis der Käse zerlaufen ist.
Schweinegulasch mit Nudeln|🍝|deutsch|main|70|3|2|herzhaft,comfort|-|gulasch 500 g;zwiebel 2 Stk;paprika 1 Stk;tomatenmark 2 EL;paprikapulver 2 TL;brühe 400 ml;nudeln 300 g;öl 2 EL|Fleisch im Öl anbraten, Zwiebeln zugeben und bräunen.^Tomatenmark und Paprikapulver einrühren, mit Brühe ablöschen und 40 Minuten zugedeckt schmoren.^Paprikawürfel zugeben und 10 Minuten garen. Nudeln kochen und dazu servieren.
Tomaten-Mozzarella-Hähnchen|🍅|italienisch|main|35|2|1|ofen,leicht|-|hähnchen 400 g;tomaten 3 Stk;mozzarella 125 g;basilikum 0.5 Bund;olivenöl 2 EL;knoblauch 1 Zehe;reis 150 g|Hähnchen mit Salz und Pfeffer würzen und im Öl auf beiden Seiten 4 Minuten anbraten.^In eine Form legen, mit Tomatenscheiben und Mozzarella belegen. Bei 200 Grad 15 Minuten überbacken.^Mit Basilikum und Reis servieren.
Bauernfrühstück|🍳|deutsch|breakfast|25|2|1|pfanne,herzhaft|-|kartoffeln 400 g;eier 4 Stk;speck 60 g;zwiebel 1 Stk;schnittlauch 0.5 Bund;butter 10 g|Kartoffeln in Scheiben schneiden und in Butter knusprig braten. Speck und Zwiebel zugeben.^Eier verquirlen, salzen, über die Kartoffeln gießen und stocken lassen.^Mit Schnittlauch bestreuen.
Waffeln|🧇|deutsch|dessert|30|3|1|süß,comfort|-|mehl 250 g;butter 125 g;eier 3 Stk;milch 250 ml;zucker 3 EL;backpulver 1 TL;puderzucker 2 EL;beeren 150 g|Weiche Butter mit Zucker und Eiern schaumig rühren.^Mehl und Backpulver abwechselnd mit der Milch einrühren.^Im Waffeleisen goldbraun backen. Mit Puderzucker und Beeren servieren.
Tiramisu|🍰|italienisch|dessert|30|4|1|süß,kühl|-|mascarpone 500 g;löffelbiskuit 200 g;eier 3 Stk;zucker 60 g;espresso 200 ml;kakao 2 EL|Eigelbe mit Zucker cremig schlagen, Mascarpone unterrühren. Eiweiß steif schlagen und unterheben.^Löffelbiskuits kurz in kalten Espresso tauchen und eine Form damit auslegen.^Abwechselnd Creme und Biskuits schichten. Mindestens 4 Stunden kalt stellen, vor dem Servieren mit Kakao bestäuben.
Panna Cotta mit Beerensauce|🍮|italienisch|dessert|20|4|1|süß,kühl|-|sahne 400 ml;milch 100 ml;zucker 50 g;gelatine 4 Stk;vanillezucker 1 Pck;beeren 200 g|Gelatine in kaltem Wasser einweichen.^Sahne, Milch, Zucker und Vanillezucker erhitzen, nicht kochen. Gelatine ausdrücken und darin auflösen.^In Gläser füllen und mindestens 4 Stunden kühlen. Beeren mit etwas Zucker kurz aufkochen und darübergeben.
Mousse au Chocolat|🍫|französisch|dessert|25|4|2|süß,kühl|-|schokolade 200 g;eier 3 Stk;sahne 200 ml;zucker 2 EL|Schokolade schmelzen und etwas abkühlen lassen, Eigelbe einrühren.^Sahne steif schlagen. Eiweiß mit Zucker steif schlagen.^Beides vorsichtig unter die Schokolade heben. Mindestens 3 Stunden kühlen.
Crème Caramel|🍮|französisch|dessert|60|4|2|süß,ofen,kühl|-|milch 500 ml;eier 3 Stk;zucker 120 g;vanillezucker 1 Pck|60 g Zucker karamellisieren und in Förmchen gießen.^Milch erhitzen, Eier mit restlichem Zucker und Vanillezucker verrühren und die Milch einrühren.^In die Förmchen füllen, im Wasserbad bei 150 Grad 40 Minuten stocken lassen. Auskühlen, stürzen.
Crème brûlée|🍮|französisch|dessert|55|4|2|süß,ofen|-|sahne 400 ml;eier 4 Stk;zucker 80 g;vanillezucker 1 Pck|Sahne mit Vanillezucker erhitzen. Eigelbe mit 50 g Zucker verrühren und die Sahne einrühren.^In flache Förmchen füllen und im Wasserbad bei 150 Grad 35 Minuten garen. Auskühlen lassen.^Mit restlichem Zucker bestreuen und mit dem Gasbrenner oder unter dem heißen Grill karamellisieren.
Kaiserschmarren|🥞|deutsch|dessert|30|3|2|süß,pfanne,comfort|-|mehl 150 g;milch 250 ml;eier 4 Stk;zucker 2 EL;butter 30 g;rosinen 40 g;puderzucker 2 EL;apfelmus 150 g|Eigelbe mit Milch, Mehl und Zucker verrühren. Eiweiß steif schlagen und unterheben.^Butter in einer Pfanne erhitzen, Teig hineingeben, Rosinen darüberstreuen und bei mittlerer Hitze 4 Minuten backen.^Wenden, mit zwei Gabeln zerreißen und von allen Seiten goldbraun braten. Mit Puderzucker und Apfelmus servieren.
Apfelstrudel|🍎|deutsch|dessert|55|4|2|süß,ofen|-|blätterteig 1 Stk;apfel 4 Stk;rosinen 40 g;zimt 1 TL;zucker 3 EL;mandeln 30 g;eier 1 Stk;puderzucker 1 EL|Äpfel schälen und in dünne Scheiben schneiden. Mit Zucker, Zimt, Rosinen und Mandeln mischen.^Teig ausrollen, Füllung darauf verteilen, aufrollen und mit Ei bestreichen.^Bei 190 Grad 35 Minuten backen. Mit Puderzucker bestäuben.
Milchreis mit Zimt und Zucker|🍚|deutsch|dessert|35|2|1|süß,comfort|-|milchreis 150 g;milch 600 ml;zucker 2 EL;zimt 1 TL;butter 10 g|Milch mit Zucker aufkochen, Reis einrühren und bei kleiner Hitze 25 Minuten unter häufigem Rühren quellen lassen.^Mit Butter verfeinern, mit Zimt und Zucker bestreuen.
Grießbrei mit Kirschen|🍒|deutsch|dessert|15|2|1|süß,schnell,comfort|-|grieß 60 g;milch 500 ml;zucker 2 EL;vanillezucker 1 Pck;kirschen_glas 200 g;zimt 0.5 TL|Milch mit Zucker und Vanillezucker aufkochen. Grieß einrühren und 3 Minuten quellen lassen.^Kirschen erwärmen und mit Zimt darübergeben.
Rote Grütze|🍓|deutsch|dessert|25|4|1|süß,kühl|6,7,8,9|beeren 500 g;zucker 60 g;speisestärke 3 EL;vanillezucker 1 Pck;milch 200 ml|Beeren mit Zucker und 150 ml Wasser aufkochen.^Stärke in kaltem Wasser anrühren, einrühren und kurz aufkochen.^In Schalen füllen, abkühlen lassen. Milch mit Vanillezucker dazu reichen.
Vanillepudding|🍮|deutsch|dessert|15|3|1|süß,schnell|-|milch 500 ml;puddingpulver 1 Pck;zucker 3 EL;beeren 100 g|5 EL Milch mit Puddingpulver und Zucker glatt rühren.^Restliche Milch aufkochen, angerührtes Pulver einrühren und unter Rühren aufkochen.^In Schälchen füllen und kalt oder warm mit Beeren essen.
Schokopudding|🍫|deutsch|dessert|15|3|1|süß,schnell|-|milch 500 ml;kakao 2 EL;speisestärke 3 EL;zucker 3 EL;schokolade 50 g|Stärke, Kakao und Zucker mit etwas kalter Milch glatt rühren.^Restliche Milch aufkochen, die Mischung einrühren und 1 Minute köcheln. Gehackte Schokolade einrühren.^In Schälchen kalt stellen.
Bananenpudding im Glas|🍌|international|dessert|25|4|1|süß,kühl|-|milch 500 ml;puddingpulver 1 Pck;zucker 3 EL;banane 3 Stk;butterkeks 100 g;sahne 150 ml|Pudding aus Milch, Puddingpulver und Zucker kochen und abkühlen lassen.^Sahne steif schlagen und unterheben. Bananen in Scheiben schneiden, Kekse grob brechen.^Pudding, Bananen und Kekse schichtweise in Gläser geben und 1 Stunde kühlen.
Quarkspeise mit Beeren|🍓|deutsch|dessert|10|2|1|süß,schnell,leicht|-|quark 500 g;beeren 200 g;zucker 2 EL;vanillezucker 1 Pck;zitrone 0.5 Stk|Quark mit Zucker, Vanillezucker und Zitronensaft cremig rühren.^Mit Beeren in Gläser schichten.
Bratapfel mit Vanillesauce|🍎|deutsch|dessert|50|2|1|süß,ofen|9,10,11,12,1,2|apfel 4 Stk;rosinen 30 g;mandeln 30 g;zimt 1 TL;honig 2 EL;butter 20 g;milch 250 ml;puddingpulver 1 EL;zucker 1 EL|Äpfel entkernen. Rosinen, gehackte Mandeln, Zimt, Honig und Butter mischen und in die Äpfel füllen.^Bei 180 Grad 35 Minuten backen.^Aus Milch, Puddingpulver und Zucker eine Vanillesauce kochen und dazu servieren.
Rhabarberkompott|🥣|deutsch|dessert|20|3|1|süß,leicht|4,5,6|rhabarber 500 g;zucker 80 g;vanillezucker 1 Pck;speisestärke 1 EL;joghurt 150 g|Rhabarber schälen und in Stücke schneiden. Mit Zucker und 50 ml Wasser 5 Minuten köcheln.^Stärke anrühren, einrühren und kurz aufkochen. Kalt mit Joghurt oder warm mit Vanilleeis servieren.
Schoko-Tassenkuchen|🧁|international|dessert|10|1|1|süß,schnell|-|mehl 4 EL;zucker 3 EL;kakao 2 EL;backpulver 0.5 TL;milch 4 EL;öl 3 EL;eier 1 Stk;schokolade 20 g|Alle Zutaten in einer großen Tasse glatt verrühren, Schokostücke untermischen.^In der Mikrowelle 90 Sekunden garen. Kurz abkühlen lassen.
Brownies|🍫|international|dessert|45|6|2|süß,ofen|-|schokolade 200 g;butter 150 g;zucker 150 g;eier 3 Stk;mehl 80 g;kakao 2 EL;walnüsse 50 g|Schokolade mit Butter schmelzen und kurz abkühlen lassen.^Eier mit Zucker verrühren, Schokomasse, Mehl, Kakao und Nüsse unterheben.^In eine mit Backpapier ausgelegte Form füllen und bei 180 Grad 22 Minuten backen. Innen soll er leicht feucht bleiben.
Süße Pfannkuchen mit Nuss-Nougat-Creme|🥞|deutsch|dessert|20|2|1|süß,pfanne,schnell|-|mehl 150 g;milch 250 ml;eier 2 Stk;butter 15 g;haselnussaufstrich 4 EL;banane 1 Stk|Mehl, Milch, Eier und eine Prise Salz glatt verrühren.^Portionsweise in Butter dünne Pfannkuchen backen.^Mit Nuss-Nougat-Creme bestreichen, Bananenscheiben auflegen und aufrollen.
Quark-Pancakes mit Beeren|🥞|deutsch|dessert|20|2|1|süß,pfanne|-|quark 250 g;eier 2 Stk;mehl 80 g;zucker 1 EL;backpulver 0.5 TL;butter 10 g;beeren 150 g|Quark, Eier, Mehl, Zucker und Backpulver verrühren.^Kleine Pancakes in Butter bei mittlerer Hitze 3 Minuten pro Seite backen.^Mit Beeren servieren.
Bananen-Nicecream|🍌|international|dessert|5|2|1|süß,schnell,leicht|-|banane 3 Stk;kakao 1 EL;milch 50 ml|Bananen in Scheiben schneiden und mindestens 4 Stunden einfrieren.^Mit Kakao und Milch im Mixer cremig pürieren und sofort essen.
Erdbeer-Tiramisu im Glas|🍓|italienisch|dessert|25|4|1|süß,kühl|5,6,7,8|mascarpone 250 g;quark 250 g;beeren 300 g;löffelbiskuit 150 g;zucker 3 EL;vanillezucker 1 Pck;zitrone 0.5 Stk|Mascarpone, Quark, Zucker, Vanillezucker und Zitronensaft cremig rühren.^Beeren in Stücke schneiden. Biskuits brechen.^Abwechselnd Biskuits, Beeren und Creme in Gläser schichten. 2 Stunden kühlen.
Zitronen-Joghurt-Creme|🍋|international|dessert|15|4|1|süß,kühl,schnell|-|joghurt 400 g;sahne 200 ml;zitrone 1 Stk;zucker 3 EL;butterkeks 60 g|Sahne steif schlagen. Joghurt mit Zucker, Zitronenabrieb und -saft verrühren, Sahne unterheben.^Kekse zerbröseln, abwechselnd mit der Creme in Gläser schichten. 1 Stunde kühlen.
Cheesecake im Glas|🍰|international|dessert|25|4|1|süß,kühl|-|frischkäse 300 g;sahne 150 ml;butterkeks 100 g;butter 40 g;zucker 3 EL;zitrone 0.5 Stk;beeren 150 g|Kekse zerbröseln und mit geschmolzener Butter mischen, in Gläser drücken.^Frischkäse mit Zucker und Zitronensaft verrühren, steif geschlagene Sahne unterheben.^Auf die Kekse füllen, mit Beeren belegen und 2 Stunden kühlen.
Apfel-Crumble|🍎|international|dessert|50|4|1|süß,ofen,comfort|-|apfel 5 Stk;mehl 120 g;butter 100 g;zucker 80 g;zimt 1 TL;haferflocken 30 g;vanilleeis 4 Kugel|Äpfel würfeln, mit Zimt und 1 EL Zucker in eine Form geben.^Mehl, Butter, restlichen Zucker und Haferflocken zu Streuseln verkneten und darauf verteilen.^Bei 190 Grad 30 Minuten backen. Mit Vanilleeis servieren.
Käsekuchen ohne Boden|🍰|deutsch|dessert|75|8|2|süß,ofen|-|quark 750 g;eier 3 Stk;zucker 120 g;grieß 3 EL;butter 60 g;vanillezucker 1 Pck;zitrone 1 Stk|Butter schmelzen. Mit Quark, Eiern, Zucker, Vanillezucker, Grieß und Zitronenabrieb glatt verrühren.^In eine gefettete Springform füllen.^Bei 175 Grad 55 Minuten backen, im Ofen auskühlen lassen.
Heiße Kirschen mit Vanilleeis|🍒|deutsch|dessert|10|2|1|süß,schnell|-|kirschen_glas 300 g;vanilleeis 4 Kugel;zimt 0.5 TL;speisestärke 1 TL|Kirschen mit Saft und Zimt erhitzen, Stärke anrühren und kurz binden.^Heiß über das Eis geben.
Obstsalat mit Orange|🍊|international|dessert|15|2|1|leicht,schnell|-|orange 2 Stk;apfel 1 Stk;banane 1 Stk;beeren 100 g;honig 1 TL;minze 0.25 Bund|Orangen filetieren, Apfel und Banane schneiden.^Alles mit Honig und Orangensaft mischen, mit Minze und Beeren servieren.
Arme Ritter|🍞|deutsch|dessert|15|2|1|süß,pfanne,schnell|-|toast 4 Scheibe;eier 2 Stk;milch 100 ml;zimt 1 TL;zucker 2 EL;butter 20 g;apfelmus 100 g|Eier mit Milch und etwas Zimt verquirlen. Toast darin wenden.^In Butter goldbraun braten, in Zimt-Zucker wenden. Mit Apfelmus servieren.
Mango-Joghurt-Dessert|🥭|orientalisch|dessert|10|2|1|süß,leicht,schnell|-|mango 1 Stk;joghurt 250 g;honig 1 EL;kokosraspeln 2 EL;mandeln 15 g|Mango pürieren, mit Joghurt und Honig verrühren.^In Gläser füllen und mit Kokosraspeln und Mandeln bestreuen.
Schokoladen-Trifle|🍫|international|dessert|30|4|1|süß,kühl|-|schokolade 150 g;sahne 300 ml;butterkeks 100 g;beeren 150 g;kakao 1 EL|Schokolade in 100 ml heißer Sahne schmelzen und abkühlen lassen.^Restliche Sahne steif schlagen und unterheben.^Kekse, Schokocreme und Beeren schichten. 2 Stunden kühlen, mit Kakao bestäuben.
Kokos-Chia-Pudding mit Mango|🥥|international|dessert|10|2|1|süß,kühl,leicht|-|chiasamen 40 g;kokosmilch 0.5 Dose;mango 1 Stk;zucker 1 EL;kokosraspeln 1 EL|Chiasamen mit Kokosmilch, 100 ml Wasser und Zucker verrühren, nach 5 Minuten noch einmal rühren.^Mindestens 2 Stunden oder über Nacht kühl stellen.^Mango würfeln, mit Kokosraspeln auf dem Pudding verteilen.
Beeren-Sorbet|🍧|international|dessert|10|2|1|süß,schnell,leicht|-|beeren 400 g;banane 1 Stk;zitrone 0.5 Stk;zucker 2 EL|Gefrorene Beeren mit Banane, Zitronensaft und Zucker im Mixer cremig pürieren. Bei Bedarf einen Schuss Wasser zugeben.^Sofort essen oder 30 Minuten ins Gefrierfach stellen.
Gebackene Bananen mit Zimt|🍌|international|dessert|20|2|1|süß,ofen,schnell|-|banane 3 Stk;zimt 1 TL;zucker 2 EL;kokosraspeln 2 EL|Bananen längs halbieren und in eine Form legen.^Mit Zimt, Zucker und Kokosraspeln bestreuen.^Bei 200 Grad 12 Minuten backen.
Bratapfel mit Zimt|🍎|deutsch|dessert|45|2|1|süß,ofen|9,10,11,12,1,2|apfel 4 Stk;rosinen 30 g;zimt 1 TL;zucker 2 EL;kokosraspeln 2 EL|Äpfel entkernen. Rosinen, Zimt, Zucker und Kokosraspeln mischen und einfüllen.^Bei 180 Grad 35 Minuten backen.
Ananas-Kokos-Creme|🍍|international|dessert|10|2|1|süß,schnell,kühl|-|ananas_dose 200 g;kokosmilch 0.5 Dose;zucker 1 EL;kokosraspeln 1 EL|Ananas abtropfen lassen und mit Kokosmilch und Zucker fein pürieren.^In Gläser füllen, mit Kokosraspeln bestreuen und 30 Minuten kühlen.
Schoko-Avocado-Mousse|🥑|international|dessert|10|2|1|süß,kühl,schnell|-|avocado 2 Stk;kakao 3 EL;zucker 3 EL;kokosmilch 4 EL;beeren 80 g|Avocados mit Kakao, Zucker und Kokosmilch glatt pürieren.^In Gläser füllen und mit Beeren servieren. Mindestens 30 Minuten kühlen.
Kokosreis-Pudding mit Mango|🍚|asiatisch|dessert|35|2|1|süß,comfort|-|reis 120 g;kokosmilch 0.5 Dose;zucker 2 EL;zimt 0.5 TL;mango 1 Stk|Reis mit 300 ml Wasser 15 Minuten garen.^Kokosmilch, Zucker und Zimt zugeben und 10 Minuten cremig einkochen.^Mit gewürfelter Mango servieren.
Orangen-Zimt-Salat|🍊|orientalisch|dessert|10|2|1|leicht,schnell|-|orange 3 Stk;zimt 0.5 TL;zucker 1 TL;minze 0.25 Bund|Orangen schälen und in Scheiben schneiden.^Mit Zimt und Zucker bestreuen, mit Minze servieren.
Apfel-Zimt-Kompott|🍎|deutsch|dessert|20|3|1|süß,leicht|-|apfel 4 Stk;zimt 1 TL;zucker 2 EL;zitrone 0.5 Stk|Äpfel schälen und in Stücke schneiden.^Mit Zucker, Zimt, Zitronensaft und 50 ml Wasser 12 Minuten weich köcheln.^Warm oder kalt servieren.
Rhabarber-Erdbeer-Kompott|🍓|deutsch|dessert|20|3|1|süß,leicht|4,5,6|rhabarber 400 g;beeren 200 g;zucker 80 g;speisestärke 1 EL|Rhabarber schälen, in Stücke schneiden und mit Zucker und 50 ml Wasser 5 Minuten köcheln.^Beeren zugeben, Stärke anrühren und einrühren. Kurz aufkochen und abkühlen lassen.
Gnocchi-Spinat-Pfanne mit Sahne|🥬|italienisch|main|20|2|1|pfanne,comfort|-|gnocchi 500 g;spinat 200 g;sahne 150 ml;parmesan 40 g;knoblauch 2 Zehe;butter 15 g;muskat 1 Prise|Gnocchi in der Butter bei mittlerer Hitze rundum goldbraun braten.^Knoblauch hacken und 1 Minute mitbraten, Spinat zugeben und zusammenfallen lassen.^Sahne angießen, Parmesan einrühren und mit Salz, Pfeffer und Muskat 3 Minuten sämig einkochen.
Brokkoli-Hähnchen mit Sesam und Reis|🥦|asiatisch|main|30|2|1|pfanne,reis|-|hähnchen 300 g;brokkoli 300 g;reis 150 g;sojasauce 3 EL;honig 1 EL;ingwer 15 g;knoblauch 2 Zehe;sesam 1 EL;öl 1 EL|Reis nach Packungsangabe garen.^Hähnchen in mundgerechte Stücke schneiden und im heißen Öl rundum anbraten.^Brokkoli in kleine Röschen teilen, zugeben und 5 Minuten mitbraten.^Ingwer und Knoblauch reiben, mit Sojasauce, Honig und 3 EL Wasser verrühren und in die Pfanne geben.^Kurz einkochen lassen, mit Sesam bestreuen und mit Reis servieren.
Halloumi-Gemüse-Pfanne mit Bulgur|🧀|orientalisch|main|30|2|1|pfanne,herzhaft|-|halloumi 200 g;bulgur 150 g;zucchini 1 Stk;paprika 1 Stk;cherrytomaten 150 g;zwiebel 1 Stk;brühe 300 ml;kreuzkümmel 1 TL;olivenöl 2 EL;minze 0.25 Bund|Bulgur mit der heißen Brühe übergießen und 15 Minuten quellen lassen.^Zwiebel, Zucchini und Paprika würfeln und in 1 EL Olivenöl 8 Minuten braten, Kreuzkümmel und halbierte Tomaten zugeben.^Halloumi in Scheiben schneiden und im restlichen Öl von beiden Seiten goldbraun braten.^Bulgur unter das Gemüse heben, mit Halloumi und gehackter Minze servieren.
Pasta e Ceci|🍲|italienisch|soup|30|2|1|eintopf,comfort|-|nudeln 120 g;kichererbsen 1 Dose;zwiebel 1 Stk;knoblauch 2 Zehe;tomatenmark 1 EL;brühe 700 ml;rosmarin 1 TL;olivenöl 2 EL;parmesan 30 g|Zwiebel und Knoblauch fein hacken und im Olivenöl glasig dünsten.^Tomatenmark und Rosmarin kurz mitrösten, abgetropfte Kichererbsen und Brühe zugeben.^Ein Drittel der Kichererbsen herausnehmen, den Rest grob pürieren und wieder zurückgeben.^Nudeln direkt in der Suppe 10 Minuten garen, dabei öfter umrühren.^Mit Salz, Pfeffer und Parmesan abschmecken.
Kürbis-Pasta mit Salbei|🎃|italienisch|main|35|2|1|pasta,comfort|9,10,11,12|penne 200 g;kürbis 400 g;salbei 0.25 Bund;butter 25 g;knoblauch 1 Zehe;sahne 50 ml;parmesan 40 g;muskat 1 Prise|Kürbis in kleine Würfel schneiden und mit Knoblauch in 10 g Butter 12 Minuten weich dünsten, dabei etwas Wasser zugeben.^Penne in Salzwasser kochen.^Die Hälfte des Kürbisses mit Sahne pürieren, mit Muskat, Salz und Pfeffer würzen.^Salbeiblätter in der restlichen Butter knusprig braten.^Penne mit Sauce und Kürbiswürfeln mischen, mit Salbeibutter und Parmesan servieren.
Kartoffelpuffer mit Apfelmus|🥔|deutsch|main|40|2|2|herzhaft,comfort|-|kartoffeln 800 g;zwiebel 1 Stk;eier 1 Stk;mehl 2 EL;öl 6 EL;apfelmus 300 g|Kartoffeln schälen und fein reiben, Zwiebel ebenfalls reiben.^Die Masse in einem sauberen Tuch kräftig ausdrücken.^Mit Ei, Mehl und Salz verrühren.^Im heißen Öl portionsweise flache Puffer von beiden Seiten je 3 Minuten goldbraun braten.^Auf Küchenpapier abtropfen lassen und mit Apfelmus servieren.
Senfeier mit Kartoffeln|🥚|deutsch|main|30|2|1|herzhaft,comfort|-|eier 6 Stk;kartoffeln 600 g;butter 30 g;mehl 2 EL;milch 400 ml;brühe 100 ml;senf 3 EL;schnittlauch 0.5 Bund|Kartoffeln schälen und in Salzwasser 20 Minuten kochen.^Eier 8 Minuten kochen, abschrecken und pellen.^Butter schmelzen, Mehl einrühren, nach und nach Milch und Brühe zugießen und 5 Minuten köcheln.^Senf einrühren und mit Salz, Pfeffer und etwas Zucker abschmecken.^Eier halbieren, in die Sauce legen und mit Kartoffeln und Schnittlauch servieren.
Thai-Basilikum-Hack mit Reis|🌶️|asiatisch|main|20|2|1|scharf,reis|-|hackfleisch 300 g;basmatireis 150 g;knoblauch 3 Zehe;paprika 1 Stk;sojasauce 2 EL;fischsauce 1 EL;zucker 1 TL;basilikum 1 Bund;eier 2 Stk;chiliflocken 1 TL;öl 2 EL|Reis nach Packungsangabe garen.^Knoblauch hacken, Paprika in Streifen schneiden.^Hack in 1 EL Öl krümelig und kräftig braun anbraten, Knoblauch, Chili und Paprika 2 Minuten mitbraten.^Mit Sojasauce, Fischsauce und Zucker ablöschen, Basilikumblätter unterheben.^Im restlichen Öl zwei Spiegeleier knusprig braten und mit Reis und Hack servieren.
Nudelauflauf mit Brokkoli und Schinken|🧀|deutsch|main|45|2|1|ofen,comfort|-|penne 200 g;brokkoli 300 g;schinken 100 g;sahne 150 ml;milch 100 ml;eier 2 Stk;gouda 100 g;muskat 1 Prise|Ofen auf 200 °C vorheizen.^Penne 3 Minuten kürzer als angegeben kochen, Brokkoli-Röschen die letzten 3 Minuten mitgaren.^Schinken würfeln, Sahne, Milch und Eier mit Salz, Pfeffer und Muskat verquirlen.^Nudeln, Brokkoli und Schinken in eine Form geben, Eiersahne darübergießen.^Mit Gouda bestreuen und 20 Minuten goldbraun backen.
Spinat-Ricotta-Lasagne|🥬|italienisch|main|60|3|2|ofen,comfort|-|lasagneplatten 250 g;spinat 400 g;ricotta 250 g;passata 500 ml;mozzarella 125 g;parmesan 40 g;knoblauch 2 Zehe;zwiebel 1 Stk;olivenöl 1 EL;muskat 1 Prise|Ofen auf 180 °C vorheizen.^Zwiebel und Knoblauch hacken, im Olivenöl andünsten, Passata zugeben und 10 Minuten köcheln, salzen.^Spinat kurz zusammenfallen lassen, gut ausdrücken, hacken und mit Ricotta, Parmesan, Muskat, Salz und Pfeffer mischen.^Abwechselnd Sauce, Lasagneplatten und Spinat-Ricotta in eine Form schichten, mit Sauce enden.^Mit Mozzarella belegen und 35 Minuten backen.
Kabeljau in Senfsauce mit Kartoffeln|🐟|deutsch|main|35|2|1|herzhaft,leicht|-|kabeljau 300 g;kartoffeln 600 g;senf 2 EL;sahne 150 ml;brühe 100 ml;dill 0.5 Bund;butter 10 g;zitrone 0.5 Stk|Kartoffeln schälen und in Salzwasser 20 Minuten kochen.^Sahne, Brühe und Senf aufkochen und 5 Minuten sämig köcheln.^Kabeljau salzen, in die Sauce legen und zugedeckt bei schwacher Hitze 8 Minuten gar ziehen lassen.^Mit Zitronensaft und gehacktem Dill abschmecken.^Kartoffeln in Butter schwenken und dazu servieren.
Erbsen-Minz-Suppe|🫛|international|soup|20|2|1|leicht,suppe|-|erbsen 400 g;zwiebel 1 Stk;brühe 600 ml;minze 0.25 Bund;schmand 2 EL;butter 10 g;brot 2 Scheibe|Zwiebel würfeln und in Butter glasig dünsten.^Erbsen und Brühe zugeben und 8 Minuten köcheln.^Minzblätter zugeben und alles fein pürieren.^Mit Salz und Pfeffer abschmecken, mit einem Klecks Schmand und Brot servieren.
Fenchel-Orangen-Salat mit Feta|🍊|mediterran|salad|15|2|1|leicht|-|fenchel 1 Stk;orange 2 Stk;feta 100 g;rucola 50 g;walnüsse 30 g;olivenöl 2 EL;essig 1 EL;honig 1 TL|Fenchel halbieren und in sehr feine Scheiben hobeln.^Orangen schälen und in Scheiben schneiden, austretenden Saft auffangen.^Orangensaft mit Essig, Honig, Olivenöl, Salz und Pfeffer verrühren.^Rucola, Fenchel und Orangen anrichten, Dressing darüber geben.^Mit zerbröseltem Feta und gerösteten Walnüssen bestreuen.
Gemüse-Omelett mit Käse|🍳|international|main|15|2|1|leicht|-|eier 5 Stk;champignons 150 g;paprika 1 Stk;frühlingszwiebeln 2 Stk;gouda 50 g;butter 10 g;brot 2 Scheibe|Champignons in Scheiben, Paprika in Würfel und Frühlingszwiebeln in Ringe schneiden.^Gemüse in Butter 5 Minuten braten.^Eier mit Salz und Pfeffer verquirlen und darüber gießen.^Bei mittlerer Hitze stocken lassen, Gouda darüber streuen und zusammenklappen.^Mit Brot servieren.
Thai-Kokossuppe mit Hähnchen|🥥|asiatisch|soup|30|2|1|leicht,suppe|-|hähnchen 250 g;kokosmilch 1 Dose;brühe 400 ml;champignons 150 g;ingwer 20 g;limette 1 Stk;fischsauce 1 EL;currypaste_rot 1 TL;koriander 0.25 Bund|Ingwer in Scheiben schneiden und mit Kokosmilch, Brühe und Currypaste aufkochen.^Hähnchen in dünne Streifen und Champignons in Scheiben schneiden, zugeben und 10 Minuten leise köcheln.^Mit Fischsauce und Limettensaft abschmecken.^Mit Koriander bestreut servieren.
Ofen-Zucchini mit Hack und Feta|🥒|griechisch|main|40|2|1|ofen,herzhaft|-|zucchini 2 Stk;hackfleisch 250 g;feta 100 g;zwiebel 1 Stk;tomatenmark 1 EL;oregano 1 TL;olivenöl 1 EL;reis 120 g|Ofen auf 200 °C vorheizen, Reis nach Packungsangabe garen.^Zucchini längs halbieren und aushöhlen, das Fruchtfleisch hacken.^Zwiebel würfeln, mit Hack im Olivenöl anbraten, Zucchinifleisch, Tomatenmark und Oregano zugeben und würzen.^Masse in die Zucchini füllen, mit Feta bestreuen und 20 Minuten backen.^Mit Reis servieren.
Rote-Bete-Risotto|🟣|italienisch|main|40|2|2|reis,comfort|-|risottoreis 160 g;rote_bete 250 g;zwiebel 1 Stk;brühe 800 ml;parmesan 40 g;butter 20 g;feta 60 g;thymian 0.25 Bund|Zwiebel fein würfeln und in der Hälfte der Butter glasig dünsten.^Reis zugeben und kurz mitrösten.^Nach und nach heiße Brühe angießen und unter Rühren 18 Minuten garen.^Rote Bete fein würfeln oder pürieren und die letzten 5 Minuten mitgaren.^Restliche Butter und Parmesan einrühren, mit Feta und Thymian servieren.
Schweinefilet mit Champignonrahm und Spätzle|🍄|deutsch|main|35|2|2|herzhaft,comfort|-|schweinefilet 350 g;champignons 250 g;sahne 150 ml;zwiebel 1 Stk;spätzle 400 g;butter 15 g;petersilie 0.25 Bund|Schweinefilet in Medaillons schneiden, salzen, pfeffern und in Butter von jeder Seite 3 Minuten braten, warm stellen.^Zwiebel und Champignons in derselben Pfanne 5 Minuten braten.^Sahne angießen und 3 Minuten einkochen, abschmecken.^Spätzle nach Packungsangabe erhitzen.^Medaillons in die Sauce legen und mit Spätzle und Petersilie servieren.
Quinoa-Salat mit Avocado und Mais|🥗|mexikanisch|salad|25|2|1|leicht,bowl|-|quinoa 150 g;avocado 1 Stk;mais 1 Dose;kidneybohnen 1 Dose;cherrytomaten 150 g;limette 1 Stk;koriander 0.25 Bund;olivenöl 2 EL;kreuzkümmel 0.5 TL|Quinoa gründlich waschen und in der doppelten Menge Salzwasser 15 Minuten garen, abkühlen lassen.^Mais und Bohnen abspülen, Tomaten halbieren, Avocado würfeln.^Limettensaft mit Olivenöl, Kreuzkümmel, Salz und Pfeffer verrühren.^Alles mischen und mit Koriander bestreuen.
Bircher Müsli|🍎|deutsch|breakfast|10|2|1|leicht|-|haferflocken 100 g;milch 200 ml;joghurt 150 g;apfel 1 Stk;zitrone 0.5 Stk;honig 1 EL;walnüsse 20 g|Haferflocken mit Milch verrühren und am besten über Nacht, mindestens aber 15 Minuten quellen lassen.^Apfel grob reiben und sofort mit etwas Zitronensaft mischen.^Apfel, Joghurt und Honig unter die Haferflocken rühren.^Mit gehackten Walnüssen servieren.
Spitzkohl-Hack-Pfanne|🥬|deutsch|main|30|2|1|pfanne,herzhaft|-|spitzkohl 0.5 Stk;hackfleisch 300 g;zwiebel 1 Stk;knoblauch 1 Zehe;kümmel 0.5 TL;creme_fraiche 100 g;öl 2 EL;paprikapulver 1 TL|Spitzkohl in feine Streifen schneiden, Zwiebel und Knoblauch würfeln.^Hack in Öl krümelig braten, Zwiebel und Knoblauch zugeben, mit Paprikapulver, Kümmel, Salz und Pfeffer würzen.^Kohl zugeben und unter Rühren 8 Minuten braten, bis er weich, aber noch bissfest ist.^Crème fraîche unterrühren und kurz aufkochen.
Ofen-Spitzkohl mit Feta und Zitrone|🥬|mediterran|main|35|2|1|ofen,leicht|-|spitzkohl 1 Stk;feta 150 g;zitrone 1 Stk;olivenöl 3 EL;knoblauch 2 Zehe;chiliflocken 0.5 TL;baguette 0.5 Stk|Ofen auf 220 °C vorheizen. Spitzkohl längs vierteln, auf ein Blech legen.^Öl mit gepresstem Knoblauch, Chili, Salz und Pfeffer verrühren und über den Kohl pinseln.^20 Minuten rösten, bis die Ränder braun sind. Feta darüberbröseln und 5 Minuten weiterbacken.^Mit Zitronensaft und -abrieb beträufeln, Baguette dazu.
Spitzkohl-Kokos-Curry|🥥|asiatisch|main|30|2|1|curry,leicht|-|spitzkohl 0.5 Stk;kichererbsen 1 Dose;kokosmilch 1 Dose;currypaste_rot 1 EL;zwiebel 1 Stk;ingwer 15 g;limette 1 Stk;reis 150 g;öl 1 EL|Reis kochen. Zwiebel und Ingwer fein hacken und in Öl andünsten, Currypaste kurz mitrösten.^Kokosmilch und abgetropfte Kichererbsen zugeben, 5 Minuten köcheln.^Kohl in Streifen schneiden, zugeben und 6 Minuten mitgaren.^Mit Limettensaft und Salz abschmecken, mit Reis servieren.
Wirsing-Kartoffel-Eintopf mit Würstchen|🥘|deutsch|soup|45|2|1|eintopf,comfort|9,10,11,12,1,2,3|wirsing 0.5 Stk;kartoffeln 400 g;möhren 2 Stk;zwiebel 1 Stk;würstchen 2 Stk;brühe 900 ml;majoran 1 TL;butter 15 g|Zwiebel würfeln und in Butter andünsten.^Kartoffeln und Möhren würfeln, Wirsing in Streifen schneiden, alles zugeben und mit Brühe aufgießen.^20 Minuten köcheln, Majoran zugeben.^Würstchen in Scheiben schneiden, im Eintopf erhitzen, mit Salz und Pfeffer abschmecken.
Grünkohl mit Kasseler und Kartoffeln|🥬|deutsch|main|75|2|2|herzhaft,comfort|11,12,1,2|grünkohl 600 g;kassler 400 g;zwiebel 2 Stk;kartoffeln 600 g;butterschmalz 2 EL;brühe 300 ml;senf 1 TL;haferflocken 2 EL|Grünkohl waschen, von den Stielen zupfen und grob hacken.^Zwiebeln würfeln, in Butterschmalz andünsten, Grünkohl zugeben und mit Brühe aufgießen.^Kasseler darauflegen und zugedeckt 45 Minuten schmoren, Haferflocken zum Binden einrühren.^Kartoffeln kochen. Grünkohl mit Senf, Salz und Pfeffer abschmecken, alles zusammen servieren.
Birnen, Bohnen und Speck|🍐|deutsch|main|45|2|1|eintopf,herzhaft|8,9,10|grüne_bohnen 400 g;birnen 2 Stk;speck 150 g;kartoffeln 500 g;zwiebel 1 Stk;brühe 300 ml;petersilie 0.5 Bund|Kartoffeln schälen und in Salzwasser kochen.^Speck und Zwiebel in einem Topf anbraten, Bohnen in Stücken zugeben und mit Brühe aufgießen.^Birnen vierteln, entkernen und obenauf legen, zugedeckt 20 Minuten garen.^Mit Pfeffer abschmecken, Petersilie darüber, mit den Kartoffeln servieren.
Feldsalat mit Birne, Walnüssen und Ziegenkäse|🥗|französisch|salad|15|2|1|leicht,schnell|-|feldsalat 150 g;birnen 1 Stk;walnüsse 40 g;ziegenkäse 100 g;honig 1 TL;balsamico 2 EL;olivenöl 3 EL;baguette 0.5 Stk|Feldsalat waschen und trocken schleudern.^Birne in dünne Spalten schneiden, Walnüsse in einer trockenen Pfanne rösten.^Balsamico, Öl, Honig, Salz und Pfeffer verrühren.^Salat mit Birne, Walnüssen und zerbröseltem Ziegenkäse anrichten, Dressing darüber, Baguette dazu.
Birnen-Crumble|🍐|international|dessert|35|2|1|süß,ofen|-|birnen 3 Stk;mehl 60 g;haferflocken 40 g;butter 50 g;zucker 40 g;zimt 1 TL;vanilleeis 2 Kugel|Ofen auf 190 °C vorheizen. Birnen schälen, würfeln und mit Zimt in eine Form geben.^Mehl, Haferflocken, Zucker und kalte Butter zu Streuseln verkneten und darüber verteilen.^25 Minuten goldbraun backen. Warm mit Vanilleeis servieren.
Pastinaken-Cremesuppe|🥣|deutsch|soup|35|2|1|suppe,comfort|10,11,12,1,2,3|pastinaken 400 g;kartoffeln 1 Stk;zwiebel 1 Stk;brühe 700 ml;sahne 100 ml;muskat 1 Prise;butter 15 g;kürbiskerne 2 EL|Zwiebel würfeln und in Butter andünsten.^Pastinaken und Kartoffel schälen, würfeln, zugeben und mit Brühe aufgießen.^20 Minuten weich kochen, pürieren, Sahne einrühren.^Mit Muskat, Salz und Pfeffer abschmecken, mit gerösteten Kürbiskernen servieren.
Wurzelgemüse aus dem Ofen mit Kräuterquark|🥕|deutsch|main|45|2|1|ofen,leicht|-|pastinaken 2 Stk;möhren 3 Stk;rote_zwiebeln 2 Stk;kartoffeln 400 g;olivenöl 3 EL;rosmarin 1 TL;quark 250 g;schnittlauch 0.5 Bund|Ofen auf 210 °C vorheizen.^Gemüse und Kartoffeln in Spalten schneiden, mit Öl, Rosmarin, Salz und Pfeffer mischen.^Auf einem Blech 35 Minuten rösten, einmal wenden.^Quark mit Schnittlauch, Salz und Pfeffer verrühren und dazu servieren.
Pfifferlinge in Rahm mit Bandnudeln|🍄|deutsch|main|25|2|1|pfanne,comfort|7,8,9,10|pfifferlinge 300 g;bandnudeln 200 g;schalotten 2 Stk;sahne 150 ml;butter 20 g;petersilie 0.5 Bund|Nudeln kochen. Pfifferlinge putzen, Schalotten fein würfeln.^Pilze in Butter scharf anbraten, Schalotten zugeben und 2 Minuten mitbraten.^Sahne angießen, kurz einkochen lassen, salzen und pfeffern.^Mit den Nudeln mischen und mit Petersilie bestreuen.
Mangold-Ziegenkäse-Quiche|🥧|französisch|main|50|2|2|ofen|-|blätterteig 1 Stk;mangold 300 g;ziegenkäse 100 g;eier 3 Stk;sahne 150 ml;zwiebel 1 Stk;muskat 1 Prise|Ofen auf 200 °C vorheizen, Form mit dem Teig auslegen.^Zwiebel andünsten, Mangold in Streifen schneiden und zusammenfallen lassen.^Eier mit Sahne, Muskat, Salz und Pfeffer verquirlen.^Mangold auf dem Teig verteilen, Eiermasse darübergießen, Ziegenkäse darauf und 30 Minuten backen.
Chili sin Carne mit schwarzen Bohnen|🌶️|mexikanisch|main|40|2|1|scharf,eintopf|-|schwarze_bohnen 1 Dose;kidneybohnen 1 Dose;mais 0.5 Dose;tomaten_dose 1 Dose;paprika 1 Stk;zwiebel 1 Stk;knoblauch 2 Zehe;kreuzkümmel 1 TL;rauchpaprika 1 TL;chili 1 Stk;reis 150 g;öl 2 EL|Reis kochen. Zwiebel, Knoblauch, Paprika und Chili würfeln und in Öl anbraten.^Gewürze kurz mitrösten, Tomaten zugeben.^Bohnen und Mais abtropfen lassen, zugeben und 20 Minuten köcheln.^Mit Salz abschmecken und mit Reis servieren.
Orzo mit Zucchini, Zitrone und Feta|🍋|griechisch|main|25|2|1|pasta,leicht,schnell|5,6,7,8,9,10|orzo 200 g;zucchini 1 Stk;feta 100 g;zitrone 1 Stk;knoblauch 1 Zehe;brühe 500 ml;olivenöl 2 EL;minze 0.25 Bund|Zucchini würfeln und mit Knoblauch in Öl 3 Minuten anbraten.^Orzo zugeben, mit Brühe aufgießen und unter Rühren 10 Minuten garen, bis die Flüssigkeit fast aufgesogen ist.^Zitronenabrieb und -saft unterrühren, Feta darüberbröseln, mit Minze servieren.
Putengeschnetzeltes mit Champignons und Reis|🦃|deutsch|main|30|2|1|pfanne,comfort|-|putenbrust 350 g;champignons 200 g;zwiebel 1 Stk;sahne 150 ml;brühe 100 ml;reis 150 g;paprikapulver 1 TL;öl 2 EL;petersilie 0.5 Bund|Reis kochen. Pute in Streifen schneiden, salzen, pfeffern und in Öl scharf anbraten, herausnehmen.^Zwiebel und Pilze in der Pfanne anbraten.^Brühe und Sahne zugeben, kurz einkochen, Fleisch wieder hineingeben und mit Paprika abschmecken.^Mit Reis und Petersilie servieren.
Fischstäbchen mit Kartoffelpüree und Erbsen|🐟|deutsch|main|30|2|1|comfort,schnell|-|fischstäbchen 10 Stk;kartoffeln 600 g;milch 120 ml;butter 30 g;erbsen 200 g;muskat 1 Prise;zitrone 0.5 Stk|Kartoffeln schälen und weich kochen.^Fischstäbchen nach Packungsangabe im Ofen oder in der Pfanne garen.^Erbsen in wenig Salzwasser 4 Minuten kochen.^Kartoffeln mit warmer Milch, Butter und Muskat stampfen. Alles mit Zitronenspalten servieren.
Fasolakia – griechische grüne Bohnen in Tomate|🫘|griechisch|main|50|2|1|eintopf,leicht|6,7,8,9|grüne_bohnen 500 g;kartoffeln 2 Stk;tomaten_dose 1 Dose;zwiebel 1 Stk;knoblauch 2 Zehe;olivenöl 4 EL;feta 100 g;dill 0.5 Bund|Zwiebel und Knoblauch in reichlich Olivenöl andünsten.^Bohnen und gewürfelte Kartoffeln zugeben, Tomaten und 150 ml Wasser angießen.^Zugedeckt 35 Minuten sanft schmoren, salzen und pfeffern.^Mit Dill und Feta servieren.
Chinakohlsalat mit Sesam-Dressing|🥗|asiatisch|salad|15|2|1|leicht,schnell|-|chinakohl 0.5 Stk;möhren 1 Stk;frühlingszwiebeln 2 Stk;sesam 2 EL;sojasauce 2 EL;essig 1 EL;sesamöl 1 EL;honig 1 TL;erdnüsse 30 g|Chinakohl in feine Streifen schneiden, Möhre raspeln, Frühlingszwiebeln in Ringe schneiden.^Sesam in einer trockenen Pfanne rösten.^Sojasauce, Essig, Sesamöl und Honig verrühren.^Alles mischen und mit Sesam und gehackten Erdnüssen bestreuen.
Steckrübeneintopf|🥘|deutsch|soup|60|2|1|eintopf,herzhaft|10,11,12,1,2|steckrübe 600 g;kartoffeln 300 g;möhren 2 Stk;zwiebel 1 Stk;schweinebauch 200 g;brühe 1000 ml;majoran 1 TL;petersilie 0.5 Bund|Schweinebauch würfeln und in einem Topf anbraten, Zwiebel zugeben.^Steckrübe, Kartoffeln und Möhren schälen, würfeln und zugeben.^Mit Brühe aufgießen und 35 Minuten köcheln.^Mit Majoran, Salz und Pfeffer abschmecken, Petersilie darüber.
Obstsalat mit Birne, Trauben und Kiwi|🍇|international|dessert|15|2|1|süß,schnell,leicht|-|birnen 1 Stk;trauben 150 g;kiwi 2 Stk;apfel 1 Stk;banane 1 Stk;orange 1 Stk;honig 1 TL|Obst waschen, Kiwi schälen, alles in mundgerechte Stücke schneiden, Trauben halbieren.^Orange auspressen, Saft mit Honig verrühren.^Über das Obst geben, mischen und kurz ziehen lassen.
Pflaumenkompott mit Grießbrei|🍑|deutsch|dessert|25|2|1|süß,comfort|8,9,10|pflaumen 400 g;zucker 50 g;zimt 1 TL;milch 500 ml;grieß 60 g;vanillezucker 1 Pck|Pflaumen entsteinen, vierteln und mit 30 g Zucker und Zimt 8 Minuten weich köcheln.^Milch mit Vanillezucker und restlichem Zucker aufkochen.^Grieß einrieseln lassen und unter Rühren 3 Minuten quellen lassen.^Grießbrei mit warmem Kompott servieren.
Erdbeeren mit Vanillequark|🍓|deutsch|dessert|10|2|1|süß,schnell|5,6,7|erdbeeren 300 g;quark 250 g;milch 50 ml;zucker 2 EL;vanillezucker 1 Pck;minze 0.25 Bund|Erdbeeren waschen, putzen und halbieren, mit 1 EL Zucker mischen.^Quark mit Milch, Zucker und Vanillezucker glatt rühren.^Quark mit Erdbeeren anrichten, mit Minze garnieren.
Schupfnudeln mit Sauerkraut und Speck|🥓|deutsch|main|25|2|1|pfanne,herzhaft,comfort|-|schupfnudeln 400 g;sauerkraut 300 g;speck 100 g;zwiebel 1 Stk;butterschmalz 1 EL;kümmel 0.5 TL|Speck und Zwiebel in Butterschmalz anbraten.^Schupfnudeln zugeben und rundherum goldbraun braten.^Sauerkraut abtropfen lassen, mit Kümmel zugeben und 5 Minuten mitbraten. Pfeffern.
Rinderrouladen mit Rotkohl|🥩|deutsch|main|120|2|3|herzhaft,comfort|10,11,12,1,2|rouladen 2 Stk;speck 40 g;gewürzgurken 2 Stk;zwiebel 2 Stk;senf 2 EL;rotwein 150 ml;rinderbrühe 300 ml;rotkohl 0.5 Stk;apfel 1 Stk;nelken 2 Stk;kartoffeln 500 g;öl 2 EL|Rouladen mit Senf bestreichen, mit Speck, Gurkenstreifen und Zwiebelstreifen belegen, aufrollen und feststecken.^In Öl rundherum scharf anbraten, mit Rotwein ablöschen, Brühe zugeben und zugedeckt 90 Minuten schmoren.^Rotkohl hobeln und mit Apfel, Nelken und etwas Wasser 40 Minuten weich dünsten.^Kartoffeln kochen. Sauce abschmecken und alles zusammen servieren.
Overnight Oats mit Birne und Zimt|🍐|international|breakfast|10|1|1|süß,schnell|-|haferflocken 50 g;milch 120 ml;joghurt 80 g;birnen 1 Stk;zimt 0.5 TL;walnüsse 15 g;honig 1 TL|Haferflocken mit Milch, Joghurt und Zimt verrühren und über Nacht kalt stellen.^Morgens Birne würfeln, Walnüsse grob hacken.^Oats mit Birne, Nüssen und Honig servieren.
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
