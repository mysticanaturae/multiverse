/*
 * Authenticated, read-only preview of a legacy Multiverse Creator record.
 * This endpoint never returns email or birthdate and never claims/migrates data.
 */
const { createSign } = require("crypto");

const SUPABASE_URL = "https://cwwunvwrtyxaemsywava.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_vPUo9Foy0Rnp564ybTTBJA_E9cJgRmt";
const FIREBASE_PROJECT_ID = "galakticni-metulj";
const FIREBASE_URL = "https://galakticni-metulj-default-rtdb.firebaseio.com";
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
    aud: TOKEN_URL,
    iat: now,
    exp: now + 300
  }));
  const unsigned = header + "." + claims;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  return unsigned + "." + signer.sign(account.private_key, "base64url");
}

async function getFirebaseAccessToken(account) {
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

  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!token) return res.status(401).json({ ok: false, error: "BLINKITA prijava je zahtevana." });

  try {
    const authResponse = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + token }
    });
    const user = await authResponse.json().catch(() => ({}));
    if (!authResponse.ok || !user.id || !user.email) {
      return res.status(401).json({ ok: false, error: "BLINKITA seja ni veljavna. Prijavi se znova." });
    }
    if (!(user.email_confirmed_at || user.confirmed_at)) {
      return res.status(403).json({ ok: false, error: "Pred povezavo Creator Space-a potrdi svoj e-poštni naslov." });
    }

    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) return res.status(503).json({ ok: false, error: "Firebase strežniška povezava še ni nastavljena." });
    const account = JSON.parse(raw);
    if (account.type !== "service_account" || account.project_id !== FIREBASE_PROJECT_ID ||
        !account.client_email || !account.private_key) {
      throw new Error("Invalid Firebase service-account configuration");
    }

    const firebaseToken = await getFirebaseAccessToken(account);
    const [legacyResponse, privateResponse] = await Promise.all([
      fetch(FIREBASE_URL + "/users.json", {
        headers: { Authorization: "Bearer " + firebaseToken },
        cache: "no-store"
      }),
      fetch(FIREBASE_URL + "/privateUsers/" + encodeURIComponent(user.id) + ".json", {
        headers: { Authorization: "Bearer " + firebaseToken },
        cache: "no-store"
      })
    ]);
    if (!legacyResponse.ok || !privateResponse.ok) {
      throw new Error("Creator records could not be read");
    }
    const [records, privateRecord] = await Promise.all([
      legacyResponse.json(),
      privateResponse.json()
    ]);

    const normalizedEmail = String(user.email).trim().toLowerCase();
    const legacyMatches = Object.entries(records || {})
      .filter(([, record]) =>
        record && String(record.email || "").trim().toLowerCase() === normalizedEmail
      )
      .map(([id, record]) => ({
        id,
        name: String(record.name || "Creator").slice(0, 120),
        kin: Number(record.kin) || null,
        kinSystem: record.kinSystem || null,
        correlation: record.correlation || null,
        calculationVersion: record.calculationVersion || null,
        createdAt: Number(record.createdAt) || null
      }));

    let uniqueCandidates;
    if (privateRecord) {
      if (privateRecord.supabaseUserId !== user.id || !privateRecord.creatorId) {
        return res.status(409).json({
          ok: false,
          error: "Ta BLINKITA identiteta je povezana z zapisom, ki zahteva ročno preverjanje."
        });
      }
      // A verified private profile is the authoritative link. Old duplicate
      // records must not block access after a successful claim.
      uniqueCandidates = [{
        id: String(privateRecord.creatorId),
        name: String(privateRecord.name || "Creator").slice(0, 120),
        kin: Number(privateRecord.kin) || null,
        kinSystem: privateRecord.kinSystem || null,
        correlation: privateRecord.correlation || null,
        calculationVersion: privateRecord.calculationVersion || null,
        createdAt: Number(privateRecord.createdAt) || null
      }];
    } else {
      uniqueCandidates = legacyMatches;
    }

    if (!uniqueCandidates.length) {
      return res.status(200).json({ ok: true, match: "none", count: 0 });
    }
    if (uniqueCandidates.length > 1) {
      return res.status(200).json({
        ok: true,
        match: "multiple",
        count: uniqueCandidates.length,
        candidates: uniqueCandidates
      });
    }

    return res.status(200).json({
      ok: true,
      match: "single",
      count: 1,
      candidate: uniqueCandidates[0]
    });
  } catch (error) {
    console.error("Authenticated Creator lookup failed:", error.message);
    return res.status(503).json({ ok: false, error: "Povezave s starim Creator zapisom trenutno ni mogoče preveriti." });
  }
};
