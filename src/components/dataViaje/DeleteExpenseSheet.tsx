import { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { LuTrash2 } from "react-icons/lu";

type DeleteExpenseSheetProps = {
    open: boolean;
    concept: string;   // "Dinner at Dishoom"
    detail: string;    // "€58.40 · Paid by Alex · Today"
    onConfirm: () => Promise<void>;
    onClose: () => void;
};

export default function DeleteExpenseSheet({ open, concept, detail, onConfirm, onClose }: DeleteExpenseSheetProps) {
    const [deleting, setDeleting] = useState(false);
    if (!open) return null;

    const confirm = async () => {
        setDeleting(true);
        await onConfirm();
        setDeleting(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50">
            <div aria-hidden onClick={onClose} className="absolute inset-0 bg-black/60" />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-title"
                className="absolute inset-x-0 bottom-0 mx-auto flex max-w-md flex-col gap-5 rounded-t-[32px] bg-[#1C1917] px-5 pt-2.5 pb-8"
            >
                <span aria-hidden className="mx-auto h-1.5 w-10 rounded-full bg-[#57534E]" />

                <div className="-mt-1 flex items-center justify-between">
                    <h2 id="delete-title" className="text-lg font-bold text-white">Delete expense?</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-[#292524] text-white">
                        <RxCross2 className="size-5" aria-hidden />
                    </button>
                </div>

                <div className="rounded-2xl bg-[#292524] px-4 py-3.5">
                    <p className="font-semibold text-white">{concept}</p>
                    <p className="text-sm text-[#A8A29E]">{detail}</p>
                </div>

                <p className="text-sm text-[#A8A29E]">The balance will be recalculated. This can't be undone.</p>

                <div className="flex gap-3">
                    <button type="button" onClick={onClose} className="h-16 flex-1 rounded-[22px] bg-[#292524] text-lg font-bold text-white">
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={confirm}
                        disabled={deleting}
                        className="flex h-16 flex-[2] items-center justify-center gap-2 rounded-[22px] bg-red-400 text-lg font-bold text-[#1C1917] disabled:opacity-50"
                    >
                        <LuTrash2 aria-hidden className="size-5" />
                        {deleting ? "Deleting…" : "Delete"}
                    </button>
                </div>
            </section>
        </div>
    );
}
