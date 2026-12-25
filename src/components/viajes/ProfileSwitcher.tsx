import { useEffect, useRef, useState } from "react";
import { FaCheck } from "react-icons/fa6";
import { NameIcon } from "../NameIcon";

export type Profile = {
    name: string;
    bg: string;   // fondo del círculo, ej. "bg-[#431407]"
    text: string; // letra del círculo, ej. "text-[#FDBA74]"
};

type ProfileSwitcherProps = {
    profiles: Profile[];
    current: Profile;
    onChange: (profile: Profile) => void;
};

export default function ProfileSwitcher({ profiles, current, onChange }: ProfileSwitcherProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    // Cerrar al tocar fuera o con Escape
    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={`Profile: ${current.name}. Change profile`}
                className="rounded-full active:scale-95 transition-transform"
            >
                <NameIcon name={current.name} bgColor={current.bg} color={current.text} size={44} />
            </button>

            {open && (
                <div role="menu" className="absolute right-0 top-14 z-40 w-60 rounded-3xl border border-white/10 bg-[#1C1917] p-2 shadow-2xl shadow-black/60">
                    <p className="px-3 pt-2 pb-1 text-xs font-bold tracking-wider text-[#A8A29E]">CHOOSE PROFILE</p>
                    {profiles.map((profile) => {
                        const selected = profile.name === current.name;
                        return (
                            <button
                                key={profile.name}
                                type="button"
                                role="menuitemradio"
                                aria-checked={selected}
                                onClick={() => { onChange(profile); setOpen(false); }}
                                className={`flex h-14 w-full items-center gap-3 rounded-2xl px-2 text-left font-semibold text-white ${selected ? "bg-[#292524]" : "active:bg-[#292524]"}`}
                            >
                                <NameIcon name={profile.name} bgColor={profile.bg} color={profile.text} size={40} className="shrink-0" />
                                <span className="flex-1">{profile.name}</span>
                                {selected && <FaCheck aria-hidden className="mr-2 text-[#A8A29E]" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
