import type { APIRoute } from "astro";
import { profiles } from "../../../../../../lib/mongodb";
import { settleUp } from "../../../../../../utils/settleUp";

export const prerender = false;

// POST /api/profiles/Alex/trips/christmas-in-edinburgh/settlements
// body: { from: "Maddie", to: "Alex", amount: 2350, partial: false }  (amount en céntimos)
export const POST: APIRoute = async ({ params, request }) => {
    const body = await request.json();

    if (!body.from || !body.to || !Number.isInteger(body.amount) || body.amount <= 0) {
        return Response.json({ error: "from, to and amount (integer cents) are required" }, { status: 400 });
    }

    // no se puede pagar más de lo que se debe
    const before = await profiles.findOne({ name: params.name });
    const current: any = before?.trips.find((t: any) => t.slug === params.slug);
    if (!current) return Response.json({ error: "Trip not found" }, { status: 404 });
    const debt = settleUp(current.people.map((p: any) => p.name), current.expenses, current.settlements ?? [])
        .transfers.find((t) => t.from === body.from && t.to === body.to);
    if (!debt) return Response.json({ error: `${body.from} doesn't owe ${body.to} anything` }, { status: 400 });
    if (body.amount > debt.amount) return Response.json({ error: "That's more than what's owed" }, { status: 400 });

    const settlement = {
        from: String(body.from),
        to: String(body.to),
        amount: body.amount,
        partial: body.amount < debt.amount, // si no cubre toda la deuda, es un pago parcial
        date: new Date(),
    };

    // 1. guardar el pago
    const result = await profiles.updateOne(
        { name: params.name },
        { $push: { "trips.$[t].settlements": settlement } },
        { arrayFilters: [{ "t.slug": params.slug }] }
    );
    if (result.modifiedCount === 0) return Response.json({ error: "Trip not found" }, { status: 404 });

    // 2. si ya nadie debe nada, se marca como saldado (no lo termina: si sigue en curso, se pueden añadir más gastos)
    const profile = await profiles.findOne({ name: params.name });
    const trip: any = profile?.trips.find((t: any) => t.slug === params.slug);
    const names = trip.people.map((p: any) => p.name);
    const { transfers } = settleUp(names, trip.expenses, trip.settlements ?? []);
    const allSettled = transfers.length === 0;

    if (allSettled) {
        await profiles.updateOne(
            { name: params.name },
            { $set: { "trips.$[t].settled": true } },
            { arrayFilters: [{ "t.slug": params.slug }] }
        );
    }

    return Response.json({ settlement, allSettled }, { status: 201 });
};
