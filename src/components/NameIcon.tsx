import type { persona } from "./viajes/OngoingTripCard";

// hex: color de la base de datos, ej. "#2E1065". Se aplica con style porque
// Tailwind no puede crear clases como bg-[${hex}] mientras la app funciona.
export function NameIcon({ name, className, color, bgColor, hex, size = 40 }: { name: string; className?: string; color?: string; bgColor?: string; hex?: string; size?: number }) {
    const colors = [
        { bg: "bg-[#2E1065]", text: "text-[#C4B5FD]" }, // violeta
        { bg: "bg-[#431407]", text: "text-[#FDBA74]" }, // naranja
        { bg: "bg-[#172554]", text: "text-[#93C5FD]" }, // azul
        { bg: "bg-[#022C22]", text: "text-[#6EE7B7]" }, // verde
        { bg: "bg-[#500724]", text: "text-[#F9A8D4]" }, // rosa
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    return (
        <div className={` rounded-full  flex items-center justify-center font-bold ${bgColor || randomColor.bg} ${color || randomColor.text} ${className || ''}`} style = {{
            width: size,
            height: size,
            fontSize: Math.round(size * 0.4),
            // con hex: fondo de ese color y la letra en una versión clara del mismo tono
            ...(hex && { backgroundColor: hex, color: `color-mix(in srgb, ${hex} 25%, white)` }),
        }} >
            {name.charAt(0).toUpperCase()}
        </div>
    )
}

export function TwoNameIcons({ people }: { people : persona[]  }) {
    return (
        <div className="flex ">
            {people.slice(0, 6).map((person, index) =>
                <NameIcon key={index} name={person.name} hex={person.color} className={index > 0 ? "-ml-2 ring-2 ring-[#1C1918]" : ""} />
            )}
        </div>
    )
}