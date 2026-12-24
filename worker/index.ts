import {
  isValidSettings,
  isValidState,
} from "../src/repository/inventory-repository";

interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement;
  first: <T = unknown>() => Promise<T | null>;
  run: () => Promise<unknown>;
}

interface D1DatabaseLike {
  prepare: (query: string) => D1PreparedStatement;
}

interface WorkerEnv {
  DB: D1DatabaseLike;
}

interface StoreRow {
  payload: string;
  updated_at: string;
}

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

const jsonResponse = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });

const ensureTable = async (db: D1DatabaseLike): Promise<void> => {
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS inventory_store (key TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT NOT NULL)"
    )
    .run();
};

const handleGetSync = async (db: D1DatabaseLike): Promise<Response> => {
  const stateRow = await db
    .prepare("SELECT payload, updated_at FROM inventory_store WHERE key = ?")
    .bind("state")
    .first<StoreRow>();

  const settingsRow = await db
    .prepare("SELECT payload, updated_at FROM inventory_store WHERE key = ?")
    .bind("settings")
    .first<StoreRow>();

  const state = stateRow ? JSON.parse(stateRow.payload) : null;
  const settings = settingsRow ? JSON.parse(settingsRow.payload) : null;
  const updatedAt =
    [stateRow?.updated_at, settingsRow?.updated_at]
      .filter((v): v is string => typeof v === "string")
      .sort()
      .at(-1) ?? null;

  return jsonResponse({ state, settings, updatedAt });
};

const handlePutSync = async (
  request: Request,
  db: D1DatabaseLike
): Promise<Response> => {
  const body = (await request.json()) as {
    pengaturan?: unknown;
    settings?: unknown;
    state?: unknown;
  };

  const statePayload = body.state;
  const settingsPayload = body.settings ?? body.pengaturan;

  if (statePayload !== undefined && !isValidState(statePayload)) {
    return jsonResponse(
      {
        error:
          "Payload state tidak valid (cek stok negatif, angka tidak valid, atau URL gambar).",
      },
      400
    );
  }

  if (settingsPayload !== undefined && !isValidSettings(settingsPayload)) {
    return jsonResponse({ error: "Payload pengaturan tidak valid." }, 400);
  }

  const now = new Date().toISOString();

  if (statePayload !== undefined) {
    await db
      .prepare(
        "INSERT OR REPLACE INTO inventory_store (key, payload, updated_at) VALUES (?, ?, ?)"
      )
      .bind("state", JSON.stringify(statePayload), now)
      .run();
  }

  if (settingsPayload !== undefined) {
    await db
      .prepare(
        "INSERT OR REPLACE INTO inventory_store (key, payload, updated_at) VALUES (?, ?, ?)"
      )
      .bind("settings", JSON.stringify(settingsPayload), now)
      .run();
  }

  return jsonResponse({ ok: true, updatedAt: now });
};

const handleSyncRoute = async (
  request: Request,
  db: D1DatabaseLike
): Promise<Response> => {
  try {
    await ensureTable(db);
    if (request.method === "GET") {
      return await handleGetSync(db);
    }
    if (request.method === "PUT") {
      return await handlePutSync(request, db);
    }
    return jsonResponse({ error: "Method not allowed" }, 405);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan server.";
    return jsonResponse({ error: message }, 500);
  }
};

export default {
  fetch(request: Request, env: WorkerEnv): Promise<Response> | Response {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return jsonResponse({ ok: true, storage: "cloudflare-d1" });
    }
    if (url.pathname === "/api/sync") {
      return handleSyncRoute(request, env.DB);
    }
    return jsonResponse({ error: "Not found" }, 404);
  },
};
