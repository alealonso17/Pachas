import { MdArrowForwardIos } from "react-icons/md";
import {NameIcon, TwoNameIcons} from "../NameIcon";
import { Link } from "react-router";

export type persona = {
    name : string, 
    color : string
}

export default function OngoingTripCard({people, total, date, expenses, name, slug}: {name : string, slug : string, people: persona[], total: string, date: string, expenses: number}) {

    return (
        <Link to={`/data-viaje/${slug}`} className="flex flex-col border border-[#23201E] rounded-3xl  h-60 w-auto border-rounded bg-[#1C1918] active:scale-[0.98] transition-transform" >
            <section className="flex flex-col px-4 py-2 justify-around h-full">
                <div>
                    <h2 className="text-2xl font-bold text-white">{name}</h2>
                    <p className="text-[#A8A29E] opacity-75 text-sm mb-2"> {`${date} · ${expenses} expense/s`}</p>
                    {people.length > 1 ? <TwoNameIcons people={people} /> : <NameIcon name={people[0].name} hex={people[0].color} />} 
                </div>

                <div>
                    <p className="text-[#A8A29E] opacity-75 text-sm">Trip Total</p>
                    <p className="text-3xl font-bold text-white">{total}</p>
                </div>

                <div className="flex gap-2 bg-[#2E0F65] w-full h-auto p-3 rounded-2xl  items-center justify-around">
                    <p className="text-white opacity-55 font-semibold">Maddie owes Alex €34.70</p>
                    <MdArrowForwardIos className="text-white opacity-55" />
                </div>
            </section>

        </Link>
    )

}