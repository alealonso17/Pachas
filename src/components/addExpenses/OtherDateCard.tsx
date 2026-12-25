import { LuCalendar } from "react-icons/lu";

type OtherDateCardProps = {
    value: string;      // fecha elegida "2026-12-15", o "" si no hay
    selected: boolean;
    max: string;        // no deja elegir días futuros
    onChange: (value: string) => void;
};

// El <input type="date"> va invisible encima del botón:
// al tocarlo, el móvil abre su propio calendario.
export default function OtherDateCard({ value, selected, max, onChange }: OtherDateCardProps) {
    const label = selected && value
        ? new Date(value + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })
        : "Other date";

    return (
        <label
            className={`relative flex h-12 flex-[1.4] cursor-pointer items-center justify-center gap-2 rounded-full px-4 font-bold transition-colors focus-within:outline-2 focus-within:outline-white/40 ${selected ? "bg-white text-[#1C1917]" : "bg-[#292524] text-white"}`}
        >
            <LuCalendar aria-hidden className="size-4" />
            {label}
            <input
                type="date"
                aria-label="Choose a date"
                value={value}
                max={max}
                onChange={(e) => onChange(e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
            />
        </label>
    );
}
