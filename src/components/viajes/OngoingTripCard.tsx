import { MdArrowForwardIos } from "react-icons/md";
import {NameIcon, TwoNameIcons} from "../NameIcon";
import { Link } from "react-router";

export type persona = {
    name : string, 
    color : string
}

// balance: la primera deuda pendiente (o null si nadie debe nada)
export type OngoingBalance = { text: string; hex: string; more: number } | null;

export default function OngoingTripCard({people, total, date, expenses, name, slug, balance}: {name : string, slug : string, people: persona[], total: string, date: string, expenses: number, balance: OngoingBalance}) {

    return (
        <Link to={`/data-viaje/${slug}`} className="flex flex-col border border-[#23201E] rounded-3xl  h-auto w-auto border-rounded bg-[#1C1918] active:scale-[0.98] transition-transform" >
            <section className="flex flex-col px-4 py-5 gap-2 justify-around h-full">
                <div>
                    <h2 className="text-2xl font-bold text-white">{name}</h2>
                    <p className="text-[#A8A29E] opacity-75 text-sm mb-2"> {`${date} · ${expenses} expense/s`}</p>
                    {people.length > 1 ? <TwoNameIcons people={people} /> : <NameIcon name={people[0].name} hex={people[0].color} />} 
                </div>

                <div className="mb-2">
                    <p className="text-[#A8A29E] opacity-75 text-sm">Trip Total</p>
                    <p className="text-3xl font-bold text-white">{total}</p>
                </div>

                {balance ? (
                    // del color de quien debe; la letra en una versión clara del mismo tono
                    <div
                        className="flex gap-2 w-full h-auto p-3 rounded-2xl items-center justify-between"
                        style={{ backgroundColor: balance.hex, color: `color-mix(in srgb, ${balance.hex} 25%, white)` }}
                    >
                        <p className="font-semibold">
                            {balance.text}
                            {balance.more > 0 && <span className="opacity-70"> · +{balance.more} more</span>}
                        </p>
                        <MdArrowForwardIos aria-hidden className="shrink-0" />
                    </div>
                ) : (
                    <div className="flex gap-2 bg-[#292524] w-full h-auto p-3 rounded-2xl items-center justify-between">
                        <p className="text-[#A8A29E] font-semibold">All settled up</p>
                        <MdArrowForwardIos aria-hidden className="shrink-0 text-[#A8A29E]" />
                    </div>
                )}
            </section>

        </Link>
    )

}