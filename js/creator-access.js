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

  /*
   * Read records with their Firebase keys. The key is the stable
   * Creator ID; it must not be inferred from a record field.
   * The case-insensitive fallback also finds older records whose
   * email was stored with uppercase characters.
   */
  async function findCreatorsByEmail(email) {
    const normalized = normalizedEmail(email);
    if (!normalized) return [];

    const snapshot = await db.ref("users").once("value");
    if (!snapshot.exists()) return [];

    return Object.entries(snapshot.val())
      .map(([id, record]) => ({ ...(record || {}), id }))
      .filter(record => normalizedEmail(record.email) === normalized)
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  }

  function rememberCreator(creator) {
    localStorage.setItem("blinkitaCreatorId", creator.id);
    localStorage.setItem("blinkitaCreatorKin", String(creator.kin));
    localStorage.setItem("blinkitaCreatorName", creator.name || "Creator");
    localStorage.setItem("blinkitaCreatorEmail", normalizedEmail(creator.email));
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
      if (opening && emailInput) emailInput.focus();
    });
  }

  if (enterButton) {
    enterButton.addEventListener("click", async function () {
      const email = normalizedEmail(emailInput && emailInput.value);
      setMessage("", "");

      if (!email) {
        setMessage("Vnesi e-pošto, ki si jo uporabil_a pri ustvarjanju Creator Space-a.", "creator-access-error");
        return;
      }

      enterButton.disabled = true;
      setMessage("Iščem tvoj obstoječi Creator Space ...", "");

      try {
        const matches = await findCreatorsByEmail(email);
        const creator = matches[0];

        if (!creator) {
          setMessage("Za ta e-poštni naslov še ne najdem Creator Space-a. Najprej ustvari svoj prostor.", "creator-access-error");
          return;
        }

        if (!creator.kin) {
          setMessage("Creator zapis obstaja, vendar nima shranjene številke portala. Potrebna je pomoč podpore.", "creator-access-error");
          return;
        }

        if (matches.length > 1) {
          console.warn("Multiple Creator records share this email; using the most recently created record.", matches.map(item => item.id));
        }

        setMessage("Creator Space je najden. Odpiram tvoj obstoječi prostor ...", "creator-access-success");
        setTimeout(() => openCreatorSpace(creator), 350);
      } catch (error) {
        console.error("Creator lookup failed:", error);
        setMessage("Pri iskanju Creator Space-a je prišlo do napake. Poskusi znova.", "creator-access-error");
      } finally {
        enterButton.disabled = false;
      }
    });
  }

  /*
   * Capture the registration submit before the main app handler.
   * If this email already exists, offer the existing space instead
   * of creating a second Firebase record.
   */
  if (form) {
    form.addEventListener("submit", async function (event) {
      const emailField = document.getElementById("email");
      const email = normalizedEmail(emailField && emailField.value);

      if (!email || form.dataset.allowSubmit === "true") {
        if (form.dataset.allowSubmit === "true") form.dataset.allowSubmit = "";
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;

      try {
        const matches = await findCreatorsByEmail(email);
        if (matches.length) {
          const existing = matches[0];
          const result = document.getElementById("resultMessage");
          if (!result) return;

          result.style.display = "block";
          result.innerHTML = "";

          const heading = document.createElement("strong");
          heading.textContent = "Ta e-poštni naslov že ima Creator Space.";
          const detail = document.createElement("p");
          detail.textContent = "Tvoj obstoječi Creator Portal: " + existing.kin;
          const button = document.createElement("button");
          button.id = "existingCreatorButton";
          button.className = "creator-access-button creator-access-primary";
          button.type = "button";
          button.textContent = "ENTER MY CREATOR SPACE";

          result.append(heading, detail, button);
          button.addEventListener("click", () => openCreatorSpace(existing));
          return;
        }

        form.dataset.allowSubmit = "true";
        form.requestSubmit();
      } catch (error) {
        console.error("Duplicate Creator check failed:", error);
        const result = document.getElementById("resultMessage");
        if (result) {
          result.style.display = "block";
          result.textContent = "Pred ustvarjanjem Creator Space-a trenutno ne morem preveriti obstoječega zapisa. Poskusi znova.";
        }
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    }, true);
  }
})();
