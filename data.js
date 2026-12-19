// Catalogue Wax Garage : chaque ligne est transformée en fiche complète.
// Le fallback CSS masque automatiquement toute image inaccessible.
const CAR_ROWS = [
  ["twngo","Renault","Twingo 1","1993","EU","Citadines","Commune",55,15.2,135,"1.2 Essence"],
  ["twingo2","Renault","Twingo II","2007","EU","Citadines","Commune",75,13.0,160,"1.2 16V"],
  ["clio2","Renault","Clio II","1998","EU","Citadines","Commune",75,12.2,170,"1.4 Essence"],
  ["clio4","Renault","Clio IV","2012","EU","Citadines","Commune",90,12.2,180,"1.2 TCe"],
  ["megane3","Renault","Mégane III","2008","EU","Berlines","Rare",110,10.9,195,"1.6 16V"],
  ["206","Peugeot","206","1998","EU","Citadines","Commune",90,9.9,190,"1.6 16V"],
  ["208","Peugeot","208 GT","2022","EU","Citadines","Commune",130,8.7,218,"1.2 PureTech"],
  ["306","Peugeot","306 S16","1993","EU","Youngtimers","Rare",150,8.4,220,"2.0 16V"],
  ["205gti","Peugeot","205 GTI","1984","EU","Youngtimers","Rare",105,8.3,196,"1.9 8V"],
  ["508","Peugeot","508 GT","2018","EU","Berlines","Rare",225,7.3,250,"1.6 PureTech"],
  ["c3","Citroën","C3","2017","EU","Citadines","Commune",82,13.2,169,"1.2 PureTech"],
  ["saxo","Citroën","Saxo VTR","1996","EU","Citadines","Commune",98,9.4,190,"1.6 16V"],
  ["2cv","Citroën","2CV6","1970","EU","Classiques","Commune",29,38.0,115,"0.6 Flat-2"],
  ["ds3","Citroën","DS3 Racing","2010","EU","Sportives","Rare",207,6.5,235,"1.6 THP"],
  ["polo","Volkswagen","Polo GTI","2018","EU","Citadines","Commune",200,6.7,237,"2.0 TSI"],
  ["golfgti","Volkswagen","Golf GTI Mk8","2021","EU","Youngtimers","Rare",245,6.3,250,"2.0 TSI"],
  ["golfgtr","Volkswagen","Golf R32","2003","EU","Youngtimers","Épique",241,6.4,250,"3.2 VR6"],
  ["beetle","Volkswagen","Coccinelle 1303","1972","EU","Classiques","Commune",50,24.0,130,"1.6 Flat-4"],
  ["fiat500","Fiat","500","2015","EU","Citadines","Commune",69,12.9,167,"1.2 Essence"],
  ["panda","Fiat","Panda 100HP","2006","EU","Citadines","Commune",100,9.5,185,"1.4 16V"],
  ["abarth595","Abarth","595 Competizione","2022","EU","Citadines","Rare",165,7.3,225,"1.4 T-Jet"],
  ["punto","Fiat","Punto GT","1993","EU","Citadines","Commune",120,8.6,200,"1.4 Turbo"],
  ["sandero","Dacia","Sandero Stepway","2023","EU","Citadines","Commune",90,11.9,174,"1.0 TCe"],
  ["logan","Dacia","Logan","2017","EU","Berlines","Commune",75,12.9,175,"1.0 SCe"],
  ["corsa","Opel","Corsa GSI","2018","EU","Citadines","Commune",150,8.9,207,"1.4 Turbo"],
  ["astra","Opel","Astra GSi","1995","EU","Youngtimers","Rare",150,8.5,215,"2.0 16V"],
  ["fiesta","Ford","Fiesta ST","2019","EU","Citadines","Rare",200,6.5,232,"1.5 EcoBoost"],
  ["focusrs","Ford","Focus RS Mk3","2016","EU","Sportives","Épique",350,4.7,266,"2.3 EcoBoost"],
  ["escortcos","Ford","Escort Cosworth","1992","EU","Youngtimers","Épique",220,5.7,232,"2.0 Turbo"],
  ["mustang","Ford","Mustang GT","2024","US","Muscle Cars","Épique",450,4.3,250,"5.0 V8 Coyote"],
  ["mustanggt500","Ford","Shelby GT500","2020","US","Muscle Cars","Épique",760,3.5,290,"5.2 V8 Supercharged"],
  ["challenger","Dodge","Challenger R/T","2021","US","Muscle Cars","Épique",375,5.1,263,"5.7 HEMI V8"],
  ["hellcat","Dodge","Challenger SRT Hellcat","2018","US","Muscle Cars","Légendaire",717,3.6,327,"6.2 HEMI Supercharged"],
  ["charger","Dodge","Charger Hellcat","2022","US","Berlines","Épique",717,3.7,315,"6.2 HEMI Supercharged"],
  ["camaro","Chevrolet","Camaro SS","2022","US","Muscle Cars","Épique",455,4.0,290,"6.2 V8 LT1"],
  ["corvettec8","Chevrolet","Corvette Stingray C8","2023","US","Sportives","Légendaire",502,3.0,312,"6.2 V8 LT2"],
  ["corvettec7","Chevrolet","Corvette Z06 C7","2015","US","Sportives","Épique",650,3.2,315,"6.2 V8 Supercharged"],
  ["cadillacts","Cadillac","CT5-V Blackwing","2022","US","Berlines","Épique",668,3.5,315,"6.2 V8 Supercharged"],
  ["tesla","Tesla","Model 3 Performance","2024","US","Berlines","Rare",513,3.1,261,"Électrique Dual Motor"],
  ["yaris","Toyota","Yaris","2021","JDM","Citadines","Commune",125,9.7,180,"1.5 Hybride"],
  ["gryaris","Toyota","GR Yaris","2020","JDM","Sportives","Épique",261,5.2,230,"1.6 Turbo 3-cylindres"],
  ["corolla","Toyota","Corolla","2022","JDM","Berlines","Commune",140,9.5,180,"1.8 Hybride"],
  ["celica","Toyota","Celica GT-Four","1994","JDM","Youngtimers","Rare",239,5.8,224,"2.0 Turbo"],
  ["supra","Toyota","Supra Mk4 RZ","1993","JDM","JDM Icones","Épique",326,5.1,250,"3.0 2JZ-GTE"],
  ["grsupra","Toyota","GR Supra","2024","JDM","Sportives","Épique",340,4.3,250,"3.0 B58 Turbo"],
  ["mr2","Toyota","MR2 Turbo SW20","1991","JDM","Youngtimers","Rare",245,5.9,241,"2.0 3S-GTE"],
  ["civic","Honda","Civic Type R FL5","2023","JDM","Sportives","Épique",329,5.4,275,"2.0 VTEC Turbo"],
  ["civicek","Honda","Civic Type R EK9","1997","JDM","Youngtimers","Rare",185,6.7,225,"1.6 VTEC"],
  ["integra","Honda","Integra Type R","1995","JDM","Youngtimers","Rare",190,6.4,240,"1.8 VTEC"],
  ["nsx","Honda","NSX-R","2002","JDM","Sportives","Épique",280,4.9,270,"3.2 V6"],
  ["s2000","Honda","S2000 AP1","1999","JDM","Youngtimers","Rare",240,6.2,240,"2.0 VTEC"],
  ["mazdamx5","Mazda","MX-5 RF","2023","JDM","Youngtimers","Rare",184,6.9,219,"2.0 Skyactiv-G"],
  ["rx7","Mazda","RX-7 FD","1992","JDM","JDM Icones","Épique",280,5.3,250,"1.3 Bi-turbo Rotatif"],
  ["rx8","Mazda","RX-8","2003","JDM","Youngtimers","Rare",231,6.4,235,"1.3 Renesis"],
  ["gtrr34","Nissan","Skyline GT-R R34","1999","JDM","JDM Icones","Épique",280,5.1,250,"2.6 RB26DETT"],
  ["gtrr32","Nissan","Skyline GT-R R32","1989","JDM","JDM Icones","Épique",280,5.0,250,"2.6 RB26DETT"],
  ["gtrr35","Nissan","GT-R R35","2024","JDM","Supercars","Légendaire",600,2.8,315,"3.8 V6 Bi-turbo"],
  ["z","Nissan","370Z","2018","JDM","Sportives","Rare",328,5.1,250,"3.7 V6"],
  ["silvia","Nissan","Silvia S15","1999","JDM","Youngtimers","Rare",247,5.7,225,"2.0 SR20DET"],
  ["brz","Subaru","BRZ","2022","JDM","Sportives","Rare",234,6.3,226,"2.4 Flat-4"],
  ["impreza","Subaru","Impreza 22B","1998","JDM","Youngtimers","Épique",280,4.7,230,"2.2 Turbo EJ22"],
  ["wrx","Subaru","WRX STI","2019","JDM","Sportives","Épique",310,5.2,255,"2.5 Turbo Flat-4"],
  ["mitsu","Mitsubishi","Lancer Evo IX","2005","JDM","Youngtimers","Épique",286,5.1,250,"2.0 4G63 Turbo"],
  ["lancer6","Mitsubishi","Lancer Evo VI","1999","JDM","Youngtimers","Épique",276,4.9,240,"2.0 4G63 Turbo"],
  ["swift","Suzuki","Swift Sport","2018","JDM","Citadines","Rare",138,8.1,210,"1.4 BoosterJet"],
  ["mini","Mini","Cooper S","2022","EU","Citadines","Rare",178,6.8,235,"2.0 Turbo"],
  ["bmwe36","BMW","M3 E36","1995","EU","Youngtimers","Épique",321,5.3,250,"3.2 6-cyl. en ligne"],
  ["bmwe46","BMW","M3 CSL E46","2003","EU","Youngtimers","Épique",360,4.6,250,"3.2 6-cyl. en ligne"],
  ["bmwm2","BMW","M2 Competition","2018","EU","Sportives","Épique",410,4.2,250,"3.0 Bi-turbo"],
  ["bmwm4","BMW","M4 CSL","2022","EU","Sportives","Légendaire",550,3.7,307,"3.0 Bi-turbo"],
  ["audia3","Audi","S3","2022","EU","Sportives","Rare",310,4.8,250,"2.0 TFSI"],
  ["auditt","Audi","TT RS","2022","EU","Sportives","Épique",400,3.7,250,"2.5 TFSI"],
  ["audirs3","Audi","RS3 Sportback","2022","EU","Sportives","Épique",400,3.8,250,"2.5 5-cylindres"],
  ["audirs6","Audi","RS6 Avant","2024","EU","Berlines","Épique",630,3.3,305,"4.0 V8 Biturbo"],
  ["audir8","Audi","R8 V10","2022","EU","Supercars","Légendaire",620,3.1,331,"5.2 V10"],
  ["merca45","Mercedes-AMG","A45 S","2021","EU","Sportives","Épique",421,3.9,270,"2.0 Turbo"],
  ["mercgt","Mercedes-AMG","GT R","2017","EU","Supercars","Légendaire",585,3.6,318,"4.0 V8 Biturbo"],
  ["mercsl","Mercedes-Benz","300 SL Gullwing","1954","EU","Classiques","Épique",215,8.8,250,"3.0 6-cylindres"],
  ["maybach","Mercedes-Maybach","S680","2024","EU","Berlines","Rare",612,4.5,250,"6.0 V12"],
  ["porsche911","Porsche","911 Carrera 4S","2024","EU","Supercars","Épique",450,3.4,306,"3.0 Flat-6"],
  ["porschegt3","Porsche","911 GT3 RS","2023","EU","Supercars","Légendaire",525,3.2,296,"4.0 Flat-6"],
  ["porsche718","Porsche","718 Cayman GT4","2021","EU","Sportives","Épique",420,4.4,302,"4.0 Flat-6"],
  ["porsche918","Porsche","918 Spyder","2015","EU","Hypercars","Mythique",887,2.6,345,"4.6 V8 Hybrid"],
  ["alfa","Alfa Romeo","Giulia Quadrifoglio","2023","EU","Berlines","Épique",510,3.9,308,"2.9 V6 Bi-turbo"],
  ["alfospider","Alfa Romeo","Spider Duetto","1966","EU","Classiques","Rare",109,12.0,190,"1.6 Twin-Cam"],
  ["giulietta","Alfa Romeo","Giulietta Sprint","1955","EU","Classiques","Rare",89,13.0,165,"1.3 Twin-Cam"],
  ["lancia","Lancia","Delta Integrale","1989","EU","Youngtimers","Épique",215,5.7,220,"2.0 Turbo"],
  ["lotuselise","Lotus","Elise Sport 220","2017","EU","Sportives","Épique",220,4.6,238,"1.8 Supercharged"],
  ["lotusevora","Lotus","Evora GT410","2021","EU","Supercars","Légendaire",416,4.1,305,"3.5 V6 Supercharged"],
  ["astonvantage","Aston Martin","Vantage","2024","EU","Supercars","Légendaire",535,3.5,325,"4.0 V8 Bi-turbo"],
  ["astondb11","Aston Martin","DB11","2019","EU","Supercars","Légendaire",608,3.7,340,"5.2 V12 Bi-turbo"],
  ["astonvalkyrie","Aston Martin","Valkyrie","2023","EU","Hypercars","Mythique",1177,2.5,402,"6.5 V12 Hybrid"],
  ["jaguarxe","Jaguar","XE SV Project 8","2018","EU","Berlines","Épique",600,3.7,320,"5.0 V8 Supercharged"],
  ["jagf","Jaguar","F-Type R","2022","EU","Supercars","Épique",575,3.7,300,"5.0 V8 Supercharged"],
  ["maseratigt","Maserati","GranTurismo Trofeo","2023","EU","Sportives","Épique",550,3.5,320,"3.0 V6 Nettuno"],
  ["ferf40","Ferrari","F40","1987","EU","Supercars","Légendaire",478,4.1,324,"2.9 V8 Bi-turbo"],
  ["fer488","Ferrari","488 GTB","2016","EU","Supercars","Légendaire",670,3.0,330,"3.9 V8 Bi-turbo"],
  ["ferlaf","Ferrari","LaFerrari","2013","EU","Hypercars","Mythique",963,2.9,350,"6.3 V12 Hybrid"],
  ["fer812","Ferrari","812 Superfast","2018","EU","Supercars","Légendaire",800,2.9,340,"6.5 V12"],
  ["lamhuracan","Lamborghini","Huracán EVO","2020","EU","Supercars","Légendaire",640,2.9,325,"5.2 V10"],
  ["lamaventador","Lamborghini","Aventador SVJ","2019","EU","Hypercars","Mythique",770,2.8,350,"6.5 V12"],
  ["lamrevuelto","Lamborghini","Revuelto","2024","EU","Hypercars","Mythique",1015,2.5,350,"6.5 V12 Hybrid"],
  ["mc720","McLaren","720S","2018","EU","Supercars","Légendaire",720,2.9,341,"4.0 V8 Bi-turbo"],
  ["mcp1","McLaren","P1","2013","EU","Hypercars","Mythique",916,2.8,350,"3.8 V8 Hybrid"],
  ["mcsenna","McLaren","Senna","2018","EU","Hypercars","Mythique",800,2.8,335,"4.0 V8 Bi-turbo"],
  ["bugveyron","Bugatti","Veyron 16.4","2005","EU","Hypercars","Mythique",1001,2.5,407,"8.0 W16 Quad-turbo"],
  ["bugchiron","Bugatti","Chiron Super Sport","2021","EU","Hypercars","Mythique",1600,2.4,440,"8.0 W16 Quad-turbo"],
  ["koenjesko","Koenigsegg","Jesko Absolut","2023","EU","Hypercars","Mythique",1600,2.5,482,"5.0 V8 Bi-turbo"],
  ["koenagera","Koenigsegg","Agera RS","2017","EU","Hypercars","Mythique",1160,2.8,447,"5.0 V8 Bi-turbo"],
  ["pagzonda","Pagani","Zonda R","2010","EU","Hypercars","Mythique",750,2.7,375,"6.0 V12 AMG"],
  ["rimirnevera","Rimac","Nevera","2022","EU","Hypercars","Mythique",1914,1.9,412,"4 moteurs électriques"],
  ["alpinea110","Alpine","A110","2018","EU","Sportives","Épique",252,4.5,250,"1.8 Turbo"],
  ["renault5turbo","Renault","R5 Turbo","1980","EU","Youngtimers","Épique",160,6.9,190,"1.4 Turbo central"],
  ["renault4","Renault","4L","1961","EU","Citadines","Commune",32,32.0,100,"0.7 4-cylindres"],
  ["peugeot3008","Peugeot","3008 GT Hybrid","2023","EU","SUV","Rare",300,5.9,240,"1.6 Hybrid"],
  ["citroenami","Citroën","AMI","2020","EU","Citadines","Commune",8,99.9,45,"Moteur électrique"],
  ["viper","Dodge","Viper SRT-10","2008","US","Supercars","Épique",600,3.6,306,"8.4 V10"],
  ["plymouthcuda","Plymouth","Barracuda Hemi","1971","US","Muscle Cars","Épique",425,5.8,240,"7.0 HEMI V8"],
  ["jeepgc","Jeep","Grand Cherokee Trackhawk","2018","US","SUV","Épique",707,3.7,290,"6.2 HEMI Supercharged"],
  ["eldorado","Cadillac","Eldorado","1976","US","Classiques","Rare",215,10.5,200,"8.2 V8"],
  ["delorean","DeLorean","DMC-12","1981","US","Youngtimers","Rare",130,10.5,177,"2.85 V6 PRV"],
  ["lexuslfa","Lexus","LFA","2012","JDM","Supercars","Légendaire",560,3.7,325,"4.8 V10"],
  ["toyota2000gt","Toyota","2000GT","1967","JDM","Classiques","Épique",150,8.5,220,"2.0 6-cylindres"],
  ["nissan300zx","Nissan","300ZX Turbo","1990","JDM","Youngtimers","Rare",300,5.0,250,"3.0 VG30DETT"],
  ["mitsubishi3000gt","Mitsubishi","3000GT VR-4","1996","JDM","Youngtimers","Épique",320,5.0,250,"3.0 6G72 Bi-turbo"],
  ["mazda787b","Mazda","787B","1991","JDM","Compétition","Mythique",700,3.1,320,"R26B 4-Rotor"],
  ["bmwz8","BMW","Z8","2000","EU","Youngtimers","Épique",400,4.7,250,"4.9 V8"],
  ["mercedes190e","Mercedes-Benz","190E 2.5-16 Evo II","1990","EU","Youngtimers","Épique",235,7.5,250,"2.5 4-cylindres 16V"],
  ["opelgt","Opel","GT","1972","EU","Classiques","Rare",90,11.6,185,"1.9 4-cylindres"],
  ["audietrongt","Audi","e-tron GT","2024","EU","Sportives","Épique",646,3.3,250,"Électrique Dual Motor"],
  ["vwidbuzz","Volkswagen","ID. Buzz GTX","2024","EU","Utilitaires","Rare",340,6.4,160,"Électrique Dual Motor"],
  ["ferrari250gto","Ferrari","250 GTO","1962","EU","Classiques","Mythique",300,6.1,280,"3.0 V12"],
  ["lambocountach","Lamborghini","Countach 5000 QV","1985","EU","Youngtimers","Épique",455,4.7,295,"5.2 V12"],
  ["fiat124","Fiat","124 Spider","1966","EU","Classiques","Rare",90,11.0,175,"1.4 Twin-Cam"],
  ["alfa33stradale","Alfa Romeo","33 Stradale","2024","EU","Hypercars","Mythique",750,2.0,333,"3.0 V6 Bi-turbo"],
  ["mclarenf1","McLaren","F1","1992","EU","Hypercars","Mythique",627,3.2,391,"6.1 V12 BMW"],
  ["fordgt","Ford","GT","2017","US","Supercars","Légendaire",647,3.0,348,"3.5 V6 EcoBoost"],
  ["smart","Smart","Fortwo","2018","EU","Citadines","Commune",90,11.9,151,"0.9 Turbo"]
];

// Fallback SVG local et correspondances Wikimedia vérifiées.
const fallbackSvg = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#303038"/><stop offset="1" stop-color="#121215"/></linearGradient></defs>
    <rect width="900" height="600" fill="url(#g)"/>
    <path d="M130 430h640l-55-115-105-55H390l-95 55-165 115z" fill="#3a3a43"/>
    <circle cx="290" cy="430" r="75" fill="#111"/><circle cx="290" cy="430" r="38" fill="#5b5b64"/>
    <circle cx="610" cy="430" r="75" fill="#111"/><circle cx="610" cy="430" r="38" fill="#5b5b64"/>
  </svg>`);

window.CARS = CAR_ROWS.map(([id, brand, name, year, region, category, rarity, power, zeroToHundred, topSpeed, engine]) => {
  const model = name;
  const origin = region === "JDM" ? "Japon" : region === "US" ? "États-Unis" : "Europe";
  let country = "Italie & autres";
  if (["Renault","Peugeot","Citroën","Dacia","Bugatti","Alpine"].includes(brand)) country = "France";
  else if (["Ford","Chevrolet","Dodge","Tesla","Cadillac","Plymouth","Jeep","DeLorean"].includes(brand)) country = "USA";
  else if (["Toyota","Honda","Mazda","Nissan","Subaru","Mitsubishi","Suzuki","Lexus"].includes(brand)) country = "Japon";
  else if (["Volkswagen","BMW","Audi","Mercedes-AMG","Mercedes-Benz","Mercedes-Maybach","Porsche","Opel","Smart"].includes(brand)) country = "Allemagne";
  else if (["Ferrari","Lamborghini","Fiat","Abarth","Alfa Romeo","Maserati","Pagani","Rimac","Lancia"].includes(brand)) country = "Italie & autres";
  else if (["Lotus","Aston Martin","Jaguar","McLaren","Koenigsegg","Mini"].includes(brand)) country = "Italie & autres";
  return {
    id, name, brand, model, year:Number(year), region, country, category, rarity, power, zeroToHundred, acceleration:zeroToHundred, topSpeed, engine,
    origin, drivetrain: region === "JDM" ? "Propulsion / intégrale selon version" : "Propulsion ou intégrale selon version",
    gearbox: "Boîte adaptée à la génération", image: fallbackSvg,
    shortHistory: `${brand} ${name} représente une étape marquante de sa catégorie. Cette génération a marqué les passionnés par son caractère, son moteur et son héritage en course comme sur route.`,
    fullHistory: `${brand} ${name}, produite autour de ${year}, s'est imposée dans la mémoire automobile grâce à son positionnement, ses performances et son identité. Selon les versions, elle a inspiré la passion des collectionneurs et s'est distinguée sur route ou en compétition. Son héritage reste visible dans les modèles actuels et dans la culture automobile.`,
    history: `${brand} ${name} s'est imposée grâce à son caractère unique et à son importance pour les passionnés. Elle illustre une génération précise de l'automobile, entre innovation technique, culture sportive et héritage durable.`
  };
});

window.COMMONS_IMAGE_OVERRIDES = COMMONS_IMAGE_OVERRIDES;
Object.entries(COMMONS_IMAGE_OVERRIDES).forEach(([id, url]) => {
  const car = window.CARS.find((item) => item.id === id);
  if (car) car.image = url;
});

const COMMONS_IMAGE_ALIASES = {
  beetle: ["Volkswagen Beetle 1303","Volkswagen Super Beetle 1303","Volkswagen 1303"],
  panda: ["Fiat Panda 100HP","Fiat Panda 100 HP","Fiat Panda 100"],
  mitsubishi3000gt: ["Mitsubishi 3000GT VR-4","Mitsubishi GTO VR4","Mitsubishi GTO"]
};
window.COMMONS_IMAGE_ALIASES = COMMONS_IMAGE_ALIASES;

const COMMONS_IMAGE_OVERRIDES = {
  "306": "https://upload.wikimedia.org/wikipedia/commons/8/8a/Peugeot_306_S16.jpg",
  "205gti": "https://upload.wikimedia.org/wikipedia/commons/b/ba/1990_Peugeot_205_GTi_1.6_Front.jpg",
  "2cv": "https://upload.wikimedia.org/wikipedia/commons/6/6d/1984_Citro%C3%ABn_2CV6_Transat_%26_1986_Citro%C3%ABn_2CV6_%2813473138974%29.jpg",
  "megane3": "https://upload.wikimedia.org/wikipedia/commons/7/70/Renault_M%C3%A9gane_III_Phase_I_F%C3%BCnft%C3%BCrer_Dynamique_Perlmuttschwarz.JPG"
};
async function searchCommonsCarImage(car) {
  const aliasQueries = COMMONS_IMAGE_ALIASES[car.id] || [`${car.brand} ${car.name}`];
  for (const query of aliasQueries) {
    const params = new URLSearchParams({
      action:"query",
      generator:"search",
      gsrsearch: `${query} filetype:bitmap`,
      gsrnamespace:"6",
      gsrlimit:"8",
      prop:"imageinfo",
      iiprop:"url|mime",
      iiurlwidth:"900",
      origin:"*",
      format:"json"
    });
    try {
      const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
        headers:{ "User-Agent":"GarageTCG-ImageVerifier/1.0" }
      });
      if (!response.ok) continue;
      const json = await response.json();
      const pages = Object.values(json.query?.pages || {});
      const exact = pages.find((page) => {
        const title = (page.title || "").toLowerCase();
        const brand = car.brand.toLowerCase();
        const model = car.name.toLowerCase().split(/[\s-]+/).find((term) => term.length >= 3);
        return title.includes(brand) && (!model || title.includes(model));
      });
      const candidate = exact || pages.find((page) => {
        const title = (page.title || "").toLowerCase();
        return title.includes(car.brand.toLowerCase()) && (title.includes(car.name.toLowerCase()) ||
          car.name.toLowerCase().split(/[\s-]+/).some((term) => term.length >= 4 && title.includes(term)));
      });
      const info = candidate?.imageinfo?.[0];
      if (info && /^image\/(jpeg|png|webp)$/i.test(info.mime || "") && (info.thumburl || info.url)) {
        return info.thumburl || info.url;
      }
    } catch (error) {
      console.warn("Recherche Commons impossible.", query, error);
    }
  }
  return null;
}

async function hydrateExactCarImages() {
  for (let index = 0; index < window.CARS.length; index++) {
    const car = window.CARS[index];
    if (COMMONS_IMAGE_OVERRIDES[car.id]) continue;
    const image = await searchCommonsCarImage(car);
    if (image) car.image = image;
    if (index % 5 === 4) await new Promise((resolve) => setTimeout(resolve, 350));
  }
  if (typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent("cars-images-ready"));
  }
}

hydrateExactCarImages();
