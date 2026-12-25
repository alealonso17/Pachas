import type { APIRoute } from "astro";
import { profiles } from "../../../../../../lib/mongodb";
import { settleUp } from "../../../../../../utils/settleUp";

export const prerender = false;

// POST /api/profiles/Alex/trips/christmas-in-edinburgh/expenses
// body: { name: "Fish and chips", paidBy: "Maddie", date: "2026-12-25", total: 2450 }  (total en céntimos)
export const POST: APIRoute = async ({ params, request }) => {
    const body = await request.json();

    if (!body.name || !body.paidBy || !body.date || !Number.isInteger(body.total) || body.total <= 0) {
        return Response.json({ error: "name, paidBy, date and total (integer cents) are required" }, { status: 400 });
    }

    const expense = {
        id: crypto.randomUUID(), // identificador único, para poder borrarlo después
        name: String(body.name),
        paidBy: String(body.paidBy),
        date: new Date(body.date),
        total: body.total,
    };

    // un viaje terminado ya no admite gastos nuevos (pero sí pagos de "Settle up")
    const profile = await profiles.findOne({ name: params.name });
    const trip: any = profile?.trips.find((t: any) => t.slug === params.slug);
    if (!trip) return Response.json({ error: "Trip not found" }, { status: 404 });
    if (!trip.ongoing) return Response.json({ error: "This trip has ended. You can't add expenses." }, { status: 409 });

    const result = await profiles.updateOne(
        { name: params.name },
        { $push: { "trips.$[t].expenses": expense }, $set: { "trips.$[t].settled": false } },
        { arrayFilters: [{ "t.slug": params.slug }] } // "t" = el viaje con ese slug
    );

    if (result.modifiedCount === 0) return Response.json({ error: "Trip not found" }, { status: 404 });
    return Response.json(expense, { status: 201 });
};


// DELETE /api/profiles/Alex/trips/christmas-in-edinburgh/expenses
// body: { id } — o, para gastos antiguos sin id: { name, paidBy, date, total }
export const DELETE: APIRoute = async ({ params, request }) => {
    const body = await request.json();

    const profile = await profiles.findOne({ name: params.name });
    const trip: any = profile?.trips.find((t: any) => t.slug === params.slug);
    if (!trip) return Response.json({ error: "Trip not found" }, { status: 404 });
    if (!trip.ongoing) return Response.json({ error: "This trip has ended. You can't delete expenses." }, { status: 409 });

    // qué gasto quitar: por id, o comparando todos sus campos si es antiguo
    const match = body.id
        ? { id: body.id }
        : { name: body.name, paidBy: body.paidBy, total: body.total, date: new Date(body.date) };

    const result = await profiles.updateOne(
        { name: params.name },
        { $pull: { "trips.$[t].expenses": match } },
        { arrayFilters: [{ "t.slug": params.slug }] }
    );
    if (result.modifiedCount === 0) return Response.json({ error: "Expense not found" }, { status: 404 });

    // el balance ha cambiado: ¿sigue saldado?
    const updated = await profiles.findOne({ name: params.name });
    const t: any = updated?.trips.find((x: any) => x.slug === params.slug);
    const { transfers } = settleUp(t.people.map((p: any) => p.name), t.expenses, t.settlements ?? []);
    await profiles.updateOne(
        { name: params.name },
        { $set: { "trips.$[t].settled": transfers.length === 0 } },
        { arrayFilters: [{ "t.slug": params.slug }] }
    );

    return Response.json({ ok: true });
};
