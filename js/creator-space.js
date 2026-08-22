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
  document.getElementById("creatorSpaceIdentity");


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
      localStorage.getItem(
        "blinkitaCreatorEmail"
      ) ||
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

  localStorage.setItem(
    "blinkitaCreatorName",
    currentCreator.name
  );

  localStorage.setItem(
    "blinkitaCreatorEmail",
    currentCreator.email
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
    "creatorSpaceClose"
  );

if (creatorSpaceClose) {

  creatorSpaceClose.addEventListener(
    "click",
    closeCreatorSpace
  );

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

  const state =
    getLivingButterflyState();


  /* =======================================================
     STATUS
  ====================================================== */

  const cycleEl =
    document.getElementById(
      "livingButterflyCycle"
    );

  const dayEl =
    document.getElementById(
      "livingButterflyDay"
    );

  const progressNumber =
    document.getElementById(
      "livingButterflyProgressNumber"
    );

  const progressFill =
    document.getElementById(
      "livingButterflyProgressFill"
    );

  const message =
    document.getElementById(
      "livingButterflyMessage"
    );


  if (cycleEl) {

    cycleEl.textContent =
      `CYCLE ${state.cycle}`;

  }


  if (dayEl) {

    dayEl.textContent =
      `DAY ${state.day} / 260`;

  }


  if (progressNumber) {

    progressNumber.textContent =
      `${state.day} / 260`;

  }


  if (progressFill) {

    progressFill.style.width =
      `${(state.day / 260) * 100}%`;

  }


  /* =======================================================
     ACTIVATE PORTALS
  ====================================================== */

  const portals =
    document.querySelectorAll(
      ".personal-portal"
    );


  portals.forEach(
    portal => {

      const kin =
        Number(
          portal.dataset.kin
        );


      portal.classList.remove(
        "personal-awakened"
      );


      portal.classList.remove(
        "personal-today"
      );


      portal.removeAttribute(
        "data-cycle"
      );


      /*
        All positions up to today's
        position are activated.
      */

      if (
        kin <= state.day
      ) {

        portal.classList.add(
          "personal-awakened"
        );

        portal.dataset.cycle =
          state.cycle;

      }


      /*
        Today's energy receives an
        additional living glow.
      */

      if (
        kin === state.day
      ) {

        portal.classList.add(
          "personal-today"
        );

      }

    }
  );


  /* =======================================================
     MESSAGE
  ====================================================== */

  if (message) {

    if (
      state.day === 1
    ) {

      message.textContent =
        `Danes se prebuja prva energija · CYCLE ${state.cycle}.`;

    } else {

      message.textContent =
        `Danes se prebuja energija ${state.day} · CYCLE ${state.cycle}.`;

    }

  }

}


/* =========================================================
   AFTER CREATOR REGISTRATION
========================================================= */

const originalShowResultMessage =
  window.showResultMessage;


window.showResultMessage =
  function(
    kin,
    name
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

    localStorage.setItem(
      "blinkitaCreatorName",
      name || "Creator"
    );

    localStorage.setItem(
      "blinkitaCreatorKin",
      kin
    );

    localStorage.setItem(
      "blinkitaCreatorCreatedAt",
      Date.now()
    );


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

            openCreatorSpace(
              kin,
              {

                name,

                kin,

                createdAt:
                  Number(
                    localStorage.getItem(
                      "blinkitaCreatorCreatedAt"
                    )
                  )

              }
            );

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
      creatorSpaceOverlay &&
      creatorSpaceOverlay.classList.contains(
        "active"
      )
    ) {

      updateLivingButterfly();

    }

  },
  60 * 1000
);