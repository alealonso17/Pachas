import {Link} from "react-router";
import { FaPlus } from "react-icons/fa6";


export default function NewTripButton(){

    return(
        <Link to="/crear-viaje" className="flex justify-center items-center w-full h-16 bg-white gap-3 rounded-2xl">
            <FaPlus className="text-black" />
            <p className="text-black font-semibold text-lg">Create New Trip</p>
        </Link> 
    )
}
