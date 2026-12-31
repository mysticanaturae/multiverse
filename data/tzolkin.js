/* =========================================================
   BLINKITA MULTIVERSE™ — TZOLK'IN CORE

   Traditional Tzolk'in day-sign names and the 260-position
   calculation used by the current application live here.

   This file is data + pure calendar logic only. UI, Firebase,
   DOM creation and membership logic belong elsewhere.
========================================================= */

/* =========================================================
   TRADITIONAL TZOLK'IN DAY SIGNS
========================================================= */

const tzolkinSignNamesSimple = [

  "Krokodil",
  "Veter",
  "Noč",
  "Seme",
  "Kača",
  "Smrt",
  "Jelen",
  "Zajec",
  "Voda",
  "Pes",
  "Opica",
  "Cesta",
  "Trstika",
  "Jaguar",
  "Orel",
  "Sova",
  "Zemlja",
  "Ogledalo",
  "Nevihta",
  "Sonce"

];


const tzolkinSignNamesFull = [

  "Imix / Krokodil",
  "Ik / Veter",
  "Akbal / Noč",
  "Kan / Seme",
  "Chicchan / Kača",
  "Cimi / Smrt",
  "Manik / Jelen",
  "Lamat / Zajec",
  "Muluc / Voda",
  "Oc / Pes",
  "Chuen / Opica",
  "Eb / Cesta",
  "Ben / Trstika",
  "Ix / Jaguar",
  "Men / Orel",
  "Cib / Sova",
  "Caban / Zemlja",
  "Eznab / Ogledalo",
  "Cauac / Nevihta",
  "Ahau / Sonce"

];


/* =========================================================
   SIGN IMAGES
========================================================= */

const tzolkinSignImages = [

"https://static.wixstatic.com/media/7535eb_8b15827f3f0749f58b47edf2ec8ff34a~mv2.png",

"https://static.wixstatic.com/media/7535eb_da5c22d0b20c4650ae78bd78d44bdf90~mv2.png",

"https://static.wixstatic.com/media/7535eb_1431fb4ee97a418383209553a73974e5~mv2.png",

"https://static.wixstatic.com/media/7535eb_63fa92348cef45778a33ea8df474f3b8~mv2.png",

"https://static.wixstatic.com/media/7535eb_b144e80ceccc4304b10027e8d2f1e674~mv2.png",

"https://static.wixstatic.com/media/7535eb_9eda107ea6ed46e8880d6cd3394b3eca~mv2.png",

"https://static.wixstatic.com/media/7535eb_498008e2e9fb4c7ebc66e4a2cf25a1d4~mv2.png",

"https://static.wixstatic.com/media/7535eb_a86c9fe89c5f4f4d8a810c284e40bf13~mv2.png",

"https://static.wixstatic.com/media/7535eb_b1612f1d298245a483212ca3997b6872~mv2.png",

"https://static.wixstatic.com/media/7535eb_fcf459036d31451fb913cd556bdf98b1~mv2.png",

"https://static.wixstatic.com/media/7535eb_c5e4c01f59e74424806a8b82d55ea9c9~mv2.png",

"https://static.wixstatic.com/media/7535eb_8b1bd5f0bebf4e9e84734d0dd7c18a55~mv2.png",

"https://static.wixstatic.com/media/7535eb_5a43cbda692c4bff8790b8d4fe769ec5~mv2.png",

"https://static.wixstatic.com/media/7535eb_891ac2c5109f44c8927f69170b93aa78~mv2.png",

"https://static.wixstatic.com/media/7535eb_bcc1d28cea634696895554c9f25a2788~mv2.png",

"https://static.wixstatic.com/media/7535eb_acd453dcd54e4ca29483cb610e3bab2e~mv2.png",

"https://static.wixstatic.com/media/7535eb_d413aa3902864a09a3c2bb1ae2996b53~mv2.png",

"https://static.wixstatic.com/media/7535eb_57d9eafe0dd249ddb5194e43a629e516~mv2.png",

"https://static.wixstatic.com/media/7535eb_413ee006283f479dbb46cc737b796bb4~mv2.png",

"https://static.wixstatic.com/media/7535eb_18fc81a965aa4e69974f11d5bb68dc60~mv2.png"

];


/* =========================================================
   TONE DESCRIPTIONS
========================================================= */

const toneDescriptions = {

  1:
    "Začetek in iniciacija — iskra, ki odpira nov cikel.",

  2:
    "Dvojnost in odnos — srečanje nas uči ravnotežja.",

  3:
    "Gibanje in ustvarjalnost — energija prehaja v dejanje.",

  4:
    "Oblika in struktura — postavljanje temeljev.",

  5:
    "Moč in osredotočenje — zbiranje energije.",

  6:
    "Ravnotežje in organizacija — usklajevanje.",

  7:
    "Središče in refleksija — poslušanje notranjega sveta.",

  8:
    "Ravnovesje in integriteta — delovanje iz jedra.",

  9:
    "Usmeritev in uresničevanje — moč namere.",

  10:
    "Manifestacija — nekaj postane vidno v svetu.",

  11:
    "Osvoboditev — razgradnja starega.",

  12:
    "Sodelovanje — povezovanje posameznega in skupnega.",

  13:
    "Zaključek in prehod — celota se vrne v nov začetek."

};


/* =========================================================
   SIGN DESCRIPTIONS
========================================================= */

const signShortDesc = {

  "Krokodil":
    "Izvor, začetek, materinska moč in prvinska energija.",

  "Veter":
    "Gibanje, dih, komunikacija in prenos idej.",

  "Noč":
    "Sanje, notranji svet, intuicija in skrivnost.",

  "Seme":
    "Potencial, rast, možnost in razvoj.",

  "Kača":
    "Življenjska sila, preobrazba in instinkt.",

  "Smrt":
    "Zaključek, prehod, transformacija in očiščenje.",

  "Jelen":
    "Stabilnost, opora, srčna moč in usmeritev.",

  "Zajec":
    "Lepota, harmonija, umetnost in ravnovesje.",

  "Voda":
    "Čustva, čiščenje, tok in občutljivost.",

  "Pes":
    "Zvestoba, srce, odnosi in skupnost.",

  "Opica":
    "Igra, ustvarjalnost, radovednost in spontanost.",

  "Cesta":
    "Pot, gibanje, usmeritev in življenjski proces.",

  "Trstika":
    "Rast, pokončnost, moč in stabilnost.",

  "Jaguar":
    "Zaščita, skrivnost, moč in globina.",

  "Orel":
    "Širina pogleda, vizija in perspektiva.",

  "Sova":
    "Nočni vid, zaznavanje, modrost in resnica.",

  "Zemlja":
    "Gibanje, sinhronost, opora in povezava z naravo.",

  "Ogledalo":
    "Odsev, jasnost, resnica in razločevanje.",

  "Nevihta":
    "Preobrazba, očiščenje in močno gibanje.",

  "Sonce":
    "Svetloba, celovitost, zavest in izpolnitev."

};


/* =========================================================
   TRADITIONAL TZOLK'IN CORRELATION — GMT 584283

   Verified anchor used by the BLINKITA traditional calendar:
   2012-12-21 = 4 Ajaw (Kin 160)
   2026-10-10 = 1 Imix (Kin 1)

   The 260-day sequence is 13 tones × 20 day signs.
   This calculation is date-only and uses UTC calendar days,
   avoiding browser-local timezone and daylight-saving shifts.

   Historical Firebase records are NOT rewritten. Their stored
   Kin and portal assignment remain intact. New registrations
   receive the traditional GMT 584283 calculation and a
   calculation-version marker, so old and new records can be
   distinguished transparently.
========================================================= */

const TZOLKIN_CORRELATION = "GMT 584283";
const TZOLKIN_CALCULATION_VERSION = "traditional-gmt584283-v1";
const CORRELATION_START_DATE = "2026-10-10";
const CORRELATION_START_KIN = 1;


/* =========================================================
   KIN CALCULATION
========================================================= */

function calculateKin(dateStr) {
  if (!dateStr || !/^\\d{4}-\\d{2}-\\d{2}$/.test(dateStr)) return 1;

  const [year, month, day] = dateStr.split("-").map(Number);
  const [startYear, startMonth, startDay] = CORRELATION_START_DATE.split("-").map(Number);

  const birthUtc = Date.UTC(year, month - 1, day);
  const anchorUtc = Date.UTC(startYear, startMonth - 1, startDay);

  const dateCheck = new Date(birthUtc);
  if (
    dateCheck.getUTCFullYear() !== year ||
    dateCheck.getUTCMonth() !== month - 1 ||
    dateCheck.getUTCDate() !== day
  ) {
    return 1;
  }

  const diffDays = Math.round((birthUtc - anchorUtc) / 86400000);
  return ((diffDays + CORRELATION_START_KIN - 1) % 260 + 260) % 260 + 1;
}


/* =========================================================
   KIN → TONE / SIGN

   This expresses the 260-position repeating cycle:

   number: 1–13
   sign:   20-day sequence
========================================================= */

function kinToTone(kin) {

  return ((kin - 1) % 13) + 1;

}


function kinToSignIndex(kin) {

  return (kin - 1) % 20;

}


function getKinData(kin) {

  const tone =
    kinToTone(kin);

  const signIndex =
    kinToSignIndex(kin);

  const sign =
    tzolkinSignNamesSimple[signIndex];

  return {

    kin,
    tone,
    sign,
    fullSign:
      tzolkinSignNamesFull[signIndex],
    toneDescription:
      toneDescriptions[tone],
    signDescription:
      signShortDesc[sign]

  };

}
