/*
 * Create a Creator profile using the verified BLINKITA identity.
 * Public fields and private identity/birth data are stored separately.
 */
const { createSign, randomUUID } = require("crypto");

const SUPABASE_URL = "https://cwwunvwrtyxaemsywava.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_vPUo9Foy0Rnp564ybTTBJA_E9cJgRmt";
const PROJECT_ID = "galakticni-metulj";
const DATABASE_URL = "https://galakticni-metulj-default-rtdb.firebaseio.com";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

function b64url(value) {
  return Buffer.from(value).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function signAssertion(account) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email",
    aud: TOKEN_URL, iat: now, exp: now + 300
  }));
  const unsigned = head + "." + claims;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  return unsigned + "." + signer.sign(account.private_key, "base64url");
}
async function firebaseToken(account) {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: signAssertion(account)
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) throw new Error("Firebase authentication failed");
  return data.access_token;
}
function calculateKin(date) {
  const [year, month, day] = date.split("-").map(Number);
  const birth = Date.UTC(year, month - 1, day);
  const check = new Date(birth);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new Error("Invalid birth date");
  }
  const anchor = Date.UTC(2026, 9, 10);
  const diff = Math.round((birth - anchor) / 86400000);
  return ((diff % 260) + 260) % 260 + 1;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const auth = req.headers.authorization || "";
  const accessToken = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!accessToken) return res.status(401).json({ ok: false, error: "BLINKITA prijava je zahtevana." });

  try {
    const authResponse = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + accessToken }
    });
    const user = await authResponse.json().catch(() => ({}));
    if (!authResponse.ok || !user.id || !user.email) {
      return res.status(401).json({ ok: false, error: "BLINKITA seja ni veljavna." });
    }
    if (!(user.email_confirmed_at || user.confirmed_at)) {
      return res.status(403).json({ ok: false, error: "Najprej potrdi e-poštni naslov BLINKITA računa." });
    }

    const body = req.body || {};
    const name = String(body.name || "").trim().slice(0, 120);
    const birthdate = String(body.birthdate || "");
    if (body.consent !== true) {
      return res.status(400).json({ ok: false, error: "Za ustvarjanje Creator Space-a je potrebno soglasje s politiko zasebnosti." });
    }
    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(birthdate)) {
      return res.status(400).json({ ok: false, error: "Vnesi ime in veljaven rojstni datum." });
    }
    const kin = calculateKin(birthdate);
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) return res.status(503).json({ ok: false, error: "Firebase strežniška povezava še ni nastavljena." });
    const account = JSON.parse(raw);
    if (account.type !== "service_account" || account.project_id !== PROJECT_ID ||
        !account.client_email || !account.private_key) {
      throw new Error("Invalid Firebase service-account configuration");
    }

    const token = await firebaseToken(account);
    const privateUrl = DATABASE_URL + "/privateUsers/" + encodeURIComponent(user.id) + ".json";
    const existingPrivateResponse = await fetch(privateUrl, {
      headers: {
        Authorization: "Bearer " + token,
        "X-Firebase-ETag": "true"
      },
      cache: "no-store"
    });
    if (!existingPrivateResponse.ok) throw new Error("Could not check existing Creator profile");
    const existingPrivate = await existingPrivateResponse.json();
    const privateEtag = existingPrivateResponse.headers.get("etag");
    if (!privateEtag) throw new Error("Firebase did not provide a concurrency ETag");

    if (existingPrivate) {
      if (existingPrivate.supabaseUserId !== user.id || !existingPrivate.creatorId) {
        return res.status(409).json({ ok: false, error: "Ta BLINKITA račun že ima drugače povezano Creator identiteto." });
      }
      const existingPublic = {
        name: String(existingPrivate.name || "Creator").slice(0, 120),
        kin: Number(existingPrivate.kin) || 1,
        kinSystem: existingPrivate.kinSystem || "Traditional Maya Tzolk'in",
        correlation: existingPrivate.correlation || "GMT 584283",
        calculationVersion: existingPrivate.calculationVersion || "traditional-gmt584283-v1",
        createdAt: Number(existingPrivate.createdAt) || Date.now()
      };
      const syncResponse = await fetch(
        DATABASE_URL + "/publicUsers/" + encodeURIComponent(existingPrivate.creatorId) + ".json",
        {
          method: "PUT",
          headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
          body: JSON.stringify(existingPublic)
        }
      );
      if (!syncResponse.ok) throw new Error("Existing public Creator profile could not be synchronized");
      return res.status(200).json({
        ok: true,
        existing: true,
        creator: {
          id: String(existingPrivate.creatorId),
          name: existingPublic.name,
          kin: existingPublic.kin,
          createdAt: existingPublic.createdAt
        }
      });
    }

    const legacyResponse = await fetch(DATABASE_URL + "/users.json", {
      headers: { Authorization: "Bearer " + token }, cache: "no-store"
    });
    if (!legacyResponse.ok) throw new Error("Could not check legacy Creator records");
    const legacyRecords = await legacyResponse.json();
    const normalizedEmail = String(user.email).trim().toLowerCase();
    const legacyMatches = Object.values(legacyRecords || {}).filter(record =>
      record && String(record.email || "").trim().toLowerCase() === normalizedEmail
    );
    if (legacyMatches.length) {
      return res.status(409).json({
        ok: false,
        error: legacyMatches.length > 1
          ? "Za ta račun obstaja več starih Creator zapisov. Potrebna je ročna razjasnitev."
          : "Ta BLINKITA račun že ima stari Creator Space. Uporabi možnost vrnitve."
      });
    }

    const creatorId = randomUUID();
    const createdAt = Date.now();
    const publicRecord = {
      name,
      kin,
      kinSystem: "Traditional Maya Tzolk'in",
      correlation: "GMT 584283",
      calculationVersion: "traditional-gmt584283-v1",
      createdAt
    };
    const privateRecord = {
      creatorId,
      name,
      email: normalizedEmail,
      birthdate,
      kin,
      kinSystem: "Traditional Maya Tzolk'in",
      correlation: "GMT 584283",
      calculationVersion: "traditional-gmt584283-v1",
      createdAt,
      supabaseUserId: user.id,
      privacyConsentAt: Date.now()
    };

    const savePrivateResponse = await fetch(privateUrl, {
      method: "PUT",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        ...(privateEtag ? { "if-match": privateEtag } : {})
      },
      body: JSON.stringify(privateRecord)
    });
    if (savePrivateResponse.status === 412) {
      return res.status(409).json({ ok: false, error: "Creator Space je bil medtem ustvarjen. Osveži stran in poskusi znova." });
    }
    if (!savePrivateResponse.ok) throw new Error("Private Creator profile could not be saved");

    const savePublicResponse = await fetch(
      DATABASE_URL + "/publicUsers/" + encodeURIComponent(creatorId) + ".json",
      {
        method: "PUT",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify(publicRecord)
      }
    );
    if (!savePublicResponse.ok) throw new Error("Public Creator profile could not be saved");

    return res.status(201).json({
      ok: true,
      creator: { id: creatorId, name, kin, createdAt }
    });
  } catch (error) {
    console.error("Creator registration failed:", error.message);
    return res.status(503).json({ ok: false, error: "Creator Space trenutno ni bilo mogoče varno ustvariti." });
  }
};
