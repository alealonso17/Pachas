import { NameIcon } from "../NameIcon";

type PersonColor = {
    text: string;     // color del nombre en la frase, ej. "text-[#C4B5FD]"
    iconBg: string;   // fondo del círculo, ej. "bg-[#C4B5FD]"
    iconText: string; // letra del círculo, ej. "text-[#2E1065]"
};

type BalanceCardProps = {
    from: string;           // quien debe
    to: string;             // a quien le debe
    amount: string;         // "€23.50"
    total?: string;         // "€507.00"
    perPerson?: string;     // "€253.50"
    fromColor: PersonColor;
    toColor: PersonColor;
    onSettle?: () => void;
};

export default function BalanceCard({ from, to, amount, total, perPerson, fromColor, toColor, onSettle }: BalanceCardProps) {
    return (
        <section aria-label="Balance" className="flex flex-col gap-4 rounded-3xl border border-[#292524] bg-[#1C1917] p-5">
            <p className="text-sm font-bold tracking-wider text-[#A8A29E]">BALANCE</p>

            <div aria-hidden className="flex items-center gap-2">
                <NameIcon name={from} bgColor={fromColor.iconBg} color={fromColor.iconText} size={44} className="shrink-0" />
                <span className="h-0.5 flex-1 rounded-full bg-[#292524]" />
                <span className="rounded-full bg-[#292524] px-3 py-1.5 text-[15px] font-bold tabular-nums text-white">{amount}</span>
                <span className="flex flex-1 items-center">
                    <span className="h-0.5 flex-1 rounded-full bg-[#292524]" />
                    <svg width="12" height="14" viewBox="0 0 12 14" className="-ml-0.5 shrink-0">
                        <path d="M2 2l7 5-7 5" fill="none" stroke="#78716C" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
                <NameIcon name={to} bgColor={toColor.iconBg} color={toColor.iconText} size={44} className="shrink-0" />
            </div>

            <p className="text-xl font-bold text-white">
                <span className={fromColor.text}>{from}</span> owes <span className={toColor.text}>{to}</span> {amount}
            </p>

            {total && perPerson && (
                <p className="-mt-2 text-sm text-[#A8A29E]">Total {total} · {perPerson} per person</p>
            )}

            <button
                type="button"
                onClick={onSettle}
                className="h-12 rounded-2xl border border-[#292524] bg-[#292524] font-bold text-white active:scale-[0.98] transition-transform"
            >
                Settle up
            </button>
        </section>
    );
}
