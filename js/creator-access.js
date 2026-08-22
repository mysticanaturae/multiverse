/* =========================================================
   BLINKITA CREATOR ACCESS ENGINE™
   PUBLIC MULTIVERSE → CREATOR SPACE
========================================================= */


/* =========================================================
   ELEMENTS
========================================================= */

const creatorAccessCreate =
  document.getElementById("creatorAccessCreate");

const creatorAccessReturnButton =
  document.getElementById("creatorAccessReturnButton");

const creatorAccessReturn =
  document.getElementById("creatorAccessReturn");

const creatorAccessEnter =
  document.getElementById("creatorAccessEnter");

const creatorAccessEmail =
  document.getElementById("creatorAccessEmail");

const creatorAccessMessage =
  document.getElementById("creatorAccessMessage");


/* =========================================================
   CREATE CREATOR SPACE
   Scroll to registration form
========================================================= */

if (creatorAccessCreate) {

  creatorAccessCreate.addEventListener(
    "click",
    function() {

      const form =
        document.getElementById("kinForm");

      if (!form) return;

      form.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      const nameInput =
        document.getElementById("name");

      if (nameInput) {

        setTimeout(function() {

          nameInput.focus();

        }, 500);

      }

    }
  );

}


/* =========================================================
   RETURN TO CREATOR SPACE
========================================================= */

if (creatorAccessReturnButton) {

  creatorAccessReturnButton.addEventListener(
    "click",
    function() {

      if (!creatorAccessReturn) return;

      const visible =
        creatorAccessReturn.style.display === "block";

      creatorAccessReturn.style.display =
        visible ? "none" : "block";

      if (!visible && creatorAccessEmail) {

        creatorAccessEmail.focus();

      }

    }
  );

}


/* =========================================================
   ENTER EXISTING CREATOR SPACE
========================================================= */

if (creatorAccessEnter) {

  creatorAccessEnter.addEventListener(
    "click",
    function() {

      const email =
        creatorAccessEmail
          ? creatorAccessEmail.value
              .trim()
              .toLowerCase()
          : "";


      if (creatorAccessMessage) {

        creatorAccessMessage.textContent = "";

      }


      if (!email) {

        if (creatorAccessMessage) {

          creatorAccessMessage.textContent =
            "Vnesi email, ki si ga uporabil_a pri ustvarjanju Creator Space-a.";

          creatorAccessMessage.className =
            "creator-access-error";

        }

        return;

      }


      if (creatorAccessMessage) {

        creatorAccessMessage.textContent =
          "🌀 Iskanje tvojega Creator Space-a…";

        creatorAccessMessage.className = "";

      }


      db.ref("users")
        .orderByChild("email")
        .equalTo(email)
        .once("value")
        .then(function(snapshot) {


          /* ===============================================
             CREATOR NOT FOUND
          =============================================== */

          if (!snapshot.exists()) {

            if (creatorAccessMessage) {

              creatorAccessMessage.innerHTML =
                "Tega emaila še ne najdem.<br>" +
                "Najprej ustvari svoj Creator Space.";

              creatorAccessMessage.className =
                "creator-access-error";

            }

            return;

          }


          /* ===============================================
             FIND CREATOR
          =============================================== */

          const records =
            Object.values(snapshot.val());

          const creator =
            records[0];


          if (!creator || !creator.kin) {

            if (creatorAccessMessage) {

              creatorAccessMessage.textContent =
                "Creator Space za ta zapis ni na voljo.";

              creatorAccessMessage.className =
                "creator-access-error";

            }

            return;

          }


          /* ===============================================
             SUCCESS
          =============================================== */

          if (creatorAccessMessage) {

            creatorAccessMessage.innerHTML =
              `🦋 Welcome back, ${creator.name || "Creator"}!`;

            creatorAccessMessage.className =
              "creator-access-success";

          }


          /*
            Store the Creator information locally.

            Creator Space will use this information
            to load the correct personal world.
          */

          localStorage.setItem(
            "blinkitaCreatorId",
            creator.id || ""
          );

          localStorage.setItem(
            "blinkitaCreatorKin",
            String(creator.kin)
          );

          localStorage.setItem(
            "blinkitaCreatorName",
            creator.name || "Creator"
          );

          localStorage.setItem(
            "blinkitaCreatorEmail",
            creator.email || email
          );


          /* ===============================================
             OPEN CREATOR SPACE
          =============================================== */

          setTimeout(function() {

            window.location.href =
              "creator-space/creator-space.html";

          }, 500);

        })


        /* ===============================================
           ERROR
        =============================================== */

        .catch(function(error) {

          console.error(error);

          if (creatorAccessMessage) {

            creatorAccessMessage.textContent =
              "Pri dostopu do Creator Space-a je prišlo do napake.";

            creatorAccessMessage.className =
              "creator-access-error";

          }

        });

    }
  );

}


/* =========================================================
   PREVENT DUPLICATE EMAIL
========================================================= */

const originalKinForm =
  document.getElementById("kinForm");


if (originalKinForm) {

  originalKinForm.addEventListener(
    "submit",
    function(e) {

      const emailInput =
        document.getElementById("email");

      if (!emailInput) return;


      const email =
        emailInput.value
          .trim()
          .toLowerCase();


      if (!email) return;


      /*
        If this submit has already been approved,
        allow the original application handler
        to continue.
      */

      if (
        originalKinForm.dataset.allowSubmit ===
        "true"
      ) {

        originalKinForm.dataset.allowSubmit =
          "";

        return;

      }


      /*
        Stop the original submit temporarily
        while we check Firebase.
      */

      e.preventDefault();


      db.ref("users")
        .orderByChild("email")
        .equalTo(email)
        .once("value")
        .then(function(snapshot) {


          /* ===============================================
             EMAIL ALREADY EXISTS
          =============================================== */

          if (snapshot.exists()) {

            const records =
              Object.values(snapshot.val());

            const existing =
              records[0];


            const message =
              document.getElementById(
                "resultMessage"
              );


            if (!message) return;


            message.style.display =
              "block";


            message.innerHTML =
              `<strong>
                🦋 Ta email že ima Creator Space.
              </strong>
              <br><br>
              Creator ${existing.kin}
              <br><br>

              <button
                id="existingCreatorButton"
                class="creator-access-button creator-access-primary"
                type="button">

                ENTER MY CREATOR SPACE ✨

              </button>`;


            const existingButton =
              document.getElementById(
                "existingCreatorButton"
              );


            if (existingButton) {

              existingButton.addEventListener(
                "click",
                function() {

                  localStorage.setItem(
                    "blinkitaCreatorId",
                    existing.id || ""
                  );

                  localStorage.setItem(
                    "blinkitaCreatorKin",
                    String(existing.kin)
                  );

                  localStorage.setItem(
                    "blinkitaCreatorName",
                    existing.name || "Creator"
                  );

                  localStorage.setItem(
                    "blinkitaCreatorEmail",
                    existing.email || email
                  );


                  window.location.href =
                    "creator-space/creator-space.html";

                }
              );

            }


            return;

          }


          /* ===============================================
             NEW CREATOR
          =============================================== */

          originalKinForm.dataset.allowSubmit =
            "true";


          originalKinForm.requestSubmit();

        })

        .catch(function(error) {

          console.error(error);

        });

    },
    true
  );

}