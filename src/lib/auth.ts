import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { AstroCookies } from "astro";

// Clave para firmar la cookie de sesión. Si no defines SESSION_SECRET,
// se usa la cadena de Mongo, que ya es secreta y ya está en Vercel.
const SECRET = import.meta.env.SESSION_SECRET || import.meta.env.MONGODB_URI;
const COOKIE = "pachas_session";

export type StoredPasskey = { salt: string; hash: string };

// La passkey nunca se guarda tal cual: solo su "hash" (no se puede volver atrás)
export function hashPasskey(passkey: string): StoredPasskey {
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(passkey, salt, 64).toString("hex");
    return { salt, hash };
}

export function checkPasskey(passkey: string, stored?: StoredPasskey) {
    if (!stored?.salt || !stored?.hash) return false;
    const attempt = scryptSync(passkey, stored.salt, 64);
    const saved = Buffer.from(stored.hash, "hex");
    return saved.length === attempt.length && timingSafeEqual(attempt, saved);
}

const sign = (value: string) => createHmac("sha256", SECRET).update(value).digest("base64url");

// Cookie "httpOnly": el JavaScript de la página no puede leerla ni falsificarla
export function setSession(cookies: AstroCookies, name: string) {
    const value = Buffer.from(name).toString("base64url");
    cookies.set(COOKIE, `${value}.${sign(value)}`, {
        httpOnly: true,
        secure: import.meta.env.PROD,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365, // un año: no hace falta volver a entrar cada día
    });
}

// Devuelve el nombre del perfil con sesión iniciada, o null
export function getSession(cookies: AstroCookies): string | null {
    const raw = cookies.get(COOKIE)?.value;
    if (!raw) return null;
    const [value, signature] = raw.split(".");
    if (!value || !signature) return null;
    const expected = sign(value);
    if (expected.length !== signature.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return null;
    return Buffer.from(value, "base64url").toString();
}

export function clearSession(cookies: AstroCookies) {
    cookies.delete(COOKIE, { path: "/" });
}
