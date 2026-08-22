/* =========================================================
   GALACTIC BUTTERFLY™ — INTRO JOURNEY
========================================================= */

(function () {
  const intro = document.getElementById("butterflyIntro");
  const title = document.getElementById("introTitle");
  const text = document.getElementById("introText");
  const chapter = document.getElementById("introChapter");
  const next = document.getElementById("introNext");
  const skip = document.getElementById("introSkip");
  const progress = document.getElementById("introProgressBar");

  if (!intro || !title || !text || !next) return;

  const chapters = [
    {
      chapter: "01",
      title: "Preden vstopiš, se ustavi.",
      text: "To ni običajna aplikacija.<br>To je začetek živega eksperimenta.",
      button: "VSTOPI V POTOVANJE"
    },
    {
      chapter: "02",
      title: "Kaj je čas?",
      text: "Ne moreš ga videti.<br>Ne moreš ga prijeti.<br>Ne moreš ga ustaviti.<br><br>In vendar v njem živiš vsak trenutek svojega življenja.<br><strong>Čas je neviden. Mi pa smo njegov obraz.</strong>",
      button: "NADALJUJ"
    },
    {
      chapter: "03",
      title: "Ti si en trenutek časa, ki se nikoli več ne bo ponovil.",
      text: "Tvoja zgodba je drugačna. Tvoje izkušnje so drugačne. Tvoj pogled je drugačen.<br><br><strong>Ne obstaja nihče drug, ki bi lahko bil ti.</strong>",
      button: "NADALJUJ"
    },
    {
      chapter: "04",
      title: "Kaj boš naredil/a s svojim trenutkom?",
      text: "Creator ni nekdo, ki mora imeti že pripravljen velik projekt.<br><br>Creator je človek, ki se odloči:<br><strong>Iz tega trenutka bom ustvaril/a nekaj, česar prej ni bilo.</strong>",
      button: "NADALJUJ"
    },
    {
      chapter: "05",
      title: "260",
      text: "260 Creator Portalov.<br><br>Struktura, navdihnjena z ritmom tradicionalnega Tzolk'ina, 260-dnevnega cikla, ki nastaja skozi preplet 20 imen dni in 13 števil.<br><br>Ne pove ti, kdo moraš biti. Daje nam strukturo za srečanje različnih pojavnih točk časa.",
      button: "NADALJUJ"
    },
    {
      chapter: "06",
      title: "Kaj se zgodi, ko se srečamo?",
      text: "260 različnih obrazov časa.<br>260 različnih zgodb.<br>260 različnih perspektiv.<br><br>Ne vemo, kaj bo nastalo.<br><strong>Morda prav zato lahko nastane nekaj, česar nihče od nas ne bi mogel ustvariti sam.</strong>",
      button: "NADALJUJ"
    },
    {
      chapter: "07",
      title: "Galaktični Metulj",
      text: "260 različnih pojavnih točk.<br>Neskončno možnosti povezovanja.<br>En živ sistem.<br><br><strong>Metulj ni dokončana stvar. Metulj se spreminja.</strong>",
      button: "NADALJUJ"
    },
    {
      chapter: "08",
      title: "Nisi tukaj, da bi našel/la svoje mesto v času.",
      text: "Tukaj si, da se spomniš, da si že eden njegovih obrazov.<br><br><strong>Kaj želi skozi tebe postati vidno?</strong>",
      button: "ODPRI MOJ VSTOP"
    },
    {
      chapter: "09",
      title: "BLINKITA MULTIVERSE™",
      text: "<strong>260 CREATOR PORTALOV · ∞ CREATORJEV · EN ŽIVI SVET</strong><br><br>Ne vemo, kaj se bo zgodilo.<br><strong>Prav zato ga ustvarjamo.</strong>",
      button: "VSTOPI V GALAKTIČNEGA METULJA"
    }
  ];

  let index = 0;

  function render(i, animate) {
    const item = chapters[i];
    if (animate) {
      intro.classList.remove("chapter-change");
      void intro.offsetWidth;
      intro.classList.add("chapter-change");
    }
    chapter.textContent = item.chapter;
    title.innerHTML = item.title;
    text.innerHTML = item.text;
    next.textContent = item.button;
    progress.style.width = `${((i + 1) / chapters.length) * 100}%`;
  }

  function enter() {
    localStorage.setItem("blinkitaMultiverseIntroSeen", "true");
    intro.classList.add("is-leaving");
    setTimeout(() => {
      intro.style.display = "none";
      document.body.style.overflow = "";
    }, 950);
  }

  function skipIntro() {
    localStorage.setItem("blinkitaMultiverseIntroSeen", "true");
    enter();
  }

  next.addEventListener("click", function () {
    if (index < chapters.length - 1) {
      index += 1;
      render(index, true);
      return;
    }
    enter();
  });

  if (skip) skip.addEventListener("click", skipIntro);

  // Development / testing: append ?intro=1 to the URL to replay the journey.
  const forceIntro = new URLSearchParams(window.location.search).get("intro") === "1";
  const seen = localStorage.getItem("blinkitaMultiverseIntroSeen") === "true";

  if (seen && !forceIntro) {
    intro.style.display = "none";
    document.body.style.overflow = "";
  } else {
    document.body.style.overflow = "hidden";
    render(0, false);
  }
})();
