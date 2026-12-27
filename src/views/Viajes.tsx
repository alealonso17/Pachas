
import OngoingTripCard from "../components/viajes/OngoingTripCard";
import PastTripCard from "../components/viajes/PastTripCard";
import NewTripButton from "../components/NewTripButton";
import { useEffect, useState } from "react";
import ProfileMenu from "../components/viajes/ProfileMenu";
import { useAuth } from "../components/auth/RequireAuth";
import { toHex } from "../utils/colors";
import InstallAppButton from "../components/InstallAppButton";
import { formatDateRange } from "../utils/formatDateRange";
import currencies from "../utils/currencies";
import { settleUp } from "../utils/settleUp";

export type Trip = {
    name: string;
    slug: string;
    from: string;
    to: string;
    ongoing: boolean;
    currency: keyof typeof currencies;
    people: { name: string; color: string }[];
    settled: boolean;
    expenses: { id?: string; name: string; paidBy: string; date: string; total: number }[];
    settlements?: { from: string; to: string; amount: number; partial?: boolean; date: string }[];
};

export default function Viajes() {
    const { user, logout } = useAuth(); // el perfil con el que has entrado
    const [trips, setTrips] = useState<Trip[]>([]);

    useEffect(() => {
        fetch(`/api/profiles/${user.name}/trips`)
            .then((res) => res.json())
            .then((data) => setTrips(data));
    }, [user.name]);


    const endedTrips: Trip[] = [];
    const ongoingTrips: Trip[] = [];

    trips.forEach((trip) => {
        if (trip.ongoing) ongoingTrips.push(trip);
        else endedTrips.push(trip);
    });

    const pastTrips = [
        { name: "Asturias getaway", date: "3 – 6 Oct", people: 3, price: "312.45", status: "Settled" },
        { name: "Lisbon for two", date: "14 – 16 Jun", people: 2, price: "486.30", status: "Settled" },
    ];

    return (
        <main className="flex flex-col w-full px-7 py-15 gap-10">
            <div className="flex absolute right-0 top-6 m-10">
                <ProfileMenu name={user.name} hex={toHex(user.color)} onLogout={logout} />
            </div>
            <header className="flex flex-col gap-2 ">
                <p className=" text-[#A8A29E] opacity-75">Hi, {user.name}</p>
                <h1 className="text-4xl font-extrabold text-white">Your Trips</h1>
            </header>

            <InstallAppButton />

            <section className="flex flex-col gap-4">
                <p className=" text-[#A8A29E] opacity-75">ONGOING</p>
                {ongoingTrips.map((trip) => {
                    let c = 0; 
                    for(let i = 0; i < trip.expenses.length ; i++) c += trip.expenses[i].total; 
                    const symbol = currencies[trip.currency] || "";
                    // quién le debe a quién (contando los pagos de "Settle up")
                    const { transfers } = settleUp(trip.people.map((p) => p.name), trip.expenses, trip.settlements ?? []);
                    const first = transfers[0];
                    const balance = first
                        ? {
                            text: `${first.from} owes ${first.to} ${symbol}${(first.amount / 100).toFixed(2)}`,
                            hex: trip.people.find((p) => p.name === first.from)?.color ?? "#292524",
                            more: transfers.length - 1,
                        }
                        : null;
                    return <OngoingTripCard key={trip.slug} slug={trip.slug} people={trip.people} total={`${symbol}${(c/100).toFixed(2)}`} date={formatDateRange(trip.from, trip.to)} expenses={trip.expenses.length} name= {trip.name} balance={balance}/>
                }
                )}

            </section>

            <section className="flex flex-col gap-4">
                <p className=" text-[#A8A29E] opacity-75">PAST TRIPS</p>
                {endedTrips.map((trip) => {
                    let c = 0;
                    for (let i = 0; i < trip.expenses.length; i++) c += trip.expenses[i].total
                    // saldado si ya nadie le debe nada a nadie (contando los pagos de "Settle up")
                    const pending = settleUp(trip.people.map((p) => p.name), trip.expenses, trip.settlements ?? []).transfers.length > 0;
                    return <PastTripCard key={trip.slug} slug={trip.slug} name={trip.name} date={formatDateRange(trip.from, trip.to)} people={trip.people.length} price={`${currencies[trip.currency] || ""}${(c/100).toFixed(2)}`} status={pending ? "Pending" : "Settled"} ></PastTripCard>
                }
                )}
            </section>

            <section>
                <NewTripButton />
            </section>

        </main>
    )
}



