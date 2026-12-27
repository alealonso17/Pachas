import type { APIRoute } from "astro";
import { profiles } from "../../lib/mongodb";
import { checkPasskey, setSession } from "../../lib/auth";

export const prerender = false;

// POST /api/login   body: { passkey }
// No hay usuario: la passkey sola dice quién eres.
export const POST: APIRoute = async ({ request, cookies }) => {
    const { passkey } = await request.json().catch(() => ({}));
    if (!passkey || typeof passkey !== "string") {
        return Response.json({ error: "Enter your passkey" }, { status: 400 });
    }

    const all = await profiles.find({}, { projection: { name: 1, color: 1, passkey: 1 } }).toArray();
    const profile = all.find((p: any) => checkPasskey(passkey, p.passkey));

    if (!profile) {
        await new Promise((r) => setTimeout(r, 500)); // frena a quien intente adivinar
        return Response.json({ error: "That passkey doesn't match any profile" }, { status: 401 });
    }

    setSession(cookies, profile.name);
    return Response.json({ name: profile.name, color: profile.color });
};
