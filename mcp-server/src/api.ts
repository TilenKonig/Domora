export type Api = (path: string, body?: unknown) => Promise<unknown>;

/** Calls the Domora API as the agent account, signing in through the existing Supabase login. */
export function createApi(env: NodeJS.ProcessEnv = process.env): Api {
  const base = (env.DOMORA_API_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");
  let token: string | undefined;

  async function json(url: string, init?: RequestInit) {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) }).catch(() => {
      throw new Error(`Strežnik ${new URL(url).host} ni dosegljiv.`);
    });
    return { res, data: await res.json().catch(() => null) };
  }

  async function login() {
    const { DOMORA_EMAIL: email, DOMORA_PASSWORD: password } = env;
    if (!email || !password)
      throw new Error("Nastavite DOMORA_EMAIL in DOMORA_PASSWORD v mcp-server/.env.");
    const config = await json(`${base}/api/auth/config`);
    if (!config.res.ok) throw new Error("Nastavitev prijave ni mogoče prebrati.");
    const { url, key } = config.data as { url: string; key: string };
    const session = await json(`${url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!session.res.ok) throw new Error("Prijava računa agenta ni uspela.");
    token = (session.data as { access_token: string }).access_token;
  }

  return async function api(path, body) {
    const call = () =>
      json(`${base}/api${path}`, {
        method: body === undefined ? "GET" : "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    if (!token) await login();
    let { res, data } = await call();
    if (res.status === 401) {
      // The session expired; 401 means nothing was executed, so retrying a write is safe.
      await login();
      ({ res, data } = await call());
    }
    if (!res.ok)
      throw new Error((data as { message?: string } | null)?.message || `Napaka API (${res.status}).`);
    return data;
  };
}
