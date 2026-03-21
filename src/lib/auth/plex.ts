import { getConfig } from "@/lib/config";

const PLEX_API = "https://plex.tv/api/v2";
const PLEX_AUTH_URL = "https://app.plex.tv/auth";

const PLEX_HEADERS = {
  Accept: "application/json",
  "X-Plex-Product": "Plex Wrapped",
  "X-Plex-Version": "1.0.0",
  "X-Plex-Platform": "Web",
  "X-Plex-Device": "Browser",
  "X-Plex-Device-Name": "Plex Wrapped",
};

export interface PlexPin {
  id: number;
  code: string;
  authToken: string | null;
  expiresAt: string;
}

export interface PlexUser {
  id: number;
  uuid: string;
  username: string;
  email: string;
  friendlyName: string;
  thumb: string;
  authToken: string;
}

/** Request a new PIN from Plex. Returns pin ID, code, and the auth URL to redirect to. */
export async function requestPin(
  clientId: string
): Promise<{ pinId: number; code: string; authUrl: string }> {
  const config = await getConfig();

  const res = await fetch(`${PLEX_API}/pins`, {
    method: "POST",
    headers: {
      ...PLEX_HEADERS,
      "X-Plex-Client-Identifier": clientId,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "strong=true",
  });

  if (!res.ok) {
    throw new Error(`Plex PIN request failed: ${res.status}`);
  }

  const pin: PlexPin = await res.json();
  const forwardUrl = encodeURIComponent(`${config.appUrl}/callback`);
  const authUrl = `${PLEX_AUTH_URL}#?clientID=${encodeURIComponent(clientId)}&code=${pin.code}&forwardUrl=${forwardUrl}`;

  return { pinId: pin.id, code: pin.code, authUrl };
}

/** Poll Plex to check if the user has approved the PIN. Returns authToken if approved, null if still pending. */
export async function pollPin(
  pinId: number,
  clientId: string
): Promise<string | null> {
  const res = await fetch(`${PLEX_API}/pins/${pinId}`, {
    headers: {
      ...PLEX_HEADERS,
      "X-Plex-Client-Identifier": clientId,
    },
  });

  if (!res.ok) {
    throw new Error(`Plex PIN poll failed: ${res.status}`);
  }

  const pin: PlexPin = await res.json();
  return pin.authToken ?? null;
}

/** Fetch the Plex user profile using their auth token. */
export async function getPlexUser(
  authToken: string,
  clientId: string
): Promise<PlexUser> {
  const res = await fetch(`${PLEX_API}/user`, {
    headers: {
      ...PLEX_HEADERS,
      "X-Plex-Client-Identifier": clientId,
      "X-Plex-Token": authToken,
    },
  });

  if (!res.ok) {
    throw new Error(`Plex user fetch failed: ${res.status}`);
  }

  return res.json();
}
