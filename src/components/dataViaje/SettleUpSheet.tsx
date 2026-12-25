import { useState } from "react";
import { RxCross2 } from "react-icons/rx";

type SettleUpSheetProps = {
    open: boolean;
    from: string;
    to: string;
    amount: string;                    // "€23.50", solo para mostrarlo
    onConfirm: () => Promise<void>;
    onClose: () => void;
};

export default function SettleUpSheet({ open, from, to, amount, onConfirm, onClose }: SettleUpSheetProps) {
    const [saving, setSaving] = useState(false);
    if (!open) return null;

    const confirm = async () => {
        setSaving(true);
        await onConfirm();
        setSaving(false);
        onClose();
    };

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

                <div className="flex flex-col items-center gap-1 py-2 text-center">
                    <p className="text-[#A8A29E]">Has {from} paid {to}?</p>
                    <p className="text-5xl font-extrabold tracking-tight text-white tabular-nums">{amount}</p>
                </div>

                <p className="text-center text-sm text-[#A8A29E]">
                    This records the payment so the balance goes back to zero.
                </p>

                <div className="flex gap-3">
                    <button type="button" onClick={onClose} className="h-16 flex-1 rounded-[22px] bg-[#292524] text-lg font-bold text-white">
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={confirm}
                        disabled={saving}
                        className="h-16 flex-[2] rounded-[22px] bg-white text-lg font-bold text-[#1C1917] disabled:opacity-50"
                    >
                        {saving ? "Saving…" : "Confirm payment"}
                    </button>
                </div>
            </section>
        </div>
    );
}
