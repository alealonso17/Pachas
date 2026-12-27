import { defineMiddleware } from "astro:middleware";
import { getSession } from "./lib/auth";

// Protege la API: para leer o cambiar los viajes de "Alex" hay que haber entrado como Alex.
export const onRequest = defineMiddleware(async (context, next) => {
    const { pathname } = context.url;

    if (pathname === "/api/profiles" || pathname.startsWith("/api/profiles/")) {
        const session = getSession(context.cookies);
        if (!session) return Response.json({ error: "Not logged in" }, { status: 401 });

        const match = pathname.match(/^\/api\/profiles\/([^/]+)/);
        if (match && decodeURIComponent(match[1]) !== session) {
            return Response.json({ error: "This isn't your profile" }, { status: 403 });
        }
    }

    return next();
});
