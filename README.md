<div align="center">

<img src="public/icon-192.png" width="88" alt="Pachas icon" />

# Pachas

**Split trip expenses with friends — in a few seconds, with one hand.**

[**Live demo →**](https://pachas-omega.vercel.app)

<img src="docs/preview.png" alt="Pachas screens: your trips, a trip with its balance, and adding an expense" />

</div>

---

## Why

Pachas was born out of a very real need: every trip with friends (or with my girlfriend) ended with a mess of receipts, notes and *"wait, who paid for dinner?"*.

I wanted something simple that opens from the phone's home screen, lets you add an expense in a few seconds and tells you straight away **who owes whom**. In Spain, paying *"a pachas"* means splitting the bill equally — hence the name.

## Try it

1. Open **[pachas-omega.vercel.app](https://pachas-omega.vercel.app)**.
2. Tap **Create user**, pick a name, a passkey and a colour.
3. Create a trip, add a few expenses and watch the balance update.

> On Android you can install it like an app with the **Install Pachas** button (or *Add to home screen* on iPhone).

## ⚠️ About security

Pachas is a **personal project**, and security is deliberately light:

- There's **no username or password**, just a **passkey**: a phrase that identifies you on its own.
- Passkeys are **hashed** (scrypt), sessions use a **signed httpOnly cookie**, and the API checks that you can only read or change **your own** trips.
- But there's **no rate limiting, no account recovery and no email verification**.

That trade-off is intentional: the data in Pachas (trip names, amounts, who paid what) **isn't sensitive**, and making it effortless to use mattered more. **Please don't store anything private in it.**

## Features

- 🔑 **Passkey login** — no username, no password. Or create your own user with a name and colour.
- ✈️ **Trips** with dates, currency and people (each with their own colour).
- 🧾 **Expenses** — add them in seconds from a bottom sheet; tap one to delete it.
- ⚖️ **Automatic balance** — works out who owes whom with the **fewest possible payments**.
- ✅ **Settle up** — record a full or **partial** payment; it shows up in the trip's transactions.
- 🏁 **End trip** — moves it to *Past trips*; you can still settle debts, but not add expenses.
- 🗑️ Delete past trips.
- 📱 **Installable PWA** with its own icon and name, dark mode UI, big touch targets.

## Tech stack

| | |
|---|---|
| Framework | [Astro](https://astro.build) (server endpoints + one React island) |
| UI | React, React Router, Tailwind CSS, react-icons |
| Database | MongoDB Atlas (official Node.js driver) |
| Hosting | Vercel |

## How the balance works

Every trip keeps its `expenses` and `settlements` (payments between people). For each person:

```
balance = what they paid − their share (total ÷ people) + payments sent − payments received
```

People with a negative balance owe money; positive, are owed. The app then matches the biggest debtor with the biggest creditor until everything is even, so a group of three usually needs just two transfers. See [`src/utils/settleUp.ts`](src/utils/settleUp.ts).

All amounts are stored **in cents** (`58.40 € → 5840`) to avoid floating-point errors.

## Project structure

```text
src/
├── pages/
│   ├── [...app].astro        # serves the React app on every route
│   └── api/                  # server endpoints (login, register, trips, expenses…)
├── views/                    # screens: Login, CreateUser, Viajes, CrearViaje, DataViaje
├── components/               # cards, bottom sheets, buttons…
├── lib/                      # MongoDB connection and auth (hashing, sessions)
├── utils/                    # settleUp, dates, currencies, colours
└── middleware.ts             # protects /api/profiles/* with the session cookie
```

## Data model

One document per profile in the `profiles` collection, with its trips inside:

```js
{
  name: "Alex",
  color: "#2E1065",
  passkey: { salt: "…", hash: "…" },
  trips: [{
    name: "Christmas in Edinburgh",
    slug: "christmas-in-edinburgh",
    currency: "eur",
    from: ISODate("2026-12-18"), to: ISODate("2026-12-22"),
    ongoing: true, settled: false,
    people: [{ name: "Alex", color: "#2E1065" }, { name: "Maddie", color: "#431407" }],
    expenses: [{ id: "…", name: "Dinner at Dishoom", paidBy: "Alex", date: ISODate("…"), total: 5840 }],
    settlements: [{ from: "Maddie", to: "Alex", amount: 1000, partial: true, date: ISODate("…") }]
  }]
}
```

## Run it locally

You'll need Node 22+, pnpm and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
git clone https://github.com/alealonso17/Pachas.git
cd Pachas
pnpm install
cp .env.example .env      # then paste your MongoDB connection string
pnpm dev                  # http://localhost:4321
```

Create a user from the app, or give an existing profile a passkey with:

```bash
node --env-file=.env scripts/set-passkey.mjs "<Profile name>" <passkey>
```

## Deploy

The project uses the `@astrojs/vercel` adapter. Import the repo in Vercel, add `MONGODB_URI` under **Settings → Environment Variables**, and allow access from anywhere (`0.0.0.0/0`) in Atlas → **Network Access**, since Vercel has no fixed IP.

---

<div align="center">Made by <a href="https://github.com/alealonso17">Alejandro Alonso</a> for splitting trips with friends ✌️</div>
