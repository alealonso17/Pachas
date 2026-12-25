import { NameIcon } from "../NameIcon"


export default function MoneySpentCard({bgColor, textColor, iconBg, iconText, name, amount} : {bgColor : string, textColor : string, iconBg : string, iconText : string, name : string, amount : string}) {
    return (
        <div className= {`flex flex-col gap-4 justify-center items-start p-5 rounded-3xl w-full ${bgColor}`}>
            <div className = "flex gap-3 items-center">
                <NameIcon color={iconText} bgColor={iconBg} name = {name} size={30} />
                <p className = {`font-semibold ${textColor} text-[30]`} >{name}</p>
            </div>
            <div className="flex flex-col items-start w-full ">
                <p className = {`${textColor} text-sm `}>Paid</p>
                <p className = {`${textColor} text-2xl font-bold `} >{amount}</p>
            </div>
        </div>
    )

}