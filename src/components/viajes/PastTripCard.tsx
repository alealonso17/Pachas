import { FaCheck } from "react-icons/fa6";
import { MdArrowForwardIos } from "react-icons/md";
import {Link} from "react-router";

type PastTripCardProps = {
    name: string;
    slug: string;
    date: string;
    people: number;
    price: string;
    status: "Settled" | "Pending" | "Cancelled";
};

export default function PastTripCard({ name, slug, date, people, price, status }: PastTripCardProps) {
    return (
        <Link to={`/data-viaje/${slug}`} className="flex  border border-[#23201E] rounded-3xl p-4  bg-[#1C1918] justify-between">
            <div className="flex flex-col gap-2">
                <p className="text-white text-xl font-semibold">{name}</p>
                <p className="text-[#A8A29E] opacity-75 text-sm">{date} · {people} people</p>
            </div>


            <div className="flex items-center gap-2">
                <div className="flex flex-col items-end gap-1">
                    <p className="text-white text-xl font-semibold">{price}</p>
                    {status === "Settled" ? (
                        <div className="flex items-center justify-end gap-1.5 text-[#A8A29E]">
                            <FaCheck aria-hidden className="size-3" />
                            <p className="text-sm">Settled</p>
                        </div>
                    ) : (
                        // aún queda alguna deuda: píldora en rojo suave
                        <p className="flex items-center gap-1.5 self-end rounded-full bg-red-400/10 px-2.5 py-0.5 text-xs font-semibold text-red-300">
                            <span aria-hidden className="size-1.5 rounded-full bg-red-300" />
                            Not settled yet
                        </p>
                    )}
                </div>
                <MdArrowForwardIos className="text-white opacity-55" />
            </div>


        </Link>
    )
}