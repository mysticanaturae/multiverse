/* BLINKITA MULTIVERSE — read-only MY STAR ORIGIN profile link. */
(function () {
  "use strict";
  const API_URL = "https://koledar2027.blinkita.si/api/profile";
  const panel = document.getElementById("multiverseProfilePanel");
  const status = document.getElementById("multiverseProfileStatus");
  const form = document.getElementById("multiverseAccountForm");
  const emailInput = document.getElementById("multiverseAccountEmail");
  const passwordInput = document.getElementById("multiverseAccountPassword");
  const connectButton = document.getElementById("multiverseConnectButton");
  const signOutButton = document.getElementById("multiverseSignOutButton");
  const nameInput = document.getElementById("name");
  const birthInput = document.getElementById("birthdate");
  const originLink = document.getElementById("multiverseMyStarOriginLink");
  let manualProfileDraft = null;
  if (!panel || !status || !form || !nameInput || !birthInput) return;

  function setStatus(message, type) {
    status.textContent = message;
    status.dataset.type = type || "info";
  }
  function setBusy(busy) {
    connectButton.disabled = busy;
    connectButton.textContent = busy ? "POVEZOVANJE ..." : "POVEŽI BLINKITA RAČUN";
  }
  function showConnected(profile) {
    if (manualProfileDraft === null) {
      manualProfileDraft = { name: nameInput.value, birthdate: birthInput.value };
    }
    const birthDate = String(profile.birth_date || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      throw new Error("Rojstni datum v MY STAR ORIGIN ni veljavno shranjen.");
    }
    const profileName = String(profile.profile_name || "").trim();
    if (profileName) {
      nameInput.value = profileName;
      nameInput.readOnly = true;
      nameInput.setAttribute("aria-readonly", "true");
    }
    birthInput.value = birthDate;
    birthInput.readOnly = true;
    birthInput.setAttribute("aria-readonly", "true");
    form.hidden = true;
    signOutButton.hidden = false;
    originLink.hidden = false;
    const readableDate = new Intl.DateTimeFormat("sl-SI", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
    }).format(new Date(birthDate + "T12:00:00Z"));
    setStatus(
      "Povezano z MY STAR ORIGIN. Uporabljaš rojstni profil: " +
      (profileName ? profileName + " · " : "") + readableDate +
      ". Rojstni datum se tukaj ne spreminja; urediš ga v MY STAR ORIGIN.",
      "success"
    );
  }
  async function loadProfile(accessToken) {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: { Authorization: "Bearer " + accessToken, Accept: "application/json" },
      cache: "no-store"
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "Skupnega rojstnega profila ni bilo mogoče naložiti.");
    if (!payload.profile) {
      form.hidden = false;
      signOutButton.hidden = false;
      originLink.hidden = false;
      setStatus(
        "BLINKITA račun je povezan, vendar rojstni profil še ni shranjen. Najprej ga ustvari v MY STAR ORIGIN. Do takrat lahko nadaljuješ z ročnim vnosom.",
        "warning"
      );
      return;
    }
    showConnected(payload.profile);
  }
  async function restoreSession() {
    try {
      if (!window.YOUNIQUE || !window.YOUNIQUE.client) throw new Error("Prijavni modul BLINKITA se ni naložil.");
      const { data, error } = await window.YOUNIQUE.client().auth.getSession();
      if (error) throw error;
      if (data && data.session && data.session.access_token) {
        setStatus("Preverjam tvoj skupni rojstni profil ...");
        await loadProfile(data.session.access_token);
      } else {
        setStatus(
          "Poveži svoj BLINKITA račun, da se rojstni podatki iz MY STAR ORIGIN samodejno uporabijo tudi tukaj. Če računa ne povežeš, lahko nadaljuješ z obstoječim ročnim vnosom.",
          "info"
        );
      }
    } catch (error) {
      console.error("BLINKITA shared profile:", error);
      setStatus((error.message || "Povezava trenutno ni na voljo.") + " Še vedno lahko uporabiš ročni vnos.", "warning");
    }
  }
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    setBusy(true);
    try {
      const { data, error } = await window.YOUNIQUE.client().auth.signInWithPassword({
        email: emailInput.value.trim(), password: passwordInput.value
      });
      if (error) throw error;
      if (!data.session || !data.session.access_token) throw new Error("Prijava ni vrnila aktivne seje.");
      passwordInput.value = "";
      await loadProfile(data.session.access_token);
    } catch (error) {
      setStatus(error.message || "Povezava z BLINKITA računom ni uspela.", "error");
    } finally {
      setBusy(false);
    }
  });
  signOutButton.addEventListener("click", async function () {
    try {
      const { error } = await window.YOUNIQUE.client().auth.signOut();
      if (error) throw error;
      form.hidden = false;
      signOutButton.hidden = true;
      originLink.hidden = false;
      nameInput.readOnly = false;
      birthInput.readOnly = false;
      nameInput.removeAttribute("aria-readonly");
      birthInput.removeAttribute("aria-readonly");
      nameInput.value = manualProfileDraft ? manualProfileDraft.name : "";
      birthInput.value = manualProfileDraft ? manualProfileDraft.birthdate : "";
      manualProfileDraft = null;
      setStatus("Odjavljena si iz skupnega BLINKITA računa. S tem se odjavi tudi dostop do Creator Space-a. Ročni vnos je obnovljen; za nadaljevanje se ponovno prijavi. Rojstni podatki v MY STAR ORIGIN ostanejo shranjeni.", "info");
    } catch (error) {
      setStatus(error.message || "Odjava ni uspela.", "error");
    }
  });
  restoreSession();
})();
