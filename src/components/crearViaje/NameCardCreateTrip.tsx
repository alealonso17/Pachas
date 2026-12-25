import { NameIcon } from "../NameIcon";
import { RxCross2 } from "react-icons/rx";

type NameCardCreateTripProps = {
    name: string;
    hex: string;           // color de la persona, ej. "#2E1065"
    onRemove: () => void;
};

export default function NameCardCreateTrip({ name, hex, onRemove }: NameCardCreateTripProps) {
    return (
        <div className="flex gap-2 p-3 rounded-3xl w-full justify-between bg-[#1C1918] items-center">
            <div className="flex gap-5 items-center">
                <NameIcon name={name} hex={hex} />
                <p className="text-white font-semibold">{name}</p>
            </div>
            <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${name}`}
                className="grid size-11 place-items-center rounded-full text-[#A8A29E] active:bg-white/5"
            >
                <RxCross2 className="size-5" aria-hidden />
            </button>
        </div>
    );
}
