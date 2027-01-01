/*
 * Public Creator directory.
 * Reads legacy records server-side and exposes only approved public fields.
 */
const { createSign } = require("crypto");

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

async function getAccessToken(account) {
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
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  try {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) return res.status(503).json({ ok: false, error: "Creator directory is not configured." });
    const account = JSON.parse(raw);
    if (account.type !== "service_account" || account.project_id !== PROJECT_ID ||
        !account.client_email || !account.private_key) {
      throw new Error("Invalid Firebase service-account configuration");
    }

    const accessToken = await getAccessToken(account);
    const [legacyResponse, publicResponse] = await Promise.all([
      fetch(DATABASE_URL + "/users.json", {
        headers: { Authorization: "Bearer " + accessToken },
        cache: "no-store"
      }),
      fetch(DATABASE_URL + "/publicUsers.json", {
        headers: { Authorization: "Bearer " + accessToken },
        cache: "no-store"
      })
    ]);
    if (!legacyResponse.ok || !publicResponse.ok) {
      throw new Error("Creator directory could not be read");
    }
    const [legacyRecords, publicRecords] = await Promise.all([
      legacyResponse.json(),
      publicResponse.json()
    ]);

    // New public records take precedence if an ID ever overlaps.
    const merged = { ...(legacyRecords || {}), ...(publicRecords || {}) };
    const creators = Object.entries(merged).map(([id, record]) => ({
      id,
      name: String(record && record.name || "Creator").slice(0, 120),
      kin: Number(record && record.kin) || 1,
      kinSystem: record && record.kinSystem || null,
      correlation: record && record.correlation || null,
      calculationVersion: record && record.calculationVersion || null,
      createdAt: Number(record && record.createdAt) || null
    }));

    return res.status(200).json({
      ok: true,
      count: creators.length,
      creators
    });
  } catch (error) {
    console.error("Public Creator directory failed:", error.message);
    return res.status(503).json({ ok: false, error: "Javnega seznama Creatorjev trenutno ni mogoče naložiti." });
  }
};
