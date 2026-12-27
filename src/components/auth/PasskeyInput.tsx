import { useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";

type PasskeyInputProps = {
    id: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete: "current-password" | "new-password";
    autoFocus?: boolean;
};

// Campo de passkey con botón para enseñarla u ocultarla
export default function PasskeyInput({ id, value, onChange, autoComplete, autoFocus }: PasskeyInputProps) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <input
                id={id}
                type={visible ? "text" : "password"}
                autoComplete={autoComplete}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoFocus={autoFocus}
                placeholder="Your passkey"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-16 w-full rounded-3xl bg-[#1C1918] pl-5 pr-14 text-lg text-white placeholder:text-[#78716C] focus:outline-2 focus:outline-white/30"
            />
            <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Hide passkey" : "Show passkey"}
                className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-[#A8A29E]"
            >
                {visible ? <LuEyeOff className="size-5" aria-hidden /> : <LuEye className="size-5" aria-hidden />}
            </button>
        </div>
    );
}
