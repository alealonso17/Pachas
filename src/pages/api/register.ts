import type { APIRoute } from "astro";
import { profiles } from "../../lib/mongodb";
import { checkPasskey, hashPasskey, setSession } from "../../lib/auth";

export const prerender = false;

const COLORS = ["#2E1065", "#431407", "#172554", "#022C22", "#500724"];

// POST /api/register   body: { name, passkey, color }
export const POST: APIRoute = async ({ request, cookies }) => {
    const body = await request.json().catch(() => ({}));
    const name = String(body.name ?? "").trim();
    const passkey = String(body.passkey ?? "");
    const color = String(body.color ?? "").toUpperCase();

    if (!/^[\p{L}\p{N} .'-]{1,20}$/u.test(name)) {
        return Response.json({ error: "Use a name of up to 20 letters or numbers" }, { status: 400 });
    }
    if (passkey.length < 6) {
        return Response.json({ error: "The passkey needs at least 6 characters" }, { status: 400 });
    }
    if (!COLORS.includes(color)) {
        return Response.json({ error: "Pick one of the colours" }, { status: 400 });
    }

    const all = await profiles.find({}, { projection: { name: 1, passkey: 1 } }).toArray();
    if (all.some((p: any) => p.name.toLowerCase() === name.toLowerCase())) {
        return Response.json({ error: `There's already a profile called ${name}` }, { status: 409 });
    }
    // como solo se entra con la passkey, no pueden repetirse
    if (all.some((p: any) => checkPasskey(passkey, p.passkey))) {
        return Response.json({ error: "That passkey is already taken. Try another one" }, { status: 409 });
    }

    await profiles.insertOne({ name, color, passkey: hashPasskey(passkey), trips: [] } as any);

    setSession(cookies, name);
    return Response.json({ name, color }, { status: 201 });
};
