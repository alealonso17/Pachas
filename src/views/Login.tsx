import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import PasskeyInput from "../components/auth/PasskeyInput";

export default function Login() {
    const navigate = useNavigate();
    const [passkey, setPasskey] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // si ya has entrado antes, directo a tus viajes
    useEffect(() => {
        fetch("/api/me").then((res) => { if (res.ok) navigate("/", { replace: true }); });
    }, []);

    const login = async (e: FormEvent) => {
        e.preventDefault();
        if (!passkey || loading) return;
        setLoading(true);
        setError("");
        const res = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ passkey }),
        });
        setLoading(false);
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            return setError(data.error ?? "Couldn't log in. Try again.");
        }
        const user = await res.json();
        localStorage.setItem("profile", user.name);
        navigate("/", { replace: true });
    };

    return (
        <main className="flex min-h-dvh flex-col gap-10 px-7 pt-20 pb-10">
            <header className="flex flex-col items-center gap-4 text-center">
                <img src="/icon-192.png" alt="" className="size-20 rounded-3xl" />
                <div className="flex flex-col gap-1">
                    <h1 className="text-4xl font-extrabold text-white">Pachas</h1>
                    <p className="text-[#A8A29E]">Split trip expenses, the easy way.</p>
                </div>
            </header>

            <form onSubmit={login} className="flex flex-col gap-3">
                <label htmlFor="passkey" className="text-lg text-white">Passkey</label>
                <PasskeyInput id="passkey" value={passkey} onChange={setPasskey} autoComplete="current-password" autoFocus />
                {error && <p role="alert" className="rounded-2xl bg-red-950/60 px-4 py-3 text-sm text-red-200">{error}</p>}
                <button
                    type="submit"
                    disabled={!passkey || loading}
                    className="mt-2 h-16 rounded-[22px] bg-white text-lg font-bold text-[#1C1917] transition-opacity disabled:opacity-40"
                >
                    {loading ? "Logging in…" : "Log in"}
                </button>
            </form>

            <div className="flex items-center gap-4 text-sm text-[#78716C]">
                <span className="h-px flex-1 bg-white/10" />
                New here?
                <span className="h-px flex-1 bg-white/10" />
            </div>

            <Link
                to="/create-user"
                className="flex h-16 items-center justify-center rounded-[22px] border border-white/15 text-lg font-bold text-white active:bg-white/5"
            >
                Create user
            </Link>
        </main>
    );
}
