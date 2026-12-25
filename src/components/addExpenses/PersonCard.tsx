import { NameIcon } from "../NameIcon";

export type PersonColor = {
    light: string; // fondo cuando está seleccionado, ej. "bg-[#FDBA74]"
    dark: string;  // fondo del círculo sin seleccionar, ej. "bg-[#431407]"
    text: string;  // letra del círculo sin seleccionar, ej. "text-[#FDBA74]"
};

type PersonCardProps = {
    name: string;
    color: PersonColor;
    selected: boolean;
    onClick: () => void;
};

export default function PersonCard({ name, color, selected, onClick }: PersonCardProps) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={onClick}
            className={`flex h-14 flex-1 items-center gap-3 rounded-full pl-2 pr-4 font-bold transition-colors ${selected ? `${color.light} text-[#1C1917]` : "bg-[#292524] text-white"}`}
        >
            <NameIcon
                name={name}
                size={38}
                bgColor={selected ? "bg-black/10" : color.dark}
                color={selected ? "text-[#1C1917]" : color.text}
                className="shrink-0"
            />
            {name}
        </button>
    );
}
