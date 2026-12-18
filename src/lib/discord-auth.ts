export const DISCORD_CLIENT_ID = "1535822114928599101";

const SESSION_KEY = "veqyn_discord_user";
const REDIRECT_KEY = "veqyn_post_login_redirect";

export type DiscordUser = {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
};

export function getDiscordUser(): DiscordUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as DiscordUser) : null;
  } catch {
    return null;
  }
}

export function setDiscordUser(user: DiscordUser) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearDiscordUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}

/** Remember where the user wanted to go before being sent to Discord. */
export function setPostLoginRedirect(path: string) {
  if (typeof window === "undefined") return;
  // Only same-origin relative paths are allowed.
  if (!path.startsWith("/") || path.startsWith("//")) return;
  window.sessionStorage.setItem(REDIRECT_KEY, path);
}

export function takePostLoginRedirect(): string | null {
  if (typeof window === "undefined") return null;
  const path = window.sessionStorage.getItem(REDIRECT_KEY);
  window.sessionStorage.removeItem(REDIRECT_KEY);
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}

export function buildDiscordAuthUrl(): string {
  const redirectUri = `${window.location.origin}/callback`;
  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    response_type: "code",
    scope: "identify",
    redirect_uri: redirectUri,
  });
  return `https://discord.com/oauth2/authorize?${params.toString()}`;
}

/** Sends the browser to Discord login, remembering the current destination. */
export function redirectToDiscordLogin(from?: string) {
  if (typeof window === "undefined") return;
  setPostLoginRedirect(from ?? window.location.pathname + window.location.search);
  window.location.href = buildDiscordAuthUrl();
}
