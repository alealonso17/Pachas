import { LuArrowRight, LuCheck } from "react-icons/lu";

type SettlementCardProps = {
    from: string;
    to: string;
    amount: string;     // "€10.00"
    date: string;       // "Today"
    partial: boolean;   // pago parcial o deuda saldada
    fromText: string;   // color del nombre, ej. "text-[#FDBA74]"
    toText: string;
};

// Un pago entre personas ("Settle up"). Se ve distinto a los gastos:
// fondo verdoso, icono de ✓ y la cantidad en verde.
export default function SettlementCard({ from, to, amount, date, partial, fromText, toText }: SettlementCardProps) {
    return (
        <li className="border-b border-white/10 last:border-b-0">
            <div className="flex items-center gap-3 bg-emerald-400/5 px-4 py-3.5">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
                    <LuCheck className="size-5" />
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="flex items-center gap-1.5 font-semibold text-white">
                        <span className={fromText}>{from}</span>
                        <LuArrowRight aria-label="paid" className="size-4 text-[#A8A29E]" />
                        <span className={toText}>{to}</span>
                    </p>
                    <p className="text-sm text-[#A8A29E]">{partial ? "Partial payment" : "Settled up"}</p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-0.5">
                    <p className="font-bold tabular-nums text-emerald-300">{amount}</p>
                    <p className="text-sm text-[#A8A29E]">{date}</p>
                </div>
            </div>
        </li>
    );
}
