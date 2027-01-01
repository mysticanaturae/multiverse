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


db.ref("users").on(
  "child_added",
  snap => {

    const data =
      snap.val();

    if (!data) return;


    const user = {

      id: snap.key,

      name:
        data.name || "Creator",

      kin:
        Number(data.kin) || 1,

      kinSystem: data.kinSystem || null,
      correlation: data.correlation || null,
      calculationVersion: data.calculationVersion || null

    };


    users.push(user);

    users.sort(
      (a,b) => a.kin - b.kin
    );


    totalCreators =
      users.length;


    renderUserList();

    highlightKin(user.kin);

    updateStats();

  }
);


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


  modalNames.innerHTML =
    "<li>nalaganje…</li>";


  db.ref("users")
    .orderByChild("kin")
    .equalTo(kin)
    .once(
      "value",
      snap => {

        modalNames.innerHTML = "";


        if (!snap.exists()) {

          modalNames.innerHTML =
            "<li>Ta portal še čaka na Creatorja.</li>";

          return;

        }


        Object.values(
          snap.val()
        ).forEach(user => {

          const li =
            document.createElement("li");

          const systemLabel = isTraditionalRecord(user)
            ? "Tradicionalni GMT 584283"
            : "zgodovinska dodelitev";

          li.textContent =
            `${user.name} · ${systemLabel}`;

          modalNames.appendChild(li);

        });

      }
    );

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


    const kin =
      calculateKin(
        birthdate
      );


    const creatorRecord = {
      name,
      email,
      birthdate,
      kin,
      kinSystem: "Traditional Maya Tzolk'in",
      correlation: TZOLKIN_CORRELATION,
      calculationVersion: TZOLKIN_CALCULATION_VERSION,
      createdAt: Date.now()
    };


    const creatorRef = db.ref("users").push();
    try {
      await creatorRef.set(creatorRecord);
    } catch (error) {
      console.error("Creator registration failed:", error);
      alert("Creator Space trenutno ni bilo mogoče shraniti. Tvoji podatki niso bili potrjeni. Poskusi znova.");
      return;
    }

    showResultMessage(kin, name, {
      id: creatorRef.key,
      email,
      createdAt: creatorRecord.createdAt
    });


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

  setTimeout(
    () => {

      resultMessageEl.style.transition =
        "opacity .8s ease";

      resultMessageEl.style.opacity =
        "0";


      setTimeout(
        () => {

          resultMessageEl.style.display =
            "none";

          resultMessageEl.style.opacity =
            "1";

        },
        900
      );

    },
    10000
  );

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
   FIREBASE VALUE LISTENER

   This gives us an authoritative total creator count.
========================================================= */

db.ref("users").on(
  "value",
  snapshot => {

    const count =
      snapshot.numChildren();

    totalCreators =
      count;

    creatorCountEl.textContent =
      count;

  }
);


/* =========================================================
   INITIAL STATS
========================================================= */

updateStats();
