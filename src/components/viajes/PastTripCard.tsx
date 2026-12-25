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
                <div className="flex flex-col gap-1">
                    <p className="text-white text-xl font-semibold">{price}</p>
                    <div className="flex items-center gap-2">
                        <p className="text-[#A8A29E] opacity-75 text-sm">{status}</p>
                        <FaCheck className="text-[#A8A29E] opacity-75" />
                    </div>
                </div>
                <MdArrowForwardIos className="text-white opacity-55" />
            </div>


        </Link>
    )
}