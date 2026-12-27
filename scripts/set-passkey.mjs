// Pone (o cambia) la passkey de un perfil que ya existe.
// Uso, desde la carpeta Pachas:
//   node --env-file=.env scripts/set-passkey.mjs <Nombre> <passkey>
// La passkey no se guarda en este archivo ni en Mongo: solo su hash.
import { MongoClient } from "mongodb";
import { randomBytes, scryptSync } from "node:crypto";

const [name, passkey] = process.argv.slice(2);
if (!name || !passkey) {
    console.error("Uso: node --env-file=.env scripts/set-passkey.mjs <Nombre> <passkey>");
    process.exit(1);
}
if (passkey.length < 6) {
    console.error("❌ La passkey necesita al menos 6 caracteres");
    process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(passkey, salt, 64).toString("hex");

const client = new MongoClient(process.env.MONGODB_URI);
try {
    const result = await client.db("Pachas").collection("profiles")
        .updateOne({ name }, { $set: { passkey: { salt, hash } } });
    console.log(result.matchedCount ? `✅ Passkey guardada para ${name}` : `❌ No hay ningún perfil llamado "${name}"`);
} finally {
    await client.close();
}
