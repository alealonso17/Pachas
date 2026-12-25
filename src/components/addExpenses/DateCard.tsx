type DateCardProps = {
    label: string;
    selected: boolean;
    onClick: () => void;
};

export default function DateCard({ label, selected, onClick }: DateCardProps) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onClick}
            className={`h-12 flex-1 rounded-full px-4 font-bold transition-colors ${selected ? "bg-white text-[#1C1917]" : "bg-[#292524] text-white"}`}
        >
            {label}
        </button>
    );
}
