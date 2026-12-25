import { MongoClient } from "mongodb";


const uri = import.meta.env.MONGODB_URI;

if (!uri) throw new Error("FALTA MONGO DB URI!!");

const client = new MongoClient(uri);
export const db = client.db("Pachas");  
export const profiles = db.collection("profiles")

 