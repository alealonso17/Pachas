import { useEffect, useRef, useState } from "react";
import { LuLogOut } from "react-icons/lu";
import { NameIcon } from "../NameIcon";

type ProfileMenuProps = {
    name: string;
    hex: string;
    onLogout: () => void;
};

// El círculo del perfil arriba a la derecha: al tocarlo, opción de cerrar sesión
export default function ProfileMenu({ name, hex, onLogout }: ProfileMenuProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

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
                aria-label={`Profile: ${name}`}
                className="rounded-full active:scale-95 transition-transform"
            >
                <NameIcon name={name} hex={hex} size={44} />
            </button>

            {open && (
                <div role="menu" className="absolute right-0 top-14 z-40 w-60 rounded-3xl border border-white/10 bg-[#1C1917] p-2 shadow-2xl shadow-black/60">
                    <div className="flex items-center gap-3 px-2 py-2">
                        <NameIcon name={name} hex={hex} size={40} className="shrink-0" />
                        <div className="flex flex-col">
                            <span className="font-semibold text-white">{name}</span>
                            <span className="text-xs text-[#A8A29E]">Logged in</span>
                        </div>
                    </div>
                    <div className="my-1 h-px bg-white/10" />
                    <button
                        type="button"
                        role="menuitem"
                        onClick={onLogout}
                        className="flex h-12 w-full items-center gap-3 rounded-2xl px-3 font-semibold text-red-300 active:bg-white/5"
                    >
                        <LuLogOut aria-hidden className="size-5" />
                        Log out
                    </button>
                </div>
            )}
        </div>
    );
}
