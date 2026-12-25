import type { APIRoute } from "astro";
import { profiles } from "../../../../../lib/mongodb";

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
    const profile = await profiles.findOne({ name: params.name });
    const trip = profile?.trips.find((t: any) => t.slug === params.slug);
    if (!trip) return Response.json({ error: "Trip not found" }, { status: 404 });
    return Response.json(trip);
};

// PATCH /api/profiles/Alex/trips/christmas-in-edinburgh   body: { ongoing: false }
// Termina el viaje: pasa a "Past trips" y ya no admite gastos (sí pagos de "Settle up")
export const PATCH: APIRoute = async ({ params, request }) => {
    const body = await request.json();
    if (body.ongoing !== false) {
        return Response.json({ error: "Only { ongoing: false } is supported" }, { status: 400 });
    }

    const result = await profiles.updateOne(
        { name: params.name },
        { $set: { "trips.$[t].ongoing": false } },
        { arrayFilters: [{ "t.slug": params.slug }] }
    );
    if (result.matchedCount === 0) return Response.json({ error: "Trip not found" }, { status: 404 });

    return Response.json({ ok: true });
};


// DELETE /api/profiles/Alex/trips/christmas-in-edinburgh
// Borra el viaje entero. Solo se permite si ya está terminado.
export const DELETE: APIRoute = async ({ params }) => {
    const profile = await profiles.findOne({ name: params.name });
    const trip: any = profile?.trips.find((t: any) => t.slug === params.slug);
    if (!trip) return Response.json({ error: "Trip not found" }, { status: 404 });
    if (trip.ongoing) return Response.json({ error: "End the trip before deleting it" }, { status: 409 });

    await profiles.updateOne({ name: params.name }, { $pull: { trips: { slug: params.slug } } });
    return Response.json({ ok: true });
};
