import type { APIRoute } from "astro";
import { profiles } from "../../lib/mongodb";
import { getSession } from "../../lib/auth";

export const prerender = false;

// GET /api/me → { name, color } del perfil con sesión iniciada, o 401
export const GET: APIRoute = async ({ cookies }) => {
    const name = getSession(cookies);
    if (!name) return Response.json({ error: "Not logged in" }, { status: 401 });

    const profile = await profiles.findOne({ name }, { projection: { name: 1, color: 1 } });
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 401 });

    return Response.json({ name: profile.name, color: profile.color });
};
