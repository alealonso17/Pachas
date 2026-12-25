import { useEffect, useState } from "react";
import { RxCross2 } from "react-icons/rx";

type SettleUpSheetProps = {
    open: boolean;
    from: string;
    to: string;
    owed: number;     // lo que se debe, en céntimos
    symbol: string;   // "€"
    onConfirm: (amount: number) => Promise<void>; // amount en céntimos
    onClose: () => void;
};

export default function SettleUpSheet({ open, from, to, owed, symbol, onConfirm, onClose }: SettleUpSheetProps) {
    const [mode, setMode] = useState<"full" | "partial">("full");
    const [partialAmount, setPartialAmount] = useState("");
    const [saving, setSaving] = useState(false);

    // cada vez que se abre, empieza en "Full amount"
    useEffect(() => {
        if (open) { setMode("full"); setPartialAmount(""); }
    }, [open]);

    if (!open) return null;

    const money = (cents: number) => `${symbol}${(cents / 100).toFixed(2)}`;
    const partialCents = Math.round(parseFloat(partialAmount.replace(",", ".")) * 100);
    const amount = mode === "full" ? owed : partialCents;
    const valid = Number.isInteger(amount) && amount > 0 && amount <= owed;

    const confirm = async () => {
        if (!valid) return;
        setSaving(true);
        await onConfirm(amount);
        setSaving(false);
        onClose();
    };

    const chip = (selected: boolean) =>
        `h-12 flex-1 rounded-full font-bold transition-colors ${selected ? "bg-white text-[#1C1917]" : "bg-[#292524] text-white"}`;

    return (
        <div className="fixed inset-0 z-50">
            <div aria-hidden onClick={onClose} className="absolute inset-0 bg-black/60" />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="settle-title"
                className="absolute inset-x-0 bottom-0 mx-auto flex max-w-md flex-col gap-5 rounded-t-[32px] bg-[#1C1917] px-5 pt-2.5 pb-8"
            >
                <span aria-hidden className="mx-auto h-1.5 w-10 rounded-full bg-[#57534E]" />

                <div className="-mt-1 flex items-center justify-between">
                    <h2 id="settle-title" className="text-lg font-bold text-white">Settle up</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-[#292524] text-white">
                        <RxCross2 className="size-5" aria-hidden />
                    </button>
                </div>

                <p className="text-center text-[#A8A29E]">
                    {from} owes {to} <span className="font-bold text-white">{money(owed)}</span>
                </p>

                <div role="group" aria-label="How much" className="flex gap-2">
                    <button type="button" aria-pressed={mode === "full"} onClick={() => setMode("full")} className={chip(mode === "full")}>
                        Full amount
                    </button>
                    <button type="button" aria-pressed={mode === "partial"} onClick={() => setMode("partial")} className={chip(mode === "partial")}>
                        Partial
                    </button>
                </div>

                {mode === "full" ? (
                    <p className="text-center text-5xl font-extrabold tracking-tight text-white tabular-nums">{money(owed)}</p>
                ) : (
                    <div className="flex flex-col items-center gap-1">
                        <label htmlFor="partial-amount" className="text-sm font-semibold text-[#A8A29E]">How much has {from} paid back?</label>
                        <div className="flex items-baseline justify-center gap-2">
                            <span aria-hidden className="text-4xl font-bold text-[#A8A29E]">{symbol}</span>
                            <input
                                id="partial-amount"
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                autoFocus
                                placeholder="0.00"
                                value={partialAmount}
                                onChange={(e) => setPartialAmount(e.target.value.replace(/[^0-9.,]/g, ""))}
                                className="w-44 bg-transparent text-5xl font-extrabold tracking-tight text-white tabular-nums placeholder:text-white/20 focus:outline-none"
                            />
                        </div>
                        <p className={`text-sm ${partialCents > owed ? "text-red-300" : "text-[#A8A29E]"}`}>
                            {partialCents > owed
                                ? `That's more than ${from} owes`
                                : valid
                                    ? `${money(owed - partialCents)} will still be pending`
                                    : " "}
                        </p>
                    </div>
                )}

                <div className="flex gap-3">
                    <button type="button" onClick={onClose} className="h-16 flex-1 rounded-[22px] bg-[#292524] text-lg font-bold text-white">
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={confirm}
                        disabled={!valid || saving}
                        className="h-16 flex-[2] rounded-[22px] bg-white text-lg font-bold text-[#1C1917] disabled:opacity-40"
                    >
                        {saving ? "Saving…" : `Confirm ${valid ? money(amount) : ""}`}
                    </button>
                </div>
            </section>
        </div>
    );
}
