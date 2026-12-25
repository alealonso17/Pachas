import type { APIRoute } from "astro";
import { profiles } from "../../../../lib/mongodb";
import { slugify } from "../../../../utils/slugify";

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
    const profile = await profiles.findOne({ name: params.name });

    if (!profile) {
        return Response.json({ error: "Profile not found" }, { status: 404 });
    }

    return Response.json(profile.trips);
};

// POST /api/profiles/Alex/trips
// body: { name, from: "2027-01-10", to: "2027-01-14", currency: "eur", people: [{ name, color }] }
export const POST: APIRoute = async ({ params, request }) => {
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const people = Array.isArray(body.people) ? body.people : [];
    if (!name || !body.from || !body.to || !body.currency || people.length < 2) {
        return Response.json({ error: "name, from, to, currency and at least 2 people are required" }, { status: 400 });
    }
    if (new Date(body.from) > new Date(body.to)) {
        return Response.json({ error: "The end date can't be before the start date" }, { status: 400 });
    }

    const profile = await profiles.findOne({ name: params.name });
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });

    // slug único dentro de este perfil: "trip-to-bangor", "trip-to-bangor-2", ...
    const base = slugify(name) || "trip";
    const taken = new Set(profile.trips.map((t: any) => t.slug));
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

    const trip = {
        name,
        slug,
        currency: String(body.currency),
        from: new Date(body.from),
        to: new Date(body.to),
        ongoing: true,
        settled: false,
        people: people.map((p: any) => ({ name: String(p.name).trim(), color: String(p.color) })),
        expenses: [],
        settlements: [],
    };

    await profiles.updateOne({ name: params.name }, { $push: { trips: trip } });
    return Response.json(trip, { status: 201 });
};
