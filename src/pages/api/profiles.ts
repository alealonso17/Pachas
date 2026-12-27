import type { APIRoute } from "astro";
import { profiles } from "../../lib/mongodb";
import { getSession } from "../../lib/auth";

export const prerender = false;

// GET /api/profiles → solo tu propio perfil (nombre y color).
// Antes devolvía todos los perfiles enteros; ahora que hay passkeys, eso no debe salir.
export const GET: APIRoute = async ({ cookies }) => {
    const name = getSession(cookies);
    const profile = await profiles.findOne({ name }, { projection: { _id: 0, name: 1, color: 1 } });
    return Response.json(profile ? [profile] : []);
};
