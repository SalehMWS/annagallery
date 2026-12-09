import { ChevronLeft, ChevronRight } from "lucide-react";
import { faNum } from "@/lib/format";

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-3 border-t border-bone-200 p-4 text-sm">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} className="grid size-9 place-items-center rounded-full border border-bone-300 disabled:opacity-40">
        <ChevronRight className="size-4" />
      </button>
      <span>
        صفحه {faNum(page)} از {faNum(pages)}
      </span>
      <button disabled={page >= pages} onClick={() => onChange(page + 1)} className="grid size-9 place-items-center rounded-full border border-bone-300 disabled:opacity-40">
        <ChevronLeft className="size-4" />
      </button>
    </div>
  );
}
