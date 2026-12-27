import { useState } from "react";
import { useNavigate } from "react-router";
import BackButton from "../components/BackButton";
import NameCardCreateTrip from "../components/crearViaje/NameCardCreateTrip";
import { FaPlus } from "react-icons/fa6";
import currencies from "../utils/currencies";
import { useAuth } from "../components/auth/RequireAuth";
import { toHex } from "../utils/colors";

// Colores de la paleta, en orden. Cada persona nueva coge el primero que esté libre.
const palette = ["#2E1065", "#431407", "#172554", "#022C22", "#500724"];

// "2026-12-25" con la fecha local
function toISODate(date: Date) {
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${m}-${d}`;
}

const inputClass = "w-full h-16 rounded-3xl bg-[#1C1918] text-white px-5 text-lg placeholder:text-[#78716C] focus:outline-2 focus:outline-white/30";

export default function CrearViaje() {
    const navigate = useNavigate();
    const today = toISODate(new Date());
    const { user } = useAuth();
    const profileName = user.name;

    const [name, setName] = useState("");
    const [from, setFrom] = useState(today);
    const [to, setTo] = useState(today);
    const [currency, setCurrency] = useState<keyof typeof currencies>("eur");
    // tú vas siempre en tu viaje: empieza con tu perfil ya añadido
    const [people, setPeople] = useState([{ name: user.name, color: toHex(user.color) }]); // tú, con tu color
    const [newPerson, setNewPerson] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const addPerson = () => {
        const personName = newPerson.trim();
        if (!personName) return;
        if (people.some((p) => p.name.toLowerCase() === personName.toLowerCase())) {
            return setError(`${personName} is already on the trip.`);
        }
        const used = people.map((p) => p.color);
        const color = palette.find((c) => !used.includes(c)) ?? palette[people.length % palette.length];
        setPeople([...people, { name: personName, color }]);
        setNewPerson("");
        setError("");
    };

    const removePerson = (personName: string) => setPeople(people.filter((p) => p.name !== personName));

    const canCreate = name.trim() !== "" && people.length >= 2 && from !== "" && to !== "" && from <= to;

    const createTrip = async () => {
        if (!canCreate || saving) return;
        setSaving(true);
        setError("");
        const res = await fetch(`/api/profiles/${profileName}/trips`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: name.trim(), from, to, currency, people }),
        });
        setSaving(false);
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            return setError(data.error ?? "Couldn't create the trip. Try again.");
        }
        const trip = await res.json();
        navigate(`/data-viaje/${trip.slug}`); // directo al viaje nuevo
    };

    return (
        <main className="flex flex-col w-full px-7 pt-10 pb-36 gap-10">
            <BackButton href="/" />
            <header className="flex flex-col gap-2">
                <h1 className="text-4xl font-extrabold text-white">New trip</h1>
                <p className="text-[#A8A29E]">Give it a name and add who's going.</p>
            </header>

            <section className="flex flex-col gap-2">
                <label htmlFor="trip-name" className="text-lg text-white">Trip name</label>
                <input
                    id="trip-name"
                    type="text"
                    autoComplete="off"
                    placeholder="e.g. Porto getaway"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                />
            </section>

            <section className="flex flex-col gap-2">
                <h2 className="text-lg text-white">Dates</h2>
                <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1.5">
                        <span className="text-sm text-[#A8A29E]">From</span>
                        <input
                            type="date"
                            value={from}
                            onChange={(e) => {
                                setFrom(e.target.value);
                                if (to < e.target.value) setTo(e.target.value); // la vuelta nunca antes de la ida
                            }}
                            className={`${inputClass} [color-scheme:dark] text-base`}
                        />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="text-sm text-[#A8A29E]">To</span>
                        <input
                            type="date"
                            value={to}
                            min={from}
                            onChange={(e) => setTo(e.target.value)}
                            className={`${inputClass} [color-scheme:dark] text-base`}
                        />
                    </label>
                </div>
            </section>

            <section className="flex flex-col gap-2">
                <label htmlFor="currency" className="text-lg text-white">Currency</label>
                <select
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as keyof typeof currencies)}
                    className={`${inputClass} [color-scheme:dark] appearance-none`}
                >
                    {Object.entries(currencies).map(([code, symbol]) => (
                        <option key={code} value={code}>{code.toUpperCase()} · {symbol}</option>
                    ))}
                </select>
            </section>

            <section className="flex flex-col gap-4">
                <div className="flex items-baseline justify-between">
                    <h2 className="text-lg text-white">Who's going?</h2>
                    <span className="text-sm text-[#A8A29E]">{people.length} {people.length === 1 ? "person" : "people"}</span>
                </div>

                <div className="flex flex-col gap-3 w-full">
                    {people.map((person) =>
                        <NameCardCreateTrip key={person.name} name={person.name} hex={person.color} onRemove={() => removePerson(person.name)} />
                    )}
                </div>

                <div className="flex gap-2 items-center">
                    <label htmlFor="new-person" className="sr-only">Person's name</label>
                    <input
                        id="new-person"
                        type="text"
                        autoComplete="off"
                        placeholder="Add person"
                        value={newPerson}
                        onChange={(e) => setNewPerson(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") addPerson(); }}
                        className={`${inputClass} flex-1 min-w-0`}
                    />
                    <button
                        type="button"
                        onClick={addPerson}
                        aria-label="Add person"
                        className="grid size-16 shrink-0 place-items-center rounded-3xl bg-white"
                    >
                        <FaPlus className="text-black" aria-hidden />
                    </button>
                </div>
                {people.length < 2 && <p className="text-sm text-[#A8A29E]">Add at least one more person to split expenses.</p>}
            </section>

            {error && <p role="alert" className="rounded-2xl bg-red-950/60 px-4 py-3 text-sm text-red-200">{error}</p>}

            <div className="fixed inset-x-0 bottom-0 bg-[#0D0A0A] px-7 pt-4 pb-8">
                <button
                    type="button"
                    onClick={createTrip}
                    disabled={!canCreate || saving}
                    className="h-16 w-full rounded-[22px] bg-white text-lg font-bold text-[#1C1917] transition-opacity disabled:opacity-40"
                >
                    {saving ? "Creating…" : "Create trip"}
                </button>
            </div>
        </main>
    );
}
