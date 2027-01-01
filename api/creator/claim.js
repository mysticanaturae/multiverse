/*
 * Claim exactly one legacy Creator record for the authenticated BLINKITA user.
 * The legacy /users node is never modified or deleted.
 */
const { createSign } = require("crypto");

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
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email",
    aud: TOKEN_URL, iat: now, exp: now + 300
  }));
  const unsigned = header + "." + claims;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  return unsigned + "." + signer.sign(account.private_key, "base64url");
}
async function getFirebaseToken(account) {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: signAssertion(account)
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) throw new Error("Firebase service authentication failed");
  return data.access_token;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const header = req.headers.authorization || "";
  const accessToken = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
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
      return res.status(403).json({ ok: false, error: "Pred povezavo Creator Space-a potrdi e-poštni naslov." });
    }

    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) return res.status(503).json({ ok: false, error: "Firebase strežniška povezava še ni nastavljena." });
    const account = JSON.parse(raw);
    if (account.type !== "service_account" || account.project_id !== PROJECT_ID ||
        !account.client_email || !account.private_key) {
      throw new Error("Invalid Firebase service-account configuration");
    }

    const token = await getFirebaseToken(account);
    const privateUrl = DATABASE_URL + "/privateUsers/" + encodeURIComponent(user.id) + ".json";
    const privateResponse = await fetch(privateUrl, {
      headers: { Authorization: "Bearer " + token, "X-Firebase-ETag": "true" },
      cache: "no-store"
    });
    if (!privateResponse.ok) throw new Error("Private Creator profile could not be read");
    const privateRecord = await privateResponse.json();
    const etag = privateResponse.headers.get("etag");
    if (!etag) throw new Error("Firebase did not provide a concurrency ETag");

    if (privateRecord) {
      if (privateRecord.supabaseUserId !== user.id || !privateRecord.creatorId) {
        return res.status(409).json({ ok: false, error: "Ta BLINKITA račun že ima drugače povezano Creator identiteto." });
      }
      const publicRecord = {
        name: String(privateRecord.name || "Creator").slice(0, 120),
        kin: Number(privateRecord.kin) || null,
        kinSystem: privateRecord.kinSystem || "Traditional Maya Tzolk'in",
        correlation: privateRecord.correlation || null,
        calculationVersion: privateRecord.calculationVersion || null,
        createdAt: Number(privateRecord.createdAt) || Date.now()
      };
      const publicResponse = await fetch(
        DATABASE_URL + "/publicUsers/" + encodeURIComponent(privateRecord.creatorId) + ".json",
        {
          method: "PUT",
          headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
          body: JSON.stringify(publicRecord)
        }
      );
      if (!publicResponse.ok) throw new Error("Public Creator profile could not be synchronized");

      return res.status(200).json({
        ok: true,
        claimed: true,
        creator: {
          id: String(privateRecord.creatorId),
          name: publicRecord.name,
          kin: publicRecord.kin,
          createdAt: publicRecord.createdAt
        }
      });
    }

    const legacyResponse = await fetch(DATABASE_URL + "/users.json", {
      headers: { Authorization: "Bearer " + token }, cache: "no-store"
    });
    if (!legacyResponse.ok) throw new Error("Legacy Creator records could not be read");
    const legacy = await legacyResponse.json();
    const email = String(user.email).trim().toLowerCase();
    const matches = Object.entries(legacy || {}).filter(([, record]) =>
      record && String(record.email || "").trim().toLowerCase() === email
    );

    if (!matches.length) return res.status(404).json({ ok: false, error: "Za ta BLINKITA račun ni najdenega starega Creator zapisa." });
    if (matches.length > 1) return res.status(409).json({ ok: false, error: "Najdenih je več starih Creator zapisov. Potrebna je ročna razjasnitev." });

    const [creatorId, legacyRecord] = matches[0];
    const kin = Number(legacyRecord.kin);
    if (!Number.isInteger(kin) || kin < 1 || kin > 260) {
      return res.status(409).json({ ok: false, error: "Stari Creator zapis nima veljavnega portala. Potrebno je ročno preverjanje." });
    }

    const claimedAt = Date.now();
    const publicRecord = {
      name: String(legacyRecord.name || "Creator").slice(0, 120),
      kin,
      kinSystem: legacyRecord.kinSystem || "Traditional Maya Tzolk'in",
      correlation: legacyRecord.correlation || null,
      calculationVersion: legacyRecord.calculationVersion || null,
      createdAt: Number(legacyRecord.createdAt) || claimedAt
    };
    const privateProfile = {
      creatorId,
      name: publicRecord.name,
      email,
      birthdate: String(legacyRecord.birthdate || ""),
      kin,
      kinSystem: publicRecord.kinSystem,
      correlation: publicRecord.correlation,
      calculationVersion: publicRecord.calculationVersion,
      createdAt: publicRecord.createdAt,
      supabaseUserId: user.id,
      claimedAt,
      legacySource: true
    };

    const savePrivate = await fetch(privateUrl, {
      method: "PUT",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        ...(etag ? { "if-match": etag } : {})
      },
      body: JSON.stringify(privateProfile)
    });
    if (savePrivate.status === 412) {
      return res.status(409).json({ ok: false, error: "Creator Space je bil medtem povezan. Osveži stran in poskusi znova." });
    }
    if (!savePrivate.ok) throw new Error("Private Creator profile could not be claimed");

    const savePublic = await fetch(DATABASE_URL + "/publicUsers/" + encodeURIComponent(creatorId) + ".json", {
      method: "PUT",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(publicRecord)
    });
    if (!savePublic.ok) throw new Error("Public Creator profile could not be published");

    return res.status(200).json({
      ok: true,
      claimed: true,
      creator: { id: creatorId, name: publicRecord.name, kin, createdAt: publicRecord.createdAt }
    });
  } catch (error) {
    console.error("Legacy Creator claim failed:", error.message);
    return res.status(503).json({ ok: false, error: "Starega Creator Space-a trenutno ni mogoče varno povezati." });
  }
};
