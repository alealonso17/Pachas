import { NameIcon } from "../NameIcon";

type ExpenseColor = {
    text: string;     // color del nombre y de la letra, ej. "text-[#FDBA74]"
    avatarBg: string; // fondo del círculo, ej. "bg-[#431407]"
};

type ExpenseCardProps = {
    concept: string;  // "Dinner at Dishoom"
    paidBy: string;   // "Alex"
    amount: string;   // "€58.40"
    date: string;     // "Today"
    color: ExpenseColor;
    onClick?: () => void; // si llega, la fila se puede tocar (para borrar)
};

export default function ExpenseCard({ concept, paidBy, amount, date, color, onClick }: ExpenseCardProps) {
    const content = (
        <>
            <NameIcon name={paidBy} bgColor={color.avatarBg} color={color.text} size={40} className="shrink-0" />

            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="truncate font-semibold text-white">{concept}</p>
                <p className="text-sm text-[#A8A29E]">
                    Paid by <span className={`font-semibold ${color.text}`}>{paidBy}</span>
                </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-0.5">
                <p className="font-bold tabular-nums text-white">{amount}</p>
                <p className="text-sm text-[#A8A29E]">{date}</p>
            </div>
        </>
    );

    return (
        <li className="border-b border-white/10 last:border-b-0">
            {onClick ? (
                <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-white/5">
                    {content}
                </button>
            ) : (
                <div className="flex items-center gap-3 px-4 py-3.5">{content}</div>
            )}
        </li>
    );
}
