import type { APIRoute } from "astro";
import { profiles } from "../../lib/mongodb"

export const prerender = false; 

export const GET: APIRoute = async () => {
    const all = await profiles.find().toArray();
    return Response.json(all); 
}; 

