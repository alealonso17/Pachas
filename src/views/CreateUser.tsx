import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import BackButton from "../components/BackButton";
import PasskeyInput from "../components/auth/PasskeyInput";
import { NameIcon } from "../components/NameIcon";
import { personColors } from "../utils/colors";

export default function CreateUser() {
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [passkey, setPasskey] = useState("");
    const [color, setColor] = useState(personColors[0].hex);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const canCreate = name.trim() !== "" && passkey.length >= 6;

    const create = async (e: FormEvent) => {
        e.preventDefault();
        if (!canCreate || saving) return;
        setSaving(true);
        setError("");
        const res = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: name.trim(), passkey, color }),
        });
        setSaving(false);
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            return setError(data.error ?? "Couldn't create the user. Try again.");
        }
        const user = await res.json();
        localStorage.setItem("profile", user.name);
        navigate("/", { replace: true }); // ya has entrado: a tus viajes
    };

    return (
        <form onSubmit={create} className="flex flex-col w-full px-7 pt-10 pb-36 gap-10">
            <BackButton href="/login" />
            <header className="flex flex-col gap-2">
                <h1 className="text-4xl font-extrabold text-white">Create user</h1>
                <p className="text-[#A8A29E]">Pick a name, a passkey and your colour.</p>
            </header>

            {/* vista previa de cómo te verán los demás */}
            <div className="flex items-center gap-4 rounded-3xl bg-[#1C1918] p-4">
                <NameIcon name={name.trim() || "?"} hex={color} size={52} className="shrink-0" />
                <div className="flex min-w-0 flex-col">
                    <span className="truncate text-xl font-bold text-white">{name.trim() || "Your name"}</span>
                    <span className="text-sm text-[#A8A29E]">This is how you'll look in trips</span>
                </div>
            </div>

            <section className="flex flex-col gap-2">
                <label htmlFor="name" className="text-lg text-white">Name</label>
                <input
                    id="name"
                    type="text"
                    autoComplete="given-name"
                    maxLength={20}
                    placeholder="e.g. Maddie"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-16 w-full rounded-3xl bg-[#1C1918] px-5 text-lg text-white placeholder:text-[#78716C] focus:outline-2 focus:outline-white/30"
                />
            </section>

            <section className="flex flex-col gap-2">
                <label htmlFor="new-passkey" className="text-lg text-white">Passkey</label>
                <PasskeyInput id="new-passkey" value={passkey} onChange={setPasskey} autoComplete="new-password" />
                <p className={`text-sm ${passkey && passkey.length < 6 ? "text-red-300" : "text-[#A8A29E]"}`}>
                    At least 6 characters. It's the only thing you'll need to log in.
                </p>
            </section>

            <section role="group" aria-labelledby="colour-title" className="flex flex-col gap-3">
                <h2 id="colour-title" className="text-lg text-white">Colour</h2>
                <div className="flex gap-3">
                    {personColors.map((c) => {
                        const selected = c.hex === color;
                        return (
                            <button
                                key={c.hex}
                                type="button"
                                aria-label={c.name}
                                aria-pressed={selected}
                                onClick={() => setColor(c.hex)}
                                className={`size-12 rounded-full transition-transform ${selected ? "scale-110 ring-2 ring-white ring-offset-4 ring-offset-[#0D0A0A]" : ""}`}
                                style={{ backgroundColor: c.light }}
                            />
                        );
                    })}
                </div>
            </section>

            {error && <p role="alert" className="rounded-2xl bg-red-950/60 px-4 py-3 text-sm text-red-200">{error}</p>}

            <div className="fixed inset-x-0 bottom-0 bg-[#0D0A0A] px-7 pt-4 pb-8">
                <button
                    type="submit"
                    disabled={!canCreate || saving}
                    className="h-16 w-full rounded-[22px] bg-white text-lg font-bold text-[#1C1917] transition-opacity disabled:opacity-40"
                >
                    {saving ? "Creating…" : "Create user"}
                </button>
            </div>
        </form>
    );
}
