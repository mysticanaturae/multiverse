/*
 * BLINKITA MULTIVERSE — Firebase service-account connectivity check
 *
 * Read-only smoke test. It never reads Creator records and never returns
 * credentials, tokens, or database contents.
 */

const { createSign } = require("crypto");

const EXPECTED_PROJECT_ID = "galakticni-metulj";
const DATABASE_URL =
  "https://galakticni-metulj-default-rtdb.firebaseio.com";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const TOKEN_SCOPE = "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email";

function base64url(value) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function createServiceAssertion(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: TOKEN_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 300
    })
  );

  const unsigned = header + "." + claims;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();

  return unsigned + "." + signer.sign(serviceAccount.private_key, "base64url");
}

async function getAccessToken(serviceAccount) {
  const assertion = createServiceAssertion(serviceAccount);
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.access_token) {
    throw new Error("Google OAuth token exchange failed");
  }
  return payload.access_token;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    return res.status(503).json({
      ok: false,
      error: "Firebase service account is not configured for this deployment."
    });
  }

  try {
    const serviceAccount = JSON.parse(raw);

    if (
      serviceAccount.type !== "service_account" ||
      serviceAccount.project_id !== EXPECTED_PROJECT_ID ||
      !serviceAccount.client_email ||
      !serviceAccount.private_key
    ) {
      throw new Error("Firebase service-account configuration is invalid");
    }

    const accessToken = await getAccessToken(serviceAccount);

    // A dedicated sentinel path: deliberately do not read /users or any
    // Creator data while testing the service-account connection.
    const databaseResponse = await fetch(
      DATABASE_URL + "/__blinkita_service_health.json",
      {
        method: "GET",
        headers: { Authorization: "Bearer " + accessToken }
      }
    );

    if (!databaseResponse.ok) {
      const responseText = await databaseResponse.text().catch(() => "");
      // Log only the HTTP status and a short, non-secret Firebase error message.
      // Never log tokens, service-account fields, or database records.
      const safeMessage = responseText
        .replace(/"(?:access_token|private_key|client_email)"\s*:\s*"[^"]*"/gi, '"[redacted]"')
        .slice(0, 240);
      throw new Error(
        "Firebase Realtime Database access check failed (HTTP " +
        databaseResponse.status +
        (safeMessage ? "; " + safeMessage : "") +
        ")"
      );
    }

    return res.status(200).json({
      ok: true,
      service: "firebase-realtime-database",
      project: EXPECTED_PROJECT_ID,
      access: "confirmed",
      dataRead: false
    });
  } catch (error) {
    // Keep details and credentials out of the public response.
    console.error("Firebase connectivity check failed:", error.message);
    return res.status(503).json({
      ok: false,
      error: "Firebase connection could not be confirmed. Check the service-account permissions and Preview environment."
    });
  }
};
