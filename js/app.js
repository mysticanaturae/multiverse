/* =========================================================
   BLINKITA MULTIVERSE™ — MAIN APPLICATION
========================================================= */

/* =========================================================
   FIREBASE
========================================================= */

const firebaseConfig = {

  apiKey:
    "AIzaSyAzFej1wNz-erdMtOPNA9DyCrSUYKXLLX8",

  authDomain:
    "galakticni-metulj.firebaseapp.com",

  databaseURL:
    "https://galakticni-metulj-default-rtdb.firebaseio.com",

  projectId:
    "galakticni-metulj",

  storageBucket:
    "galakticni-metulj.firebasestorage.app",

  messagingSenderId:
    "283714253337",

  appId:
    "1:283714253337:web:f0cf973fb36ef1ce9c3088"
};


firebase.initializeApp(firebaseConfig);

const db = firebase.database();

/* =========================================================
   COLOR SYSTEM
========================================================= */

const colorClasses = [
  "red",
  "white",
  "blue",
  "yellow"
];


function getColorClass(kin) {

  const row =
    (kin - 1) % 20;

  return colorClasses[row % 4];

}


/* =========================================================
   BUTTERFLY DOM
========================================================= */

const leftWing =
  document.getElementById("leftWing");

const rightWing =
  document.getElementById("rightWing");

const portalElements = {};


/*
  130 portals per wing.

  LEFT WING
  Portal 1 → 130

  RIGHT WING
  Portal 131 → 260

  Both wings use natural top-to-bottom
  20-row column flow.

  RIGHT WING SPECIAL OFFSET:
  The first 10 positions are intentionally empty.
  Therefore:

  Position 1–10  → EMPTY
  Position 11    → Portal 131
  Position 12    → Portal 132
  ...
  Position 20    → Portal 140

  Then the next column starts normally:

  Position 1    → Portal 141
  Position 2    → Portal 142
  ...
  Position 20   → Portal 160

  And continues:

  161 → 180
  181 → 200
  201 → 220
  221 → 240
  241 → 260
*/


/* =========================================================
   LEFT WING
   Portals 1 → 130
========================================================= */

for (let i = 1; i <= 130; i++) {

  const portal =
    document.createElement("div");

  portal.classList.add(
    "portal",
    getColorClass(i)
  );

  portal.dataset.kin = i;

  portal.textContent = i;

  portal.title =
    `Creator Portal ${i}`;

  portal.addEventListener(
    "click",
    () => openKinModal(i)
  );

  leftWing.appendChild(portal);

  portalElements[i] = portal;

}


/* =========================================================
   RIGHT WING
   First 10 positions intentionally EMPTY
========================================================= */

for (let i = 0; i < 10; i++) {

  const empty =
    document.createElement("div");

  empty.classList.add(
    "portal",
    "portal-empty"
  );

  rightWing.appendChild(empty);

}


/* =========================================================
   RIGHT WING
   Portals 131 → 260
========================================================= */

for (let i = 131; i <= 260; i++) {

  const portal =
    document.createElement("div");

  portal.classList.add(
    "portal",
    getColorClass(i)
  );

  portal.dataset.kin = i;

  portal.textContent = i;

  portal.title =
    `Creator Portal ${i}`;

  portal.addEventListener(
    "click",
    () => openKinModal(i)
  );

  rightWing.appendChild(portal);

  portalElements[i] = portal;

}

/* =========================================================
   AWAKENED PORTALS
========================================================= */

const kinCount = {};

let totalCreators = 0;


function highlightKin(kin) {

  const portal =
    portalElements[kin];

  if (!portal) return;


  kinCount[kin] =
    (kinCount[kin] || 0) + 1;


  portal.classList.add("awakened");


  let counter =
    portal.querySelector(".portal-count");


  if (!counter) {

    counter =
      document.createElement("div");

    counter.className =
      "portal-count";

    portal.appendChild(counter);

  }


  counter.textContent =
    kinCount[kin];


}


/* =========================================================
   GLOBAL STATISTICS
========================================================= */

const awakenedCountEl =
  document.getElementById("awakenedCount");

const creatorCountEl =
  document.getElementById("creatorCount");

const completionPercentEl =
  document.getElementById("completionPercent");


function updateStats() {

  const awakened =
    Object.keys(kinCount).length;

  awakenedCountEl.textContent =
    awakened;

  creatorCountEl.textContent =
    totalCreators;

  completionPercentEl.textContent =
    ((awakened / 260) * 100)
      .toFixed(1);

}


/* =========================================================
   USER LIST
========================================================= */

const userList =
  document.getElementById("userList");

const users = [];


async function loadPublicCreators() {
  try {
    const response = await fetch("/api/creator/public", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.ok || !Array.isArray(payload.creators)) {
      throw new Error(payload.error || "Creator directory unavailable");
    }

    users.splice(0, users.length, ...payload.creators);
    users.sort((a, b) => Number(a.kin) - Number(b.kin));
    totalCreators = Number(payload.count) || users.length;
    renderUserList();
    users.forEach(user => highlightKin(user.kin));
    updateStats();
    if (creatorCountEl) creatorCountEl.textContent = totalCreators;
    return users;
  } catch (error) {
    console.error("Public Creator directory:", error);
    if (userList) {
      userList.innerHTML = "<li>Seznam Creatorjev trenutno ni na voljo.</li>";
    }
    return [];
  }
}

const creatorDirectoryPromise = loadPublicCreators();


function isTraditionalRecord(user) {
  return user &&
    user.calculationVersion === TZOLKIN_CALCULATION_VERSION &&
    user.correlation === TZOLKIN_CORRELATION;
}


function renderUserList() {

  userList.innerHTML = "";


  /*
    Show newest 100 in the public list.
    The database still contains all records.
  */

  users
    .slice()
    .reverse()
    .slice(0,100)
    .forEach(user => {

      const li =
        document.createElement("li");

      const systemLabel = isTraditionalRecord(user)
        ? "Tradicionalni Tzolk'in · GMT 584283"
        : "Zgodovinski zapis · prvotna dodelitev";

      li.textContent =
        `${user.name} · Creator Portal ${user.kin} · ${systemLabel}`;


      li.dataset.kin =
        user.kin;


      li.addEventListener(
        "click",
        () => {

          const portal =
            portalElements[user.kin];

          if (!portal) return;


          portal.scrollIntoView({

            behavior: "smooth",

            block: "center",

            inline: "center"

          });


          portal.animate(

            [
              {
                transform: "scale(1)"
              },

              {
                transform: "scale(1.5)"
              },

              {
                transform: "scale(1)"
              }

            ],

            {
              duration: 1000
            }

          );

        }
      );


      userList.appendChild(li);

    });

}


/* =========================================================
   MODAL
========================================================= */

const modalOverlay =
  document.getElementById("modalOverlay");

const modalTitle =
  document.getElementById("modalTitle");

const modalData =
  document.getElementById("modalData");

const modalNames =
  document.getElementById("modalNames");


function openKinModal(kin) {

  const data =
    getKinData(kin);


  modalOverlay.style.display =
    "flex";


  modalTitle.textContent =
    `Creator Portal ${kin}`;


  modalData.innerHTML = `

    <strong>
      ${data.tone} ${data.sign}
    </strong>

    <br>

    ${data.fullSign}

    <br><br>

    <strong>Creators in this Portal:</strong>
    ${kinCount[kin] || 0}

  `;


  document.getElementById(
    "modalDescription"
  ).innerHTML = `

    <p>
      ${data.toneDescription}
    </p>

    <p>
      ${data.signDescription}
    </p>

    <p><small>Razlaga portala sledi trenutno uporabljenemu tradicionalnemu izračunu GMT 584283. Starejši Creator zapisi ohranijo svojo prvotno shranjeno številko portala in so označeni kot zgodovinski.</small></p>

  `;


  modalNames.innerHTML = "<li>nalaganje…</li>";

  creatorDirectoryPromise.then(directory => {
    modalNames.innerHTML = "";
    const matches = directory.filter(user => Number(user.kin) === Number(kin));

    if (!matches.length) {
      modalNames.innerHTML = "<li>Ta portal še čaka na Creatorja.</li>";
      return;
    }

    matches.forEach(user => {
      const li = document.createElement("li");
      const systemLabel = isTraditionalRecord(user)
        ? "Tradicionalni GMT 584283"
        : "zgodovinska dodelitev";
      li.textContent = `${user.name} · ${systemLabel}`;
      modalNames.appendChild(li);
    });
  });

}


document.getElementById(
  "modalClose"
).onclick = () => {

  modalOverlay.style.display =
    "none";

};


modalOverlay.onclick =
  event => {

    if (
      event.target === modalOverlay
    ) {

      modalOverlay.style.display =
        "none";

    }

  };


/* =========================================================
   CREATOR FORM
========================================================= */

document.getElementById(
  "kinForm"
).addEventListener(
  "submit",
  async event => {

    event.preventDefault();


    const name =
      document.getElementById(
        "name"
      ).value.trim();


    const email =
      document.getElementById(
        "email"
      ).value.trim().toLowerCase();


    const birthdate =
      document.getElementById(
        "birthdate"
      ).value;


    const consent =
      document.getElementById(
        "consent"
      ).checked;


    if (!consent) {

      alert(
        "Prosimo, sprejmi politiko zasebnosti."
      );

      return;

    }


    if (!name || !email || !birthdate) {

      return;

    }


    try {
      if (!window.YOUNIQUE || !window.YOUNIQUE.client) {
        throw new Error("BLINKITA prijavni modul se ni naložil.");
      }
      const { data: authData, error: authError } = await window.YOUNIQUE.client().auth.getSession();
      if (authError) throw authError;
      const session = authData && authData.session;
      if (!session || !session.access_token) {
        throw new Error("Pred ustvarjanjem Creator Space-a se najprej prijavi v svoj BLINKITA račun.");
      }

      const response = await fetch("/api/creator/register", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + session.access_token,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({ name, birthdate, consent: true }),
        cache: "no-store"
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok || !payload.creator) {
        throw new Error(payload.error || "Creator Space trenutno ni bilo mogoče ustvariti.");
      }

      const creator = payload.creator;
      await loadPublicCreators();
      showResultMessage(creator.kin, creator.name, {
        id: creator.id,
        email: String(session.user && session.user.email || "").trim().toLowerCase(),
        createdAt: creator.createdAt
      });
    } catch (error) {
      console.error("Creator registration failed:", error);
      alert(error.message || "Creator Space trenutno ni bilo mogoče varno shraniti. Poskusi znova.");
      return;
    }


    document.getElementById(
      "kinForm"
    ).reset();

  }
);


/* =========================================================
   RESULT MESSAGE
========================================================= */

const resultMessageEl =
  document.getElementById(
    "resultMessage"
  );


function showResultMessage(
  kin,
  name,
  creatorData = {}
) {

  const data =
    getKinData(kin);


  resultMessageEl.style.display =
    "block";


  resultMessageEl.style.opacity =
    "1";


  resultMessageEl.innerHTML = `

    🦋 <strong>
      Welcome, ${escapeHTML(name)}.
    </strong>

    <br><br>

    Tvoj Creator Portal je

    <strong>
      ${kin}
    </strong>

    ·

    <strong>
      ${data.tone} ${data.sign}
    </strong>

    <br>

    ${data.toneDescription}

    <br>

    ${data.signDescription}

    <br><br>

    <small>Izračun: tradicionalni majevski Tzolk'in · GMT 584283.</small>

  `;


  const createdAt = Number(creatorData.createdAt) || Date.now();
  if (creatorData.id) localStorage.setItem("blinkitaCreatorId", creatorData.id);
  localStorage.setItem("blinkitaCreatorName", name || "Creator");
  localStorage.setItem("blinkitaCreatorEmail", String(creatorData.email || "").trim().toLowerCase());
  localStorage.setItem("blinkitaCreatorKin", String(kin));
  localStorage.setItem("blinkitaCreatorCreatedAt", String(createdAt));

  const enterButton = document.createElement("button");
  enterButton.id = "enterCreatorSpaceButton";
  enterButton.type = "button";
  enterButton.className = "creator-access-button creator-access-primary";
  enterButton.textContent = "🦋 ENTER MY CREATOR SPACE ✨";
  enterButton.addEventListener("click", () => {
    window.location.href = "/creator-space";
  });
  resultMessageEl.appendChild(document.createElement("br"));
  resultMessageEl.appendChild(enterButton);

  // Keep the registration result and Creator Space entry button visible until the user acts.

}


/* =========================================================
   BASIC HTML ESCAPING
========================================================= */

function escapeHTML(value) {

  return String(value)
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    )
    .replace(
      /"/g,
      "&quot;"
    )
    .replace(
      /'/g,
      "&#039;"
    );

}




/* =========================================================
   ESCAPE MODAL
========================================================= */

document.addEventListener(
  "keydown",
  event => {

    if (
      event.key === "Escape"
    ) {

      modalOverlay.style.display =
        "none";

    }

  }
);


/* =========================================================
   INITIAL STATS
========================================================= */

updateStats();
