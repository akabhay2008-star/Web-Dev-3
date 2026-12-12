/**
 * Parses a raw HTTP Cookie header into key/value pairs without external packages.
 * @param {string | undefined} cookieHeader
 * @returns {Record<string, string>}
 */
function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') {
    return cookies;
  }

  for (const pair of cookieHeader.split(';')) {
    const separatorIndex = pair.indexOf('=');
    if (separatorIndex === -1) continue;

    const key = pair.slice(0, separatorIndex).trim();
    const rawValue = pair.slice(separatorIndex + 1).trim();
    if (!key) continue;

    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }

  return cookies;
}

/**
 * Extracts a JWT from Authorization Bearer headers, Socket.IO auth payload, or cookies.
 * @param {{ headers?: Record<string, string>, auth?: { token?: string } }} source
 * @returns {string | null}
 */
function extractToken(source) {
  if (source?.auth?.token && typeof source.auth.token === 'string') {
    const raw = source.auth.token.trim();
    if (raw.toLowerCase().startsWith('bearer ')) {
      return raw.slice(7).trim() || null;
    }
    return raw || null;
  }

  const authHeader = source?.headers?.authorization || source?.headers?.Authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const cookies = parseCookies(source?.headers?.cookie);
  return cookies.token || null;
}

module.exports = {
  parseCookies,
  extractToken,
};
