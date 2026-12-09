import { Minus, Plus } from "lucide-react";
import { faNum } from "@/lib/format";

export function QtyStepper({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-full border border-bone-300 bg-white">
      <button onClick={() => onChange(value + 1)} disabled={value >= max} className="grid size-8 place-items-center rounded-full hover:bg-turq-50 disabled:opacity-30" aria-label="افزایش">
        <Plus className="size-3.5" />
      </button>
      <span className="w-7 text-center text-sm font-semibold">{faNum(value)}</span>
      <button onClick={() => onChange(value - 1)} disabled={value <= 1} className="grid size-8 place-items-center rounded-full hover:bg-turq-50 disabled:opacity-30" aria-label="کاهش">
        <Minus className="size-3.5" />
      </button>
    </div>
  );
}
