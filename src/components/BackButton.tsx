import {useNavigate} from "react-router";
import { MdArrowBackIos } from "react-icons/md";

export default function BackButton({href}: {href?: string}) {
    const navigate = useNavigate();

    const goBack = () => {
        if (href) navigate(href)
        else navigate(-1); 
    }

    return (
        <button onClick={goBack} className="flex items-center justify-center rounded-full size-12 bg-[#1C1918]  gap-2 text-[#A8A29E] opacity-75">
            <MdArrowBackIos className="translate-x-1" />
        </button>

    )
}