/* =========================================================
   BLINKITA MULTIVERSE — CREATOR ACCESS
   Reuse existing Firebase Creator records; never duplicate
========================================================= */

(function () {
  "use strict";

  const createButton = document.getElementById("creatorAccessCreate");
  const returnButton = document.getElementById("creatorAccessReturnButton");
  const returnPanel = document.getElementById("creatorAccessReturn");
  const enterButton = document.getElementById("creatorAccessEnter");
  const emailInput = document.getElementById("creatorAccessEmail");
  const message = document.getElementById("creatorAccessMessage");
  const form = document.getElementById("kinForm");

  function normalizedEmail(value) {
    return String(value || "").trim().toLowerCase();
  }

  function setMessage(text, type) {
    if (!message) return;
    message.textContent = text;
    message.className = type || "";
  }

  function rememberCreator(creator) {
    localStorage.setItem("blinkitaCreatorId", creator.id);
    localStorage.setItem("blinkitaCreatorKin", String(creator.kin));
    localStorage.setItem("blinkitaCreatorName", creator.name || "Creator");
    localStorage.setItem("blinkitaCreatorCreatedAt", String(Number(creator.createdAt) || Date.now()));
  }

  function openCreatorSpace(creator) {
    rememberCreator(creator);
    window.location.href = "/creator-space";
  }

  if (createButton && form) {
    createButton.addEventListener("click", function () {
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      const nameInput = document.getElementById("name");
      if (nameInput) setTimeout(() => nameInput.focus(), 500);
    });
  }

  if (returnButton && returnPanel) {
    returnButton.addEventListener("click", function () {
      const opening = returnPanel.style.display !== "block";
      returnPanel.style.display = opening ? "block" : "none";
      if (opening && enterButton) enterButton.focus();
    });
  }

  if (enterButton) {
    enterButton.addEventListener("click", async function () {
      setMessage("", "");
      enterButton.disabled = true;

      try {
        if (!window.YOUNIQUE || !window.YOUNIQUE.client) {
          throw new Error("BLINKITA prijavni modul se ni naložil. Osveži stran.");
        }

        const { data, error } = await window.YOUNIQUE.client().auth.getSession();
        if (error) throw error;
        const session = data && data.session;
        if (!session || !session.access_token) {
          setMessage("Najprej poveži svoj BLINKITA račun v razdelku MY STAR ORIGIN zgoraj. Tako lahko varno preverim, kateri Creator Space pripada tvojemu računu.", "creator-access-error");
          return;
        }

        setMessage("Preverjam tvojo BLINKITA identiteto in stari Creator zapis ...", "");
        const response = await fetch("/api/creator/claim-preview", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + session.access_token,
            Accept: "application/json"
          },
          cache: "no-store"
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload.ok) {
          throw new Error(payload.error || "Creator Space trenutno ni mogoče preveriti.");
        }

        if (payload.match === "none") {
          setMessage("Za potrjeni e-poštni naslov BLINKITA računa še ne najdem starega Creator Space-a. Ustvarjanje novega prostora bomo povezali v naslednjem koraku.", "creator-access-error");
          return;
        }

        if (payload.match === "multiple") {
          setMessage("Našel sem več starih Creator zapisov za ta račun. Zaradi varnosti jih ne bom izbral samodejno. Potrebna je ročna razjasnitev.", "creator-access-error");
          return;
        }

        const creator = payload.candidate;
        if (!creator || !creator.id || !creator.kin) {
          throw new Error("Creator zapis nima vseh potrebnih podatkov. Potrebna je pomoč podpore.");
        }

        const verifiedEmail = String(session.user && session.user.email || "").trim().toLowerCase();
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
            claimPayload.creator.id !== creator.id) {
          throw new Error(claimPayload.error || "Creator Space-a ni bilo mogoče povezati z BLINKITA računom.");
        }
        rememberCreator(claimPayload.creator);
        setMessage("Identiteta je preverjena. Odpiram tvoj obstoječi Creator Space ...", "creator-access-success");
        window.setTimeout(function () {
          window.location.href = "/creator-space";
        }, 350);
      } catch (error) {
        console.error("Authenticated Creator lookup failed:", error);
        setMessage(error.message || "Pri preverjanju Creator Space-a je prišlo do napake. Poskusi znova.", "creator-access-error");
      } finally {
        enterButton.disabled = false;
      }
    });
  }

  /*
   * Registration requires a confirmed BLINKITA session.
   * Duplicate detection is performed by the authenticated server endpoint.
   */
  if (form) {
    form.addEventListener("submit", async function (event) {
      if (form.dataset.allowSubmit === "true") {
        form.dataset.allowSubmit = "";
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      const emailField = document.getElementById("email");
      const email = normalizedEmail(emailField && emailField.value);
      const submitButton = form.querySelector('button[type="submit"]');
      const result = document.getElementById("resultMessage");
      if (submitButton) submitButton.disabled = true;

      try {
        if (!window.YOUNIQUE || !window.YOUNIQUE.client) {
          throw new Error("BLINKITA prijavni modul se ni naložil. Osveži stran.");
        }
        const { data, error } = await window.YOUNIQUE.client().auth.getSession();
        if (error) throw error;
        const session = data && data.session;
        if (!session || !session.access_token) {
          throw new Error("Pred ustvarjanjem Creator Space-a najprej poveži svoj BLINKITA račun v razdelku MY STAR ORIGIN.");
        }

        const verifiedEmail = normalizedEmail(session.user && session.user.email);
        if (!verifiedEmail || verifiedEmail !== email) {
          throw new Error("E-pošta v Creator obrazcu se mora ujemati s potrjenim e-poštnim naslovom tvojega BLINKITA računa.");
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
        if (!response.ok || !payload.ok) {
          throw new Error(payload.error || "Obstoječega Creator zapisa trenutno ni mogoče preveriti.");
        }

        if (payload.match === "multiple") {
          throw new Error("Za ta račun obstaja več starih Creator zapisov. Pred ustvarjanjem novega je potrebna ročna razjasnitev.");
        }

        if (payload.match === "single") {
          const existing = payload.candidate;
          if (!existing || !existing.kin) {
            throw new Error("Obstoječi Creator zapis potrebuje ročno preverjanje podpore.");
          }
          if (result) {
            result.style.display = "block";
            result.replaceChildren();
            const heading = document.createElement("strong");
            heading.textContent = "Ta BLINKITA račun že ima Creator Space.";
            const detail = document.createElement("p");
            detail.textContent = "Tvoj obstoječi Creator Portal: " + existing.kin;
            const button = document.createElement("button");
            button.className = "creator-access-button creator-access-primary";
            button.type = "button";
            button.textContent = "ENTER MY CREATOR SPACE";
            result.append(heading, detail, button);
            button.addEventListener("click", async function () {
              button.disabled = true;
              try {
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
                    claimPayload.creator.id !== existing.id) {
                  throw new Error(claimPayload.error || "Creator Space-a ni bilo mogoče povezati z BLINKITA računom.");
                }
                rememberCreator(claimPayload.creator);
                window.location.href = "/creator-space";
              } catch (claimError) {
                button.disabled = false;
                if (result) result.textContent = claimError.message || "Povezava Creator Space-a ni uspela.";
              }
            });
          }
          return;
        }

        form.dataset.allowSubmit = "true";
        form.requestSubmit();
      } catch (error) {
        console.error("Authenticated Creator registration check failed:", error);
        if (result) {
          result.style.display = "block";
          result.textContent = error.message || "Pred ustvarjanjem Creator Space-a trenutno ne morem preveriti računa.";
        }
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    }, true);
  }
})();
