/**
 * profileApi.js
 *
 * REST client for the /profiles collection served by json-server.
 * Every function resolves with parsed JSON or throws an Error enriched
 * with a numeric `status` property for HTTP-code-specific handling.
 */

const BASE_URL = "/api";

// ---------------------------------------------------------------------------
// fetchProfiles  –  GET /profiles
// ---------------------------------------------------------------------------

/** Fetch the full list of profiles. */
export async function fetchProfiles() {
  const res = await fetch(`${BASE_URL}/profiles`);
  if (!res.ok) {
    const err = new Error(`GET /profiles failed – ${res.statusText}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// fetchProfileById  –  GET /profiles/:id
// ---------------------------------------------------------------------------

/** Fetch a single profile by id. */
export async function fetchProfileById(id) {
  const res = await fetch(`${BASE_URL}/profiles/${id}`);
  if (!res.ok) {
    const err = new Error(`GET /profiles/${id} failed – ${res.statusText}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// checkUniqueness  –  validate username + email against existing profiles
// ---------------------------------------------------------------------------

/**
 * Queries the server for any profile whose username or email matches the
 * submitted values, excluding the profile being edited (if any).
 *
 * Throws a 409-shaped Error with a `field` property when a conflict is found
 * so the mutation's onError handler can route it straight to setError().
 *
 * @param {object} params
 * @param {string}      params.username   - submitted username
 * @param {string}      params.email      - submitted email
 * @param {number|null} params.excludeId  - id of the profile being edited
 *                                          (null for new profiles)
 */
export async function checkUniqueness({ username, email, excludeId }) {
  // json-server supports ?field=value query params for exact-match filtering
  const [usernameRes, emailRes] = await Promise.all([
    fetch(`${BASE_URL}/profiles?username=${encodeURIComponent(username)}`),
    fetch(`${BASE_URL}/profiles?email=${encodeURIComponent(email)}`),
  ]);

  if (!usernameRes.ok || !emailRes.ok) {
    // Can't verify – let the write proceed rather than block on a check failure
    return;
  }

  const [usernameMatches, emailMatches] = await Promise.all([
    usernameRes.json(),
    emailRes.json(),
  ]);

  // Filter out the profile currently being edited so a user can save
  // without changing their own username or email
  const takenByUsername = usernameMatches.filter((p) => p.id !== excludeId);
  const takenByEmail    = emailMatches.filter((p) => p.id !== excludeId);

  // Username takes priority in the error message; check it first
  if (takenByUsername.length > 0) {
    const err = new Error(
      `The username "${username}" is already taken. Please choose another.`
    );
    err.status = 409;
    err.field  = "username";
    throw err;
  }

  if (takenByEmail.length > 0) {
    const err = new Error(
      `The email "${email}" is already registered to another account.`
    );
    err.status = 409;
    err.field  = "email";
    throw err;
  }
}

// ---------------------------------------------------------------------------
// createProfile  –  POST /profiles
// ---------------------------------------------------------------------------

/**
 * Create a new profile.
 * json-server auto-assigns an id.
 *
 * @param {Omit<Profile, "id">} data
 * @returns {Promise<Profile>}
 */
export async function createProfile(data) {
  const res = await fetch(`${BASE_URL}/profiles`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = new Error(`POST /profiles failed – ${res.statusText}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// updateProfile  –  PUT /profiles/:id
// ---------------------------------------------------------------------------

/**
 * Replace a profile document with a full PUT.
 * The `id` field must be present in `data`.
 *
 * @param {Profile} data
 * @returns {Promise<Profile>}
 */
export async function updateProfile(data) {
  const res = await fetch(`${BASE_URL}/profiles/${data.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    let serverMessage = res.statusText;
    try {
      const body = await res.json();
      serverMessage = body.message ?? body.error ?? serverMessage;
    } catch { /* not JSON */ }
    const err = new Error(serverMessage);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// deleteProfile  –  DELETE /profiles/:id
// ---------------------------------------------------------------------------

/**
 * Delete a profile by id.
 *
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deleteProfile(id) {
  const res = await fetch(`${BASE_URL}/profiles/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = new Error(`DELETE /profiles/${id} failed – ${res.statusText}`);
    err.status = res.status;
    throw err;
  }
}
