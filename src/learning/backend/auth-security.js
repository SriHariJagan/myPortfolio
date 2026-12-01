import { ex, sc, flow } from "../helpers";

const lessons = [
  {
    topic: "Authentication vs authorization",
    prompt: "What is the difference between authentication and authorization?",
    summary:
      "Authentication proves who the caller is; authorization decides what that identity may do. Authentication happens first and produces the identity authorization checks.",
    analogy:
      "A passport proves you are who you say you are; a visa decides which countries you may enter and what you may do there.",
    explanation: [
      "Login, passwords, tokens and MFA are authentication. Roles, permissions, ownership and policy checks are authorization.",
      "Confusing them causes real bugs: a valid token does not imply access to every resource. Every protected operation needs both an identity check and a permission check.",
    ],
    example: ex(
      "Two separate gates",
      `// Authentication: who is this?
app.use(async (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const user = token ? await verifyToken(token) : null;

  if (!user) return res.status(401).json({ error: "unauthenticated" });
  req.user = user;
  next();
});

// Authorization: may they do this?
function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: "forbidden" });
    }
    next();
  };
}

app.delete("/users/:id", requireRole("admin"), deleteUser);`,
      "401 means no identity; 403 means identity without permission",
      "javascript"
    ),
    scenarios: [
      sc(
        "Admin panels",
        "An employee logs in successfully.",
        "Login succeeds, but admin routes still check the role."
      ),
      sc(
        "Multi-tenant data",
        "A user guesses another tenant's id.",
        "Authentication passes; ownership authorization must reject."
      ),
      sc(
        "API keys",
        "A service key is valid.",
        "It is authenticated but scoped to specific endpoints."
      ),
    ],
    keyPoints: [
      "Authentication = identity",
      "Authorization = permission",
      "401 versus 403",
    ],
    tip:
      "Say 'authentication answers who, authorization answers what'. Then give the 401/403 mapping.",
  },
  {
    topic: "Password hashing",
    prompt: "Why must passwords be hashed, and how does a password hash differ from encryption?",
    summary:
      "Passwords are stored as salted, slow one-way hashes so a database leak does not reveal them; encryption is reversible, hashing is not.",
    analogy:
      "A meat grinder: you can verify a piece of meat went in by grinding again, but you cannot turn the mince back into the original cut.",
    explanation: [
      "A unique salt per password prevents precomputed rainbow tables and hides identical passwords. A slow, memory-hard algorithm makes brute force expensive.",
      "Never encrypt passwords or store them in logs. Compare with a constant-time function, and rehash on login when parameters are upgraded.",
    ],
    example: ex(
      "Hash, store, verify",
      `import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";

function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return salt.toString("hex") + ":" + derived.toString("hex");
}

function verifyPassword(password, stored) {
  const [saltHex, hashHex] = stored.split(":");
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), 64);
  return timingSafeEqual(expected, actual);
}`,
      "The stored value cannot be reversed into the password",
      "javascript"
    ),
    scenarios: [
      sc(
        "Database leak",
        "An attacker dumps the users table.",
        "Salted slow hashes make cracking each password expensive."
      ),
      sc(
        "Support",
        "An agent asks for a user's password.",
        "It is impossible to retrieve; use a reset flow instead."
      ),
      sc(
        "Upgrades",
        "Better hashing parameters are available.",
        "Rehash on next successful login."
      ),
    ],
    keyPoints: [
      "One-way, salted, slow",
      "Never encrypt or log passwords",
      "Compare in constant time",
    ],
    tip:
      "Say 'hashing is verification without recovery'. That is the sentence that distinguishes it from encryption.",
  },
  {
    topic: "bcrypt and Argon2",
    prompt: "How do bcrypt and Argon2 compare, and how do you choose parameters?",
    summary:
      "bcrypt is a well-tested adaptive hash with a work factor; Argon2 is modern, memory-hard and won the Password Hashing Competition, resisting GPU and ASIC attacks better.",
    analogy:
      "bcrypt makes each guess take longer; Argon2 also makes each guess need a large workbench, so parallel attackers cannot cheaply scale.",
    explanation: [
      "bcrypt cost is logarithmic: cost 12 is four times slower than 10. Argon2id balances time, memory and parallelism, making memory the expensive resource.",
      "Pick parameters by benchmarking on production hardware to a target latency, often 100–500 ms. Store the algorithm and parameters with the hash so you can upgrade.",
    ],
    example: ex(
      "Argon2id with encoded parameters",
      `import argon2 from "argon2";

const options = {
  type: argon2.argon2id,
  memoryCost: 19456,   // 19 MiB
  timeCost: 2,
  parallelism: 1,
};

const hash = await argon2.hash(password, options);
// encoded string includes algorithm, params and salt:
// $argon2id$v=19$m=19456,t=2,p=1$...

const valid = await argon2.verify(hash, password);
const needsUpgrade = argon2.needsRehash(hash, options);`,
      "Parameters travel with the hash, so upgrades are possible",
      "javascript"
    ),
    scenarios: [
      sc(
        "New systems",
        "Choosing a password algorithm.",
        "Argon2id is the modern default; bcrypt is an acceptable fallback."
      ),
      sc(
        "Legacy data",
        "Existing hashes use bcrypt cost 8.",
        "Verify with the stored hash, then rehash at a higher cost."
      ),
      sc(
        "High traffic",
        "Login latency matters.",
        "Benchmark parameters against hardware and rate-limit logins."
      ),
    ],
    keyPoints: [
      "Both are adaptive and salted",
      "Argon2id is memory-hard",
      "Benchmark parameters, store them with the hash",
    ],
    tip:
      "Never quote fixed parameters as universal. Say you benchmark to a target latency on your hardware.",
  },
  {
    topic: "JWT",
    prompt: "What is a JWT, and what should you never put in one?",
    summary:
      "A JWT is a signed, URL-safe token of header, payload and signature; it proves claims were issued by a trusted party but does not encrypt them.",
    analogy:
      "A sealed, tamper-evident envelope with a visible label: anyone can read the label, but only the issuer can seal a valid one.",
    explanation: [
      "The payload is base64url, not encrypted. Anyone holding the token can read claims, so never include secrets or sensitive personal data.",
      "Verify the signature, algorithm, issuer, audience and expiry. Reject 'none' and algorithm confusion attacks by pinning the expected algorithm and keys.",
    ],
    example: ex(
      "Sign and verify with an explicit algorithm",
      `import jwt from "jsonwebtoken";

const token = jwt.sign(
  { sub: "user_42", role: "member" },
  process.env.JWT_SECRET,
  { algorithm: "HS256", issuer: "api.example.com", audience: "web", expiresIn: "15m" }
);

try {
  const claims = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],       // pin it
    issuer: "api.example.com",
    audience: "web",
  });
  console.log(claims.sub);
} catch {
  // expired, wrong signature, wrong issuer, wrong audience
}`,
      "Pinning the algorithm blocks alg=none and confusion attacks",
      "javascript"
    ),
    scenarios: [
      sc(
        "Stateless APIs",
        "Services verify identity without a session store.",
        "A signed token travels with each request."
      ),
      sc(
        "Single sign-on",
        "Several services trust one issuer.",
        "Issuer and audience checks prevent cross-service misuse."
      ),
      sc(
        "Sensitive data",
        "Someone puts an email and plan in the payload.",
        "It is readable by anyone; keep only minimal claims."
      ),
    ],
    keyPoints: [
      "Signed, not encrypted",
      "Verify signature, alg, iss, aud, exp",
      "Keep claims minimal and non-sensitive",
    ],
    tip:
      "Say 'JWT is a claims container, not a session'. That prevents a lot of misuse.",
  },
  {
    topic: "Access tokens",
    prompt: "What is an access token, and what should its lifetime and scope be?",
    summary:
      "An access token authorises calls to a resource server; it should be short-lived, narrowly scoped and sent over TLS, limiting the damage if leaked.",
    analogy:
      "A day pass to one building: valid for a short time, only for the rooms listed, and useless once it expires.",
    explanation: [
      "The token encodes or references the granted scopes. Resource servers validate it and check that the required scope is present.",
      "Short lifetimes reduce exposure but force refresh. Keep access tokens out of URLs and logs, and store them where XSS and CSRF cannot easily reach them.",
    ],
    example: ex(
      "Scope checks on the resource server",
      `function requireScope(scope) {
  return (req, res, next) => {
    const scopes = (req.user.scope || "").split(" ");

    if (!scopes.includes(scope)) {
      return res.status(403).json({ error: "insufficient_scope", scope });
    }
    next();
  };
}

app.get("/orders", requireScope("orders:read"), listOrders);
app.post("/orders", requireScope("orders:write"), createOrder);`,
      "A valid token is not enough; the scope must match the operation",
      "javascript"
    ),
    scenarios: [
      sc(
        "Third-party apps",
        "A calendar app reads events only.",
        "Grant events:read, not full account access."
      ),
      sc(
        "Token leakage",
        "A token appears in a log.",
        "Short expiry limits the window of abuse."
      ),
      sc(
        "Microservices",
        "Each service checks scopes.",
        "The token carries the granted permissions."
      ),
    ],
    keyPoints: [
      "Short-lived and narrowly scoped",
      "Sent in the Authorization header over TLS",
      "Validate scope at the resource",
    ],
    tip:
      "Say 'least privilege with a short clock'. Lifetime and scope are the two levers.",
  },
  {
    topic: "Refresh tokens",
    prompt: "Why do refresh tokens exist, and how should they be stored?",
    summary:
      "A refresh token obtains new access tokens without re-login; it is long-lived, single-use, stored server-side or in a secure HttpOnly cookie, and rotated on use.",
    analogy:
      "A season ticket kept at home that lets you collect a fresh day pass each morning, without carrying the season ticket around town.",
    explanation: [
      "Short access tokens limit damage but expire quickly. A refresh token lets the client silently renew while keeping the access token brief.",
      "Refresh tokens are powerful, so treat them like credentials: bind them to a device or session, store a hash server-side, and detect reuse to revoke a compromised family.",
    ],
    example: ex(
      "Rotate on refresh",
      `app.post("/auth/refresh", async (req, res) => {
  const raw = req.cookies.refresh_token;
  const session = await sessions.findByHash(sha256(raw));

  if (!session || session.revokedAt) {
    return res.status(401).json({ error: "invalid refresh token" });
  }

  if (session.usedAt) {
    // Reuse means the token leaked: revoke the whole family.
    await sessions.revokeFamily(session.familyId);
    return res.status(401).json({ error: "token reuse detected" });
  }

  await sessions.markUsed(session.id);
  const next = await sessions.create(session.userId, session.familyId);

  res.cookie("refresh_token", next.raw, {
    httpOnly: true, secure: true, sameSite: "strict",
    path: "/auth/refresh", maxAge: 30 * 24 * 3600 * 1000,
  });
  res.json({ accessToken: await issueAccessToken(session.userId) });
});`,
      "Single use plus reuse detection contains a stolen token",
      "javascript"
    ),
    scenarios: [
      sc(
        "Mobile apps",
        "Users stay logged in for weeks.",
        "Refresh tokens renew access without storing passwords."
      ),
      sc(
        "Security incident",
        "A refresh token is stolen.",
        "Rotation and family revocation kill the stolen chain."
      ),
      sc(
        "Logout",
        "A user signs out one device.",
        "Revoke that session's refresh token server-side."
      ),
    ],
    keyPoints: [
      "Long-lived but single-use",
      "Store hashed server-side or in HttpOnly cookies",
      "Rotate and detect reuse",
    ],
    tip:
      "Mention reuse detection. It is what separates a serious refresh design from a long-lived bearer token.",
  },
  {
    topic: "Token rotation",
    prompt: "What is token rotation, and why does reuse detection matter?",
    summary:
      "Rotation issues a new refresh token on every use and invalidates the old one; if an old token is presented again, the session family is revoked as compromised.",
    analogy:
      "A rolling access code that changes each time you use it: a copied code becomes useless the moment the real holder checks in.",
    explanation: [
      "Without rotation, a stolen refresh token works indefinitely. With rotation, each use invalidates the previous token, shrinking the window.",
      "Reuse detection assumes an attacker may replay a stolen token. Seeing an already-used token signals theft, so revoke the entire family and force re-login.",
    ],
    example: ex(
      "A token family with reuse detection",
      `// Refresh token rows: id, family_id, hash, used_at, revoked_at

async function rotate(rawToken) {
  const token = await repo.findByHash(sha256(rawToken));
  if (!token || token.revokedAt) throw new AuthError("invalid");

  if (token.usedAt) {
    await repo.revokeFamily(token.familyId);   // theft suspected
    throw new AuthError("reuse detected");
  }

  await repo.markUsed(token.id);
  return repo.issue(token.userId, token.familyId);  // new token
}`,
      "A replayed token revokes every descendant in the family",
      "javascript"
    ),
    scenarios: [
      sc(
        "Stolen device",
        "An attacker copies a refresh token.",
        "The legitimate refresh triggers reuse detection and revokes both."
      ),
      sc(
        "Concurrent requests",
        "Two tabs refresh at once.",
        "Add a short grace window or serialise refresh client-side."
      ),
      sc(
        "Audit",
        "Security reviews the flow.",
        "Family ids and used timestamps make reuse provable."
      ),
    ],
    keyPoints: [
      "New token on every refresh",
      "Old token is invalidated",
      "Reuse revokes the whole family",
    ],
    tip:
      "Warn about the concurrent-refresh race. A small grace window prevents false positives.",
  },
  {
    topic: "Token revocation",
    prompt: "How do you revoke a token that is stateless by design?",
    summary:
      "JWTs cannot be un-issued, so revocation needs server state: short lifetimes, a deny-list of token ids, or a token version checked against the user record.",
    analogy:
      "A cancelled concert ticket: the paper still exists, but the gate checks a list and refuses entry.",
    explanation: [
      "Store a jti in the token and keep revoked ids until expiry. That preserves stateless verification for most requests while allowing targeted revocation.",
      "Alternatively, keep a per-user token version; bumping it invalidates all outstanding tokens. Logout, password change and role change should all trigger revocation.",
    ],
    example: ex(
      "Deny-list by jti",
      `async function verifyAccess(token) {
  const claims = jwt.verify(token, KEY, { algorithms: ["HS256"] });

  if (await revoked.has(claims.jti)) {
    throw new AuthError("revoked");
  }

  return claims;
}

async function revoke(claims) {
  const ttl = claims.exp - Math.floor(Date.now() / 1000);
  if (ttl > 0) await revoked.set(claims.jti, "1", ttl);
}`,
      "Only revoked ids are stored, and only until they expire",
      "javascript"
    ),
    scenarios: [
      sc(
        "Logout",
        "A user signs out.",
        "Add the jti to the deny-list until expiry."
      ),
      sc(
        "Password change",
        "Credentials may be compromised.",
        "Bump the token version to invalidate every session."
      ),
      sc(
        "Role change",
        "An admin is demoted.",
        "Old tokens still carry the old role; revoke them."
      ),
    ],
    keyPoints: [
      "Stateless tokens need external revocation state",
      "Deny-list jti until exp",
      "Bump a version for global invalidation",
    ],
    tip:
      "Say 'short expiry is revocation insurance'. It bounds the damage when revocation is missed.",
  },
  {
    topic: "OAuth 2.0",
    prompt: "What problem does OAuth 2.0 solve, and which flow should a web app use?",
    summary:
      "OAuth 2.0 delegates limited access to resources without sharing passwords, using an authorization server to issue scoped access tokens.",
    analogy:
      "A valet key: it starts the car and opens the door, but cannot open the trunk or the glovebox.",
    explanation: [
      "The client redirects the user to the authorization server, receives an authorization code, and exchanges it for tokens. Codes are short-lived and single-use.",
      "For web and mobile apps use authorization code with PKCE; never use the implicit flow. The client secret must stay on the server, never in a browser.",
    ],
    example: ex(
      "Authorization code with PKCE",
      `// 1. Client creates a verifier and its challenge
const verifier = base64url(randomBytes(32));
const challenge = base64url(sha256(verifier));

// 2. Redirect the user
const url = new URL("https://auth.example.com/authorize");
url.searchParams.set("response_type", "code");
url.searchParams.set("client_id", CLIENT_ID);
url.searchParams.set("redirect_uri", REDIRECT_URI);
url.searchParams.set("scope", "openid profile orders:read");
url.searchParams.set("code_challenge", challenge);
url.searchParams.set("code_challenge_method", "S256");
url.searchParams.set("state", randomState);

// 3. Exchange the code, sending the verifier
// POST /token { code, code_verifier: verifier, client_id, redirect_uri }`,
      "PKCE binds the code to the client that started the flow",
      "javascript"
    ),
    scenarios: [
      sc(
        "Social login",
        "Sign in with a provider.",
        "OAuth handles consent; OpenID Connect adds identity."
      ),
      sc(
        "Third-party access",
        "An app reads a user's calendar.",
        "Scoped tokens limit what the app can see."
      ),
      sc(
        "Native apps",
        "A public client cannot keep a secret.",
        "PKCE replaces the client secret safely."
      ),
    ],
    keyPoints: [
      "Delegated access without sharing passwords",
      "Authorization code plus PKCE for public clients",
      "Never use the implicit flow",
    ],
    tip:
      "Say OAuth is authorization, not authentication. Identity comes from OpenID Connect.",
    diagram: flow("Authorization code flow", [
      ["Client", "Redirects the user with PKCE."],
      ["Auth server", "Authenticates and collects consent."],
      ["Code", "Returns a short-lived code."],
      ["Token exchange", "Client proves the verifier."],
      ["Tokens", "Scoped access and refresh tokens."],
    ]),
  },
  {
    topic: "OpenID Connect",
    prompt: "What does OpenID Connect add on top of OAuth 2.0?",
    summary:
      "OpenID Connect adds an identity layer: an ID token (a JWT) with standard claims, a UserInfo endpoint, discovery and session management, on top of OAuth's authorization.",
    analogy:
      "OAuth gives a valet key to the car; OpenID Connect also gives a verified ID card that says whose car it is.",
    explanation: [
      "The ID token asserts who authenticated and for which client. Validate its signature, issuer, audience, expiry and nonce before trusting it.",
      "Use the discovery document to find endpoints and keys, and rotate keys via JWKS. Keep authorization decisions on the access token, not the ID token.",
    ],
    example: ex(
      "ID token claims worth checking",
      `{
  "iss": "https://auth.example.com",
  "aud": "web-client-id",
  "sub": "user_42",
  "email": "ada@example.com",
  "email_verified": true,
  "nonce": "n-0S6_WzA2Mj",
  "iat": 1767225600,
  "exp": 1767229200
}

// Verify: signature via JWKS, iss, aud, exp, and nonce match.
// Do NOT use the ID token as an access token for your API.`,
      "The ID token is for the client, not for API authorization",
      "json"
    ),
    scenarios: [
      sc(
        "Single sign-on",
        "One identity across many apps.",
        "Standard claims and discovery make integration portable."
      ),
      sc(
        "Federated login",
        "Users bring an existing identity.",
        "OIDC provides verified identity and email."
      ),
      sc(
        "Logout",
        "Global sign-out is required.",
        "OIDC session management coordinates logout."
      ),
    ],
    keyPoints: [
      "Identity layer over OAuth",
      "ID token is a JWT with standard claims",
      "Validate iss, aud, exp and nonce",
    ],
    tip:
      "Say 'ID token identifies the user to the client; access token authorises API calls'. Do not mix them up.",
  },
  {
    topic: "Role-based access control",
    prompt: "How does role-based access control work, and where does it break down?",
    summary:
      "RBAC assigns permissions to roles and roles to users, checking a compact role claim at each operation; it breaks down when roles multiply or permissions depend on context.",
    analogy:
      "Job titles in a company: the title carries a standard set of permissions, and people are assigned titles.",
    explanation: [
      "Define a small role set (admin, member, viewer), map each to permissions, and check the required permission rather than hardcoding role names in every handler.",
      "RBAC struggles with fine-grained rules: the same role may need different access for their own records versus others'. Add ownership checks or move to ABAC.",
    ],
    example: ex(
      "Roles to permissions",
      `const PERMISSIONS = {
  admin: ["orders:read", "orders:write", "users:manage"],
  member: ["orders:read", "orders:write"],
  viewer: ["orders:read"],
};

function can(user, permission) {
  return (PERMISSIONS[user.role] ?? []).includes(permission);
}

function requirePermission(permission) {
  return (req, res, next) => {
    if (!can(req.user, permission)) {
      return res.status(403).json({ error: "forbidden" });
    }
    next();
  };
}

app.post("/orders", requirePermission("orders:write"), createOrder);`,
      "Handlers ask for a permission, not a role name",
      "javascript"
    ),
    scenarios: [
      sc(
        "Admin tools",
        "Staff need elevated access.",
        "Roles keep permission sets consistent."
      ),
      sc(
        "Customers",
        "Viewers should not edit.",
        "A viewer role carries read permissions only."
      ),
      sc(
        "Ownership",
        "Members may edit only their own orders.",
        "RBAC alone is insufficient; add an ownership check."
      ),
    ],
    keyPoints: [
      "Users get roles, roles get permissions",
      "Check permissions, not role strings",
      "Add ownership rules when context matters",
    ],
    tip:
      "Mention the own-records case. It is the standard reason RBAC alone is not enough.",
  },
  {
    topic: "Attribute-based access control",
    prompt: "What is attribute-based access control, and when is it worth the complexity?",
    summary:
      "ABAC evaluates policies over attributes of the user, resource, action and environment, enabling fine-grained rules such as ownership, time and classification.",
    analogy:
      "A smart lock that checks not just your badge, but the room, the time of day and whether the room is occupied.",
    explanation: [
      "A policy engine evaluates rules like 'a doctor may read a record if they are assigned to the patient and it is a working day'. This is expressive but needs a clear attribute model.",
      "Use ABAC when rules are genuinely contextual and evolving. Keep policies centralised and testable, and cache decisions where performance demands it.",
    ],
    example: ex(
      "A policy over attributes",
      `function canReadRecord(user, record, env) {
  if (user.role === "admin") return true;
  if (user.role !== "doctor") return false;

  return (
    record.patientId === user.assignedPatientId &&
    record.classification !== "restricted" &&
    env.hour >= 7 && env.hour < 20
  );
}

// The decision uses user, resource and environment attributes.
const allowed = canReadRecord(req.user, record, { hour: new Date().getHours() });`,
      "One policy answers a question RBAC cannot express",
      "javascript"
    ),
    scenarios: [
      sc(
        "Healthcare",
        "Access depends on assignment.",
        "Attributes capture the doctor-patient relationship."
      ),
      sc(
        "Finance",
        "Approval limits depend on amount and role.",
        "Policies combine amount, role and time."
      ),
      sc(
        "Compliance",
        "Rules change frequently.",
        "Central policies can be updated without editing handlers."
      ),
    ],
    keyPoints: [
      "Policies over user, resource and environment",
      "More expressive than roles",
      "Needs a clear attribute model and tests",
    ],
    tip:
      "Say 'RBAC is a coarse gate; ABAC is the fine rules behind it'. Most systems need both.",
  },
  {
    topic: "Session management",
    prompt: "How should server-side sessions be created, stored and destroyed?",
    summary:
      "A session stores server-side state keyed by an opaque, high-entropy id in a Secure, HttpOnly, SameSite cookie; it is created on login and destroyed on logout or expiry.",
    analogy:
      "A coat check ticket: the ticket is meaningless alone, and the coat stays behind the counter under the attendant's control.",
    explanation: [
      "The cookie carries only the id; the server holds user id, roles and expiry. Regenerate the id on login to prevent session fixation.",
      "Store sessions in a shared store such as Redis so any instance can validate. Destroy on logout, rotate on privilege change, and expire idle sessions.",
    ],
    example: ex(
      "Opaque session cookie",
      `app.post("/login", async (req, res) => {
  const user = await authenticate(req.body.email, req.body.password);
  if (!user) return res.status(401).json({ error: "invalid credentials" });

  await new Promise((r) => req.session.regenerate(r)); // prevent fixation
  req.session.userId = user.id;
  req.session.role = user.role;

  res.cookie("sid", req.sessionID, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 8 * 3600 * 1000,
  });
  res.json({ ok: true });
});`,
      "The browser never sees user data, only an opaque id",
      "javascript"
    ),
    scenarios: [
      sc(
        "Server-rendered apps",
        "Pages need the current user.",
        "Session state stays on the server; the cookie is an id."
      ),
      sc(
        "Multi-instance",
        "Requests hit any replica.",
        "A shared session store keeps every instance consistent."
      ),
      sc(
        "Logout",
        "A user leaves a shared computer.",
        "Destroy the session server-side, not just the cookie."
      ),
    ],
    keyPoints: [
      "Opaque high-entropy id",
      "HttpOnly, Secure, SameSite cookie",
      "Regenerate on login, destroy on logout",
    ],
    tip:
      "Mention session fixation and regenerate-on-login. It is the key hardening step.",
  },
  {
    topic: "CSRF protection",
    prompt: "What is CSRF, and which defences actually work?",
    summary:
      "CSRF tricks a logged-in browser into sending a state-changing request; defences are SameSite cookies, anti-CSRF tokens, origin checks and avoiding state changes on GET.",
    analogy:
      "A forged letter with your signature already on it: the bank sees a valid signature but you never wrote the request.",
    explanation: [
      "Browsers attach cookies automatically, so a malicious site can trigger requests to your domain. The attacker cannot read the response, but the side effect still happens.",
      "SameSite=Lax or Strict blocks most cross-site sends. Pair it with a per-session token checked on state-changing requests, and verify Origin or Referer as defence in depth.",
    ],
    example: ex(
      "Double-submit token",
      `import { randomBytes } from "node:crypto";

app.get("/csrf", (req, res) => {
  const token = randomBytes(32).toString("hex");
  res.cookie("csrf", token, { sameSite: "strict", secure: true });
  res.json({ token });   // client sends it in a header
});

app.post("/orders", (req, res, next) => {
  const cookie = req.cookies.csrf;
  const header = req.get("x-csrf-token");

  if (!cookie || cookie !== header) {
    return res.status(403).json({ error: "csrf check failed" });
  }
  next();
});`,
      "A cross-site attacker cannot read the token to echo it back",
      "javascript"
    ),
    scenarios: [
      sc(
        "Cookie auth",
        "Sessions ride on cookies.",
        "CSRF protection is required for state changes."
      ),
      sc(
        "Bearer tokens",
        "APIs use Authorization headers.",
        "CSRF risk drops, but XSS and token storage still matter."
      ),
      sc(
        "Banking actions",
        "Transfers are high value.",
        "Use SameSite plus token plus origin checks."
      ),
    ],
    keyPoints: [
      "CSRF rides on automatic cookies",
      "SameSite plus token plus origin check",
      "Never mutate state on GET",
    ],
    tip:
      "Say 'CSRF is about state-changing requests, not reads'. Reads cannot be read cross-origin anyway.",
  },
  {
    topic: "XSS prevention",
    prompt: "What is XSS, and how do you prevent it?",
    summary:
      "XSS injects attacker script into pages other users view; prevent it with context-aware output encoding, a strict Content-Security-Policy, and treating all input as untrusted.",
    analogy:
      "A forged note slipped into a bulletin board: readers cannot tell it from a real notice, so the board must sanitise what it displays.",
    explanation: [
      "Stored, reflected and DOM-based XSS differ in delivery but share the cause: untrusted data reaching an execution context. Encode for HTML, attribute, URL or JavaScript context as appropriate.",
      "Prefer frameworks that auto-escape, avoid innerHTML, and add CSP with nonces to block inline script. HttpOnly cookies limit token theft but do not stop XSS itself.",
    ],
    example: ex(
      "Encode, then constrain with CSP",
      `// Vulnerable
element.innerHTML = "<p>" + comment + "</p>";

// Safe: text, not markup
element.textContent = comment;

// If HTML is required, sanitise with a maintained library:
// const clean = DOMPurify.sanitize(userHtml);

// CSP header: block inline and unknown scripts
res.setHeader(
  "Content-Security-Policy",
  "default-src 'self'; script-src 'self' 'nonce-" + nonce + "'; object-src 'none'"
);`,
      "textContent treats input as data; CSP blocks injected script",
      "javascript"
    ),
    scenarios: [
      sc(
        "Comments",
        "Users post text shown to others.",
        "Output encoding prevents stored XSS."
      ),
      sc(
        "Rich text",
        "Authors need limited HTML.",
        "Sanitise with an allowlist of tags and attributes."
      ),
      sc(
        "Token theft",
        "Script runs despite encoding.",
        "HttpOnly cookies and CSP reduce impact."
      ),
    ],
    keyPoints: [
      "Context-aware output encoding",
      "Avoid innerHTML; sanitise rich HTML",
      "CSP is defence in depth",
    ],
    tip:
      "Say 'encode at output, not input'. The same data may be safe in one context and dangerous in another.",
  },
  {
    topic: "SQL injection prevention",
    prompt: "How does SQL injection happen, and what fully prevents it?",
    summary:
      "SQL injection happens when user input is concatenated into a query; prevention is parameterised queries that keep data separate from SQL, plus least-privilege database users.",
    analogy:
      "A form where the value is written on a separate line: no matter what the user writes, it cannot become an instruction on the form.",
    explanation: [
      "Escaping is fragile and driver-specific. Parameterisation sends the query structure and values separately, so the database never parses input as SQL.",
      "Identifiers such as column names cannot be parameterised; allowlist them. Also avoid dynamic ORDER BY from raw input and keep database credentials minimal.",
    ],
    example: ex(
      "Parameterised query",
      `// Vulnerable: input becomes SQL
db.query("select * from users where email = '" + email + "'");

// Safe: values are bound, never parsed as SQL
db.query("select * from users where email = $1", [email]);

// Identifiers must be allowlisted, not parameterised
const COLUMNS = { email: "email", created: "created_at" };
const column = COLUMNS[req.query.sort] ?? "created_at";
db.query("select * from users order by " + column + " limit $1", [50]);`,
      "Binding keeps input as data even if it contains quotes or semicolons",
      "javascript"
    ),
    scenarios: [
      sc(
        "Login forms",
        "An attacker sends a quote in the email field.",
        "Binding blocks the classic auth bypass."
      ),
      sc(
        "Search",
        "A search box builds a LIKE query.",
        "Bind the pattern and escape wildcards separately."
      ),
      sc(
        "ORM use",
        "Raw fragments bypass the ORM.",
        "Use parameter binding even inside raw queries."
      ),
    ],
    keyPoints: [
      "Never concatenate input into SQL",
      "Parameterise values; allowlist identifiers",
      "Use least-privilege database accounts",
    ],
    tip:
      "Say 'parameterisation, not escaping'. Escaping is a fragile workaround; binding is the fix.",
  },
  {
    topic: "SSRF",
    prompt: "What is SSRF, and how do you prevent a server from being used to reach internal systems?",
    summary:
      "SSRF tricks a server into fetching an attacker-chosen URL, reaching internal services or cloud metadata; prevention is allowlisting destinations and blocking private address ranges.",
    analogy:
      "A concierge who will fetch anything you ask: a guest can send them into the staff-only corridor.",
    explanation: [
      "The server has network access the attacker lacks, including localhost, private ranges and metadata endpoints. Redirects and DNS rebinding can bypass naive checks.",
      "Prefer an allowlist of hosts and schemes. If URLs are unavoidable, resolve DNS first, reject private and link-local addresses, re-check after redirects, and isolate the fetcher.",
    ],
    example: ex(
      "Validate before fetching",
      `import { lookup } from "node:dns/promises";
import net from "node:net";

function isPrivate(ip) {
  return ip.startsWith("10.") || ip.startsWith("192.168.") ||
    /^172\\.(1[6-9]|2\\d|3[01])\\./.test(ip) ||
    ip === "127.0.0.1" || ip === "::1" || ip.startsWith("169.254.");
}

async function safeFetch(url) {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("scheme");
  if (!ALLOWED_HOSTS.has(parsed.hostname)) throw new Error("host");

  const { address } = await lookup(parsed.hostname);
  if (isPrivate(address)) throw new Error("private address");

  return fetch(parsed, { redirect: "manual" });   // re-check redirects
}`,
      "Resolve and check the actual address, not just the hostname",
      "javascript"
    ),
    scenarios: [
      sc(
        "Webhooks",
        "Users register callback URLs.",
        "Allowlist destinations or reject internal addresses."
      ),
      sc(
        "Image import",
        "A URL is fetched to create a thumbnail.",
        "A malicious URL targets cloud metadata credentials."
      ),
      sc(
        "PDF rendering",
        "A renderer loads remote assets.",
        "Run it in a network-isolated sandbox."
      ),
    ],
    keyPoints: [
      "Server-side fetches reach internal networks",
      "Allowlist hosts and schemes",
      "Block private ranges and re-check redirects",
    ],
    tip:
      "Mention cloud metadata at 169.254.169.254. It is the concrete reason SSRF is serious.",
  },
  {
    topic: "Input validation",
    prompt: "What are the principles of robust input validation?",
    summary:
      "Validate every external input at the boundary against an allowlist of expected shape, type, range and size; reject invalid data and normalise before use.",
    analogy:
      "A customs form with fixed fields: unknown items are refused, and each field must match the declared type.",
    explanation: [
      "Validation is not sanitisation. Prefer accepting known-good values over stripping known-bad ones, because blocklists always miss cases.",
      "Validate headers, query, params, cookies and file metadata too, not just bodies. Enforce sizes and depth limits to prevent resource exhaustion.",
    ],
    example: ex(
      "Allowlist schema at the edge",
      `import { z } from "zod";

const Query = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(["created", "updated"]).default("created"),
  q: z.string().max(200).optional(),
});

app.get("/search", (req, res) => {
  const parsed = Query.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: "invalid query" });
  return search(parsed.data, res);
});`,
      "Unknown shapes and out-of-range values never reach the service",
      "javascript"
    ),
    scenarios: [
      sc(
        "Public endpoints",
        "Anyone can send any payload.",
        "Schemas define exactly what is accepted."
      ),
      sc(
        "File uploads",
        "Metadata is attacker-controlled.",
        "Validate size, type and dimensions before processing."
      ),
      sc(
        "Downstream systems",
        "Input reaches a shell or query.",
        "Validation plus safe APIs prevents injection."
      ),
    ],
    keyPoints: [
      "Allowlist, do not blocklist",
      "Validate all input sources",
      "Reject with clear errors",
    ],
    tip:
      "Say 'validation is about shape; encoding is about context'. You need both.",
  },
  {
    topic: "Secrets management",
    prompt: "How should application secrets be stored and rotated?",
    summary:
      "Keep secrets out of source control, inject them at runtime from a secret manager or environment, scope them narrowly, rotate them, and never log them.",
    analogy:
      "A bank vault with individual safe-deposit boxes: each application gets only its box, access is audited, and keys are changed regularly.",
    explanation: [
      "Environment variables are a minimum, but they can leak through crashes and child processes. Managed secret stores add encryption, access control, audit and rotation.",
      "Use short-lived credentials where possible, such as workload identity or IAM roles. Scan repositories for committed secrets and rotate immediately if one leaks.",
    ],
    example: ex(
      "Load from a secret manager at startup",
      `import { SecretManagerServiceClient } from "@google-cloud/secret-manager";

async function loadSecrets() {
  const client = new SecretManagerServiceClient();
  const [version] = await client.accessSecretVersion({
    name: "projects/app/secrets/db-password/versions/latest",
  });

  return {
    dbPassword: version.payload.data.toString(),
  };
}

// Never: console.log(process.env) or commit .env files.
// Fail fast if a required secret is missing.`,
      "Secrets arrive at runtime, scoped to the workload",
      "javascript"
    ),
    scenarios: [
      sc(
        "Deployments",
        "Config differs per environment.",
        "Inject secrets per environment, never bake them into images."
      ),
      sc(
        "Incident",
        "A key appears in a public repo.",
        "Rotate immediately and scan history."
      ),
      sc(
        "Least privilege",
        "One service needs one credential.",
        "Each workload gets its own scoped secret."
      ),
    ],
    keyPoints: [
      "Never commit secrets or log them",
      "Inject at runtime from a secret store",
      "Rotate and scope narrowly",
    ],
    tip:
      "Mention short-lived credentials. Rotation is better when there is nothing long-lived to steal.",
  },
  {
    topic: "HTTPS and TLS",
    prompt: "How does TLS protect traffic, and what must a server configure?",
    summary:
      "TLS encrypts and authenticates a connection using certificates and a handshake; servers need a valid certificate chain, modern protocol versions and secure cipher suites.",
    analogy:
      "A sealed, tamper-evident courier envelope plus an ID check at the door: nobody in transit can read or alter the contents.",
    explanation: [
      "The handshake verifies the server's certificate against trusted roots, negotiates keys, and provides forward secrecy with ephemeral key exchange.",
      "Terminate TLS at a proxy or the app, redirect HTTP to HTTPS, enable HSTS, and keep certificates renewed automatically. Never disable verification in clients.",
    ],
    example: ex(
      "Secure headers and redirect",
      `import https from "node:https";
import { readFileSync } from "node:fs";

const options = {
  key: readFileSync("/etc/tls/key.pem"),
  cert: readFileSync("/etc/tls/cert.pem"),
  minVersion: "TLSv1.2",
};

https.createServer(options, app).listen(443);

// Behind a proxy, still enforce secure transport at the edge:
app.use((req, res, next) => {
  if (req.secure) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});`,
      "Encryption in transit plus HSTS prevents downgrade",
      "javascript"
    ),
    scenarios: [
      sc(
        "Public sites",
        "Users submit credentials.",
        "TLS prevents interception and tampering."
      ),
      sc(
        "Service-to-service",
        "Internal traffic crosses a network.",
        "mTLS authenticates both sides."
      ),
      sc(
        "Certificates",
        "A cert expires.",
        "Automate renewal and monitor expiry."
      ),
    ],
    keyPoints: [
      "TLS encrypts and authenticates",
      "Valid chain and modern versions",
      "HSTS and automatic renewal",
    ],
    tip:
      "Say 'TLS gives confidentiality, integrity and server authentication'. Those three words answer it.",
    diagram: flow("TLS handshake", [
      ["Client hello", "Offers versions and ciphers."],
      ["Server hello", "Chooses parameters, sends certificate."],
      ["Verify", "Client checks the chain and hostname."],
      ["Key exchange", "Both derive ephemeral session keys."],
      ["Encrypted", "Application data flows privately."],
    ]),
  },
];

export default lessons;
