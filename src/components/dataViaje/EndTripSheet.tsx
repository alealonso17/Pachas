import { useState } from "react";
import { RxCross2 } from "react-icons/rx";

type EndTripSheetProps = {
    open: boolean;
    tripName: string;
    pendingDebts: number;   // cuántos pagos quedan por hacer, para avisar
    onConfirm: () => Promise<void>;
    onClose: () => void;
};

export default function EndTripSheet({ open, tripName, pendingDebts, onConfirm, onClose }: EndTripSheetProps) {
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
                aria-labelledby="end-trip-title"
                className="absolute inset-x-0 bottom-0 mx-auto flex max-w-md flex-col gap-5 rounded-t-[32px] bg-[#1C1917] px-5 pt-2.5 pb-8"
            >
                <span aria-hidden className="mx-auto h-1.5 w-10 rounded-full bg-[#57534E]" />

                <div className="-mt-1 flex items-center justify-between">
                    <h2 id="end-trip-title" className="text-lg font-bold text-white">End trip?</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-[#292524] text-white">
                        <RxCross2 className="size-5" aria-hidden />
                    </button>
                </div>

                <p className="text-[#A8A29E]">
                    <span className="font-semibold text-white">{tripName}</span> will move to Past trips and you won't be able to add or delete expenses.
                </p>

                {pendingDebts > 0 && (
                    <p className="rounded-2xl bg-[#292524] px-4 py-3 text-sm text-[#A8A29E]">
                        There {pendingDebts === 1 ? "is 1 payment" : `are ${pendingDebts} payments`} still pending. You can keep using Settle up after the trip ends.
                    </p>
                )}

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
                        {saving ? "Ending…" : "End trip"}
                    </button>
                </div>
            </section>
        </div>
    );
}
