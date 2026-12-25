import { useEffect, useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { LuInfo } from "react-icons/lu";
import AmountInput from "./AmountInput";
import DescriptionInput from "./DescriptionInput";
import PersonCard, { type PersonColor } from "./PersonCard";
import DateCard from "./DateCard";
import OtherDateCard from "./OtherDateCard";

export type NewExpense = {
    concept: string;
    paidBy: string;
    amount: number;   // 24.5
    date: string;     // "2026-12-24"
};

type AddExpenseSheetProps = {
    open: boolean;
    onClose: () => void;
    onSave: (expense: NewExpense) => void;
    people: { name: string; color: PersonColor }[];
};

// "2026-12-24" con la fecha local (toISOString usaría UTC y podría dar el día anterior)
function toISODate(date: Date) {
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${m}-${d}`;
}

export default function AddExpenseSheet({ open, onClose, onSave, people }: AddExpenseSheetProps) {
    const today = toISODate(new Date());
    const yesterday = toISODate(new Date(Date.now() - 86400000));

    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [paidBy, setPaidBy] = useState(people[0]?.name ?? "");
    const [dateOption, setDateOption] = useState<"today" | "yesterday" | "other">("today");
    const [otherDate, setOtherDate] = useState("");

    // Cerrar con Escape
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    const selectedDate = dateOption === "today" ? today : dateOption === "yesterday" ? yesterday : otherDate;
    const longDate = selectedDate
        ? new Date(selectedDate + "T00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
        : "Choose a day";

    const amountNumber = parseFloat(amount.replace(",", "."));
    const canSave = amountNumber > 0 && description.trim() !== "" && paidBy !== "" && selectedDate !== "";

    const save = () => {
        if (!canSave) return;
        onSave({ concept: description.trim(), paidBy, amount: amountNumber, date: selectedDate });
        // dejar el formulario limpio para el siguiente gasto
        setAmount("");
        setDescription("");
        setDateOption("today");
        setOtherDate("");
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50">
            {/* fondo oscuro: al tocarlo se cierra */}
            <div aria-hidden onClick={onClose} className="absolute inset-0 bg-black/60" />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="new-expense-title"
                className="absolute inset-x-0 bottom-0 mx-auto flex max-w-md flex-col gap-5 rounded-t-[32px] bg-[#1C1917] px-5 pt-2.5 pb-8"
            >
                <span aria-hidden className="mx-auto h-1.5 w-10 rounded-full bg-[#57534E]" />

                <div className="-mt-1 flex items-center justify-between">
                    <h2 id="new-expense-title" className="text-lg font-bold text-white">New expense</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-[#292524] text-white">
                        <RxCross2 className="size-5" aria-hidden />
                    </button>
                </div>

                <AmountInput value={amount} onChange={setAmount} />

                <DescriptionInput value={description} onChange={setDescription} />

                <div role="group" aria-labelledby="who-paid" className="flex flex-col gap-2">
                    <p id="who-paid" className="font-semibold text-white">Who paid?</p>
                    <div className="flex gap-2.5">
                        {people.map((person) => (
                            <PersonCard
                                key={person.name}
                                name={person.name}
                                color={person.color}
                                selected={paidBy === person.name}
                                onClick={() => setPaidBy(person.name)}
                            />
                        ))}
                    </div>
                </div>

                <div role="group" aria-labelledby="date-title" className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between">
                        <p id="date-title" className="font-semibold text-white">Date</p>
                        <p className="text-sm text-[#A8A29E]">{longDate}</p>
                    </div>
                    <div className="flex gap-2">
                        <DateCard label="Today" selected={dateOption === "today"} onClick={() => setDateOption("today")} />
                        <DateCard label="Yesterday" selected={dateOption === "yesterday"} onClick={() => setDateOption("yesterday")} />
                        <OtherDateCard
                            value={otherDate}
                            max={today}
                            selected={dateOption === "other"}
                            onChange={(value) => { setOtherDate(value); setDateOption("other"); }}
                        />
                    </div>
                </div>

                <p className="flex items-center gap-2 text-sm text-[#A8A29E]">
                    <LuInfo aria-hidden className="size-4 shrink-0" />
                    Split equally between {people.map((p) => p.name).join(" and ")}.
                </p>

                <button
                    type="button"
                    onClick={save}
                    disabled={!canSave}
                    className="h-16 rounded-[22px] bg-white text-lg font-bold text-[#1C1917] transition-opacity disabled:opacity-40"
                >
                    Save expense
                </button>
            </section>
        </div>
    );
}
