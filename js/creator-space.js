/* =========================================================
   BLINKITA CREATOR SPACE™ ENGINE
   V2.0 — LIVING BUTTERFLY
========================================================= */


/* =========================================================
   CREATOR SPACE DOM
========================================================= */

const creatorSpaceOverlay =
  document.getElementById("creatorSpaceOverlay");

const creatorSpaceIdentity =
  document.getElementById("creatorName");


/* =========================================================
   CREATOR STATE
========================================================= */

let currentCreator = null;


/* =========================================================
   OPEN CREATOR SPACE
========================================================= */

function openCreatorSpace(
  creatorNumber,
  creatorData = null
) {

  currentCreator = {

    id:
      creatorData?.id ||
      localStorage.getItem("blinkitaCreatorId") ||
      "",

    kin:
      Number(creatorNumber) || 1,

    name:
      creatorData?.name ||
      localStorage.getItem(
        "blinkitaCreatorName"
      ) ||
      "Creator",

    email:
      creatorData?.email ||
      "",

    createdAt:
      Number(
        creatorData?.createdAt ||
        localStorage.getItem(
          "blinkitaCreatorCreatedAt"
        )
      ) || Date.now()

  };


  /* =======================================================
     SAVE CREATOR LOCALLY
  ====================================================== */

  localStorage.setItem("blinkitaCreatorId", currentCreator.id);

  localStorage.setItem(
    "blinkitaCreatorName",
    currentCreator.name
  );

  localStorage.setItem(
    "blinkitaCreatorCreatedAt",
    currentCreator.createdAt
  );

  localStorage.setItem(
    "blinkitaCreatorKin",
    currentCreator.kin
  );


  /* =======================================================
     CREATOR IDENTITY
  ====================================================== */

  if (creatorSpaceIdentity) {

    creatorSpaceIdentity.textContent =
      currentCreator.name;

  }


  /* =======================================================
     BUILD PERSONAL BUTTERFLY
  ====================================================== */

  buildPersonalButterfly();


  /* =======================================================
     UPDATE PERSONAL DAY
  ====================================================== */

  updateLivingButterfly();


  /* =======================================================
     OPEN
  ====================================================== */

  if (creatorSpaceOverlay) {

    creatorSpaceOverlay.classList.add(
      "active"
    );

    document.body.style.overflow =
      "hidden";

  }

}


/* =========================================================
   CLOSE CREATOR SPACE
========================================================= */

function closeCreatorSpace() {

  if (creatorSpaceOverlay) {

    creatorSpaceOverlay.classList.remove(
      "active"
    );

  }

  document.body.style.overflow =
    "";

}


/* =========================================================
   CLOSE BUTTON
========================================================= */

const creatorSpaceClose =
  document.getElementById(
    "creatorSpaceExit"
  );

if (creatorSpaceClose) {

  creatorSpaceClose.addEventListener("click", function () {
    window.location.href = "/";
  });

}


/* =========================================================
   CLICK OUTSIDE
========================================================= */

if (creatorSpaceOverlay) {

  creatorSpaceOverlay.addEventListener(
    "click",
    function(e) {

      if (
        e.target ===
        creatorSpaceOverlay
      ) {

        closeCreatorSpace();

      }

    }
  );

}


/* =========================================================
   ESCAPE
========================================================= */

document.addEventListener(
  "keydown",
  function(e) {

    if (
      e.key === "Escape"
    ) {

      closeCreatorSpace();

    }

  }
);


/* =========================================================
   260-DAY CYCLE
========================================================= */

function getLivingButterflyState() {

  if (!currentCreator) {

    return {

      day: 1,

      cycle: 1,

      activated: 1

    };

  }


  const createdAt =
    Number(
      currentCreator.createdAt
    );


  /*
    Compare calendar days rather than
    raw 24-hour periods.

    This means the Creator gets one
    Living Butterfly activation per
    calendar day.
  */

  const start =
    new Date(createdAt);

  const today =
    new Date();


  start.setHours(
    0, 0, 0, 0
  );

  today.setHours(
    0, 0, 0, 0
  );


  const millisecondsPerDay =
    24 * 60 * 60 * 1000;


  const elapsedDays =
    Math.floor(
      (
        today.getTime() -
        start.getTime()
      ) /
      millisecondsPerDay
    );


  /*
    First day = DAY 1
  */

  const totalDay =
    Math.max(
      1,
      elapsedDays + 1
    );


  /*
    1–260  → Cycle 1
    261–520 → Cycle 2
    521–780 → Cycle 3
    etc.
  */

  const cycle =
    Math.floor(
      (totalDay - 1) / 260
    ) + 1;


  /*
    Position inside the current
    260-day cycle.
  */

  const day =
    (
      (totalDay - 1) % 260
    ) + 1;


  return {

    totalDay,

    cycle,

    day,

    activated:
      day

  };

}


/* =========================================================
   BUILD PERSONAL BUTTERFLY
========================================================= */

function buildPersonalButterfly() {

  const left =
    document.getElementById(
      "personalButterflyLeft"
    );

  const right =
    document.getElementById(
      "personalButterflyRight"
    );


  if (!left || !right) return;


  left.innerHTML =
    "";

  right.innerHTML =
    "";


  /*
    The personal butterfly has exactly
    the same 260-position architecture
    as the Galactic Butterfly.

    Left:
    1 → 130

    Right:
    131 → 260

    Right wing:
    first 10 positions empty.
  */


  /* =======================================================
     LEFT WING
  ====================================================== */

  for (
    let kin = 1;
    kin <= 130;
    kin++
  ) {

    const portal =
      createPersonalPortal(
        kin
      );

    left.appendChild(
      portal
    );

  }


  /* =======================================================
     RIGHT WING — FIRST 10 EMPTY
  ====================================================== */

  for (
    let i = 0;
    i < 10;
    i++
  ) {

    const empty =
      document.createElement(
        "div"
      );

    empty.className =
      "personal-portal personal-portal-empty";

    right.appendChild(
      empty
    );

  }


  /* =======================================================
     RIGHT WING
  ====================================================== */

  for (
    let kin = 131;
    kin <= 260;
    kin++
  ) {

    const portal =
      createPersonalPortal(
        kin
      );

    right.appendChild(
      portal
    );

  }

}


/* =========================================================
   CREATE PERSONAL PORTAL
========================================================= */

function createPersonalPortal(
  kin
) {

  const portal =
    document.createElement(
      "div"
    );


  portal.className =
    "personal-portal";


  portal.dataset.kin =
    kin;


  portal.textContent =
    kin;


  return portal;

}


/* =========================================================
   UPDATE PERSONAL BUTTERFLY
========================================================= */

function updateLivingButterfly() {
  const state = getLivingButterflyState();

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  setText("creatorCycleIndicator", `CYCLE ${state.cycle}`);
  setText("creatorCycle", state.cycle);
  setText("creatorDay", state.day);
  setText("butterflyProgressNumber", state.day);
  setText("butterflyProgressPercent", `${((state.day / 260) * 100).toFixed(1)}%`);
  setText("butterflyProgressText", `${state.day}. energija se danes prebuja.`);
  setText("journeyCycleNumber", state.cycle);
  setText(
    "journeyMessage",
    state.day === 260
      ? "Danes se zaključuje tvoj 260-dnevni cikel."
      : `Tvoje osebno potovanje je na dnevu ${state.day} od 260.`
  );

  const progressFill = document.getElementById("butterflyProgressFill");
  if (progressFill) progressFill.style.width = `${(state.day / 260) * 100}%`;

  document.querySelectorAll(".personal-portal").forEach(portal => {
    const kin = Number(portal.dataset.kin);
    portal.classList.toggle("personal-awakened", kin <= state.day);
    portal.classList.toggle("personal-today", kin === state.day);
    if (kin <= state.day) portal.dataset.cycle = state.cycle;
    else portal.removeAttribute("data-cycle");
  });

  const now = new Date();
  const localDate = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");
  const dailyKin = calculateKin(localDate);
  const daily = getKinData(dailyKin);
  const readableDate = new Intl.DateTimeFormat("sl-SI", {
    day: "numeric", month: "long", year: "numeric"
  }).format(now);

  setText("creatorTodayDate", readableDate);
  setText("creatorTodayEnergy", `Kin ${dailyKin} · Ton ${daily.tone}`);
  setText("creatorTodaySign", daily.fullSign);
  setText("creatorTodayDescription", `${daily.toneDescription} ${daily.signDescription}`);
  setText("currentEnergyNumber", dailyKin);
  setText("currentEnergyName", `${daily.tone} · ${daily.sign}`);
  setText("currentEnergyDescription", `${daily.toneDescription} ${daily.signDescription}`);
}

/* =========================================================
   AFTER CREATOR REGISTRATION
========================================================= */

const originalShowResultMessage =
  window.showResultMessage;


window.showResultMessage =
  function(
    kin,
    name,
    creatorData = {}
  ) {

    /*
      Preserve the original application
      result message.
    */

    if (
      typeof originalShowResultMessage ===
      "function"
    ) {

      originalShowResultMessage(
        kin,
        name
      );

    }


    /*
      Remember this Creator immediately.
    */

    localStorage.setItem("blinkitaCreatorName", name || "Creator");
    localStorage.setItem("blinkitaCreatorKin", String(kin));
    if (creatorData.id) localStorage.setItem("blinkitaCreatorId", creatorData.id);
    const createdAt = Number(creatorData.createdAt) || Date.now();
    localStorage.setItem("blinkitaCreatorCreatedAt", String(createdAt));


    const resultMessageEl =
      document.getElementById(
        "resultMessage"
      );


    if (!resultMessageEl) return;


    setTimeout(
      function() {

        if (
          document.getElementById(
            "enterCreatorSpaceButton"
          )
        ) {

          return;

        }


        const button =
          document.createElement(
            "button"
          );


        button.id =
          "enterCreatorSpaceButton";


        button.textContent =
          "🦋 ENTER MY CREATOR SPACE ✨";


        button.className =
          "creator-access-button creator-access-primary";


        button.type =
          "button";


        button.addEventListener(
          "click",
          function() {

            openCreatorSpace(kin, {
              id: creatorData.id || localStorage.getItem("blinkitaCreatorId") || "",
              name,
              email: creatorData.email || "",
              kin,
              createdAt
            });

          }
        );


        resultMessageEl.appendChild(
          document.createElement(
            "br"
          )
        );


        resultMessageEl.appendChild(
          button
        );

      },
      100
    );

  };


/* =========================================================
   MIDNIGHT / NEW DAY CHECK
========================================================= */

setInterval(
  function() {

    if (
      currentCreator &&
      (!creatorSpaceOverlay || creatorSpaceOverlay.classList.contains("active"))
    ) {

      updateLivingButterfly();

    }

  },
  60 * 1000
);


/* =========================================================
   RESTORE CREATOR SPACE — VERIFY SERVER-SIDE IDENTITY
========================================================= */
(async function restoreCreatorSpace() {
  const storedId = localStorage.getItem("blinkitaCreatorId") || "";
  if (!storedId) {
    window.location.replace("/");
    return;
  }

  try {
    if (!window.YOUNIQUE || !window.YOUNIQUE.client) {
      throw new Error("BLINKITA authentication is unavailable");
    }

    const { data, error } = await window.YOUNIQUE.client().auth.getSession();
    if (error) throw error;
    const session = data && data.session;
    if (!session || !session.access_token) {
      window.location.replace("/");
      return;
    }

    const response = await fetch("/api/creator/claim-preview", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + session.access_token,
        Accept: "application/json"
      },
      cache: "no-store"
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.ok || payload.match !== "single" ||
        !payload.candidate || payload.candidate.id !== storedId) {
      window.location.replace("/");
      return;
    }

    // Complete the server-side claim before opening Creator Space.
    // This also migrates a matching legacy record into the private identity
    // path when someone visits /creator-space directly with a valid session.
    const claimResponse = await fetch("/api/creator/claim", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + session.access_token,
        Accept: "application/json"
      },
      cache: "no-store"
    });
    const claimPayload = await claimResponse.json().catch(() => ({}));
    if (!claimResponse.ok || !claimPayload.ok || !claimPayload.creator ||
        claimPayload.creator.id !== storedId) {
      window.location.replace("/");
      return;
    }

    const creator = claimPayload.creator;
    if (!creator.kin || !creator.name) {
      window.location.replace("/");
      return;
    }

    openCreatorSpace(creator.kin, {
      id: creator.id,
      name: creator.name,
      email: String(session.user && session.user.email || "").trim().toLowerCase(),
      kin: creator.kin,
      createdAt: creator.createdAt || Date.now()
    });
  } catch (error) {
    console.error("Secure Creator Space restore failed:", error);
    window.location.replace("/");
  }
})();
