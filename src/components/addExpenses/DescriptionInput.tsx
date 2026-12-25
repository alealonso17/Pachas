export default function DescriptionInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    return (
        <div className="flex flex-col gap-2">
            <label htmlFor="description" className="font-semibold text-white">Description</label>
            <input
                id="description"
                type="text"
                autoComplete="off"
                placeholder="What was it for?"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-14 rounded-2xl bg-[#292524] px-5 text-lg font-semibold text-white placeholder:text-[#78716C] focus:outline-2 focus:outline-white/30"
            />
        </div>
    );
}
