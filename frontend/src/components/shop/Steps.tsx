export function Steps({ current }: { current: number }) {
  const steps = ["سبد خرید", "اطلاعات ارسال", "پرداخت"];
  return (
    <ol className="mx-auto mb-10 flex max-w-xl items-center">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-2">
            <span
              className={`grid size-9 place-items-center rounded-full text-sm font-bold ${i <= current ? "bg-turq-600 text-white" : "bg-bone-200 text-ink-soft"}`}
            >
              {["۱", "۲", "۳"][i]}
            </span>
            <span className={`text-xs ${i <= current ? "font-bold text-ink" : "text-ink-soft"}`}>{s}</span>
          </div>
          {i < steps.length - 1 && <span className={`mx-2 mb-6 h-0.5 flex-1 rounded ${i < current ? "bg-turq-500" : "bg-bone-300"}`} />}
        </li>
      ))}
    </ol>
  );
}
