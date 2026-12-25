export default function AmountInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    return (
        <div className="flex flex-col items-center gap-1">
            <label htmlFor="amount" className="text-sm font-semibold text-[#A8A29E]">Amount</label>
            <div className="flex items-baseline justify-center gap-2">
                <span aria-hidden className="text-4xl font-bold text-[#A8A29E]">€</span>
                <input
                    id="amount"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0.00"
                    value={value}
                    // solo números y un separador decimal
                    onChange={(e) => onChange(e.target.value.replace(/[^0-9.,]/g, ""))}
                    className="w-44 bg-transparent text-6xl font-extrabold tracking-tight text-white tabular-nums placeholder:text-white/20 focus:outline-none"
                />
            </div>
        </div>
    );
}
