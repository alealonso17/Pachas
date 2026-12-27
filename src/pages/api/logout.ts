import type { APIRoute } from "astro";
import { clearSession } from "../../lib/auth";

export const prerender = false;

// POST /api/logout
export const POST: APIRoute = async ({ cookies }) => {
    clearSession(cookies);
    return Response.json({ ok: true });
};
