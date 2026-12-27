import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";

export type User = { name: string; color: string };
type Auth = { user: User; logout: () => Promise<void> };

const AuthContext = createContext<Auth | null>(null);

// Para leer el perfil con sesión iniciada desde cualquier pantalla protegida
export const useAuth = () => useContext(AuthContext)!;

// Envuelve las pantallas que necesitan sesión: si no has entrado, te manda a /login
export default function RequireAuth({ children }: { children: ReactNode }) {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        fetch("/api/me")
            .then((res) => (res.ok ? res.json() : Promise.reject()))
            .then((data: User) => {
                localStorage.setItem("profile", data.name);
                setUser(data);
            })
            .catch(() => navigate("/login", { replace: true }));
    }, []);

    const logout = async () => {
        await fetch("/api/logout", { method: "POST" });
        localStorage.removeItem("profile");
        navigate("/login", { replace: true });
    };

    if (!user) return <main className="px-7 py-15 text-[#A8A29E]">Loading…</main>;

    return <AuthContext.Provider value={{ user, logout }}>{children}</AuthContext.Provider>;
}
