import MoneySpentCard from "../components/dataViaje/MoneySpentCard"
import BackButton from "../components/BackButton";
import BalanceCard from "../components/dataViaje/balanceCard";
import ExpenseCard from "../components/dataViaje/ExpenseCard";
import { FaPlus } from "react-icons/fa6";
import { useState, useEffect } from "react";
import AddExpenseSheet, { type NewExpense } from "../components/addExpenses/AddExpenseSheet";
import { useParams, useNavigate } from "react-router";
import type { Trip } from "./Viajes";
import { formatDateRange } from "../utils/formatDateRange";
import currencies from "../utils/currencies";
import { useAuth } from "../components/auth/RequireAuth";
import { settleUp } from "../utils/settleUp";
import SettleUpSheet from "../components/dataViaje/SettleUpSheet";
import SettlementCard from "../components/dataViaje/SettlementCard";
import DeleteExpenseSheet from "../components/dataViaje/DeleteExpenseSheet";
import EndTripSheet from "../components/dataViaje/EndTripSheet";
import DeleteTripSheet from "../components/dataViaje/DeleteTripSheet";

// En Mongo cada persona tiene un color oscuro (ej. "#2E1065").
// Aquí sacamos de él todas las clases de Tailwind que usan las tarjetas.
const palette: Record<string, { cardBg: string; text: string; light: string; dark: string }> = {
    "#2E1065": { cardBg: "bg-[#2E1065]/50", text: "text-[#C4B5FD]", light: "bg-[#C4B5FD]", dark: "bg-[#2E1065]" }, // violeta
    "#431407": { cardBg: "bg-[#431407]/50", text: "text-[#FDBA74]", light: "bg-[#FDBA74]", dark: "bg-[#431407]" }, // naranja
    "#172554": { cardBg: "bg-[#172554]/50", text: "text-[#93C5FD]", light: "bg-[#93C5FD]", dark: "bg-[#172554]" }, // azul
    "#022C22": { cardBg: "bg-[#022C22]/50", text: "text-[#6EE7B7]", light: "bg-[#6EE7B7]", dark: "bg-[#022C22]" }, // verde
    "#500724": { cardBg: "bg-[#500724]/50", text: "text-[#F9A8D4]", light: "bg-[#F9A8D4]", dark: "bg-[#500724]" }, // rosa
};
// si el color no está en la paleta (o está mal escrito), violeta
const colorsOf = (hex?: string) => palette[(hex ?? "").toUpperCase()] ?? palette["#2E1065"];

// "2026-12-24" o "2026-12-24T00:00:00.000Z" → "Today", "Yesterday" o "15 Dec"
function dateLabel(iso: string) {
    const day = new Date(iso.length === 10 ? iso + "T00:00" : iso);
    day.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.round((today.getTime() - day.getTime()) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    return day.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default function DataViaje() {
    const { id } = useParams();
    const [trip, setTrip] = useState<Trip>();
    const [sheetOpen, setSheetOpen] = useState(false);
    const [settling, setSettling] = useState<{ from: string; to: string; amount: number } | null>(null);
    const [error, setError] = useState("");
    const [notFound, setNotFound] = useState(false);
    const [endingTrip, setEndingTrip] = useState(false);
    const [deletingTrip, setDeletingTrip] = useState(false);
    const navigate = useNavigate();
    const [deleting, setDeleting] = useState<Trip["expenses"][number] | null>(null);

    const { user } = useAuth();
    const profileName = user.name;
    const tripUrl = `/api/profiles/${profileName}/trips/${id}`;

    // pedir el viaje a la API (al entrar y después de guardar algo)
    const loadTrip = () =>
        fetch(tripUrl)
            .then((res) => {
                if (!res.ok) throw new Error();
                return res.json();
            })
            .then((data) => setTrip(data))
            .catch(() => setNotFound(true));

    useEffect(() => {
        loadTrip();
    }, [id]);

    if (notFound) return (
        <main className="flex flex-col gap-4 p-5">
            <BackButton href="/" />
            <p className="text-xl font-bold text-white">Trip not found</p>
            <p className="text-[#A8A29E]">This trip doesn't exist for the profile you're using.</p>
        </main>
    );
    if (!trip) return <main className="p-5 text-[#A8A29E]">Loading…</main>;

    // ---- todo lo que se calcula a partir del viaje ----
    const symbol = currencies[trip.currency] ?? "€";
    const money = (cents: number) => `${symbol}${(cents / 100).toFixed(2)}`;

    const names = trip.people.map((p) => p.name);
    const colorFor = (name: string) => colorsOf(trip.people.find((p) => p.name === name)?.color);

    const paidBy = (name: string) =>
        trip.expenses.filter((e) => e.paidBy === name).reduce((sum, e) => sum + e.total, 0);

    const { total, share, transfers } = settleUp(names, trip.expenses, trip.settlements ?? []);

    // gastos más recientes primero
    // Gastos y pagos ("Settle up") juntos, los más recientes primero
    const transactions = [
        ...trip.expenses.map((e) => ({ type: "expense" as const, date: e.date, expense: e })),
        ...(trip.settlements ?? []).map((s) => ({ type: "settlement" as const, date: s.date, settlement: s })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // para la hoja de "New expense"
    const sheetPeople = trip.people.map((p) => {
        const c = colorsOf(p.color);
        return { name: p.name, color: { light: c.light, dark: c.dark, text: c.text } };
    });

    // Guarda el gasto en Mongo y vuelve a cargar el viaje
    const addExpense = async (expense: NewExpense) => {
        setError("");
        const res = await fetch(`${tripUrl}/expenses`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: expense.concept,
                paidBy: expense.paidBy,
                date: expense.date,
                total: Math.round(expense.amount * 100), // a céntimos
            }),
        });
        if (!res.ok) return setError("Couldn't save the expense. Try again.");
        await loadTrip();
    };

    // Termina el viaje (ongoing: false) y vuelve a cargarlo
    const endTrip = async () => {
        setError("");
        const res = await fetch(tripUrl, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ongoing: false }),
        });
        if (!res.ok) return setError("Couldn't end the trip. Try again.");
        await loadTrip();
    };

    // Borra el viaje entero y vuelve al inicio
    const deleteTrip = async () => {
        setError("");
        const res = await fetch(tripUrl, { method: "DELETE" });
        if (!res.ok) {
            setDeletingTrip(false);
            return setError("Couldn't delete the trip. Try again.");
        }
        navigate("/");
    };

    // Borra el gasto en Mongo y vuelve a cargar el viaje
    const deleteExpense = async () => {
        if (!deleting) return;
        setError("");
        const res = await fetch(`${tripUrl}/expenses`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            // los gastos nuevos tienen id; los antiguos se buscan por sus datos
            body: JSON.stringify(deleting.id ? { id: deleting.id } : deleting),
        });
        if (!res.ok) return setError("Couldn't delete the expense. Try again.");
        await loadTrip();
    };

    // Guarda el pago de "Settle up" en Mongo y vuelve a cargar el viaje
    // amount: lo que se paga (en céntimos); puede ser menos que la deuda (pago parcial)
    const confirmSettlement = async (amount: number) => {
        if (!settling) return;
        setError("");
        const res = await fetch(`${tripUrl}/settlements`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ from: settling.from, to: settling.to, amount }),
        });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            return setError(data.error ?? "Couldn't save the payment. Try again.");
        }
        await loadTrip();
    };

    return (
        <main className="flex flex-col p-5 gap-5">
            <BackButton />
            <header className="flex flex-col gap-1">
                <h1 className="text-3xl text-white font-bold">{trip.name}</h1>
                <p className="text-[#A8A29E]">
                    {formatDateRange(trip.from, trip.to)} · {new Intl.ListFormat("en-GB").format(names)}
                </p>
            </header>

            {error && <p role="alert" className="rounded-2xl bg-red-950/60 px-4 py-3 text-sm text-red-200">{error}</p>}

            <section className="grid grid-cols-2 gap-3">
                {trip.people.map((person) => {
                    const c = colorsOf(person.color);
                    return (
                        <MoneySpentCard
                            key={person.name}
                            name={person.name}
                            amount={money(paidBy(person.name))}
                            bgColor={c.cardBg}
                            textColor={c.text}
                            iconBg={c.light}
                            iconText="text-[#1C1917]"
                        />
                    );
                })}
            </section>

            {transfers.length === 0 ? (
                <section className="rounded-3xl border border-[#292524] bg-[#1C1917] p-5">
                    <p className="text-sm font-bold tracking-wider text-[#A8A29E]">BALANCE</p>
                    <p className="mt-2 text-xl font-bold text-white">All settled up</p>
                    <p className="text-sm text-[#A8A29E]">Total {money(total)} · {money(share)} per person</p>
                </section>
            ) : (
                transfers.map((t, index) => (
                    <BalanceCard
                        key={`${t.from}-${t.to}`}
                        from={t.from}
                        to={t.to}
                        amount={money(t.amount)}
                        total={index === 0 ? money(total) : undefined}
                        perPerson={index === 0 ? money(share) : undefined}
                        fromColor={{ text: colorFor(t.from).text, iconBg: colorFor(t.from).light, iconText: "text-[#1C1917]" }}
                        toColor={{ text: colorFor(t.to).text, iconBg: colorFor(t.to).light, iconText: "text-[#1C1917]" }}
                        onSettle={() => setSettling(t)}
                    />
                ))
            )}

            <section className="flex flex-col gap-4">
                <div className="flex justify-between px-1 items-center w-full">
                    <p className="text-xl text-white font-bold">Transactions</p>
                    {trip.ongoing ? (
                        <button type="button" onClick={() => setSheetOpen(true)} aria-label="Add expense" className="size-10 flex bg-white rounded-full justify-center items-center">
                            <FaPlus aria-hidden />
                        </button>
                    ) : (
                        <span className="rounded-full bg-[#292524] px-3 py-1.5 text-xs font-bold tracking-wider text-[#A8A29E]">TRIP ENDED</span>
                    )}
                </div>
                {transactions.length === 0 ? (
                    <p className="px-1 text-[#A8A29E]">{trip.ongoing ? "No expenses yet. Tap + to add the first one." : "This trip has no expenses."}</p>
                ) : (
                    <ul className="flex flex-col bg-[#1C1917] rounded-2xl border border-white/10">
                        {transactions.map((item, index) =>
                            item.type === "expense" ? (
                                <ExpenseCard
                                    key={index}
                                    concept={item.expense.name}
                                    paidBy={item.expense.paidBy}
                                    amount={money(item.expense.total)}
                                    date={dateLabel(item.expense.date)}
                                    color={{ avatarBg: colorFor(item.expense.paidBy).dark, text: colorFor(item.expense.paidBy).text }}
                                    onClick={trip.ongoing ? () => setDeleting(item.expense) : undefined}
                                />
                            ) : (
                                <SettlementCard
                                    key={index}
                                    from={item.settlement.from}
                                    to={item.settlement.to}
                                    amount={money(item.settlement.amount)}
                                    date={dateLabel(item.settlement.date)}
                                    partial={!!item.settlement.partial}
                                    fromText={colorFor(item.settlement.from).text}
                                    toText={colorFor(item.settlement.to).text}
                                />
                            )
                        )}
                    </ul>
                )}
            </section>

            <AddExpenseSheet
                open={sheetOpen}
                onClose={() => setSheetOpen(false)}
                onSave={addExpense}
                people={sheetPeople}
            />

            {trip.ongoing && (
                <button
                    type="button"
                    onClick={() => setEndingTrip(true)}
                    className="mt-2 h-14 rounded-2xl border border-white/10 bg-[#1C1917] font-bold text-[#A8A29E] active:bg-[#292524]"
                >
                    End trip
                </button>
            )}

            {!trip.ongoing && (
                <button
                    type="button"
                    onClick={() => setDeletingTrip(true)}
                    className="mt-2 h-14 rounded-2xl border border-red-400/30 bg-[#1C1917] font-bold text-red-300 active:bg-red-950/40"
                >
                    Delete trip
                </button>
            )}

            <DeleteTripSheet
                open={deletingTrip}
                tripName={trip.name}
                expensesCount={trip.expenses.length}
                onConfirm={deleteTrip}
                onClose={() => setDeletingTrip(false)}
            />

            <EndTripSheet
                open={endingTrip}
                tripName={trip.name}
                pendingDebts={transfers.length}
                onConfirm={endTrip}
                onClose={() => setEndingTrip(false)}
            />

            <DeleteExpenseSheet
                open={deleting !== null}
                concept={deleting?.name ?? ""}
                detail={deleting ? `${money(deleting.total)} · Paid by ${deleting.paidBy} · ${dateLabel(deleting.date)}` : ""}
                onConfirm={deleteExpense}
                onClose={() => setDeleting(null)}
            />

            <SettleUpSheet
                open={settling !== null}
                from={settling?.from ?? ""}
                to={settling?.to ?? ""}
                owed={settling?.amount ?? 0}
                symbol={symbol}
                onConfirm={confirmSettlement}
                onClose={() => setSettling(null)}
            />
        </main>
    )
}
