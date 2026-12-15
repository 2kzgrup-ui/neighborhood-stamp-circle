import { Check } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="grid size-8 shrink-0 place-items-center rounded-[0.6rem] bg-primary text-brand">
        <span className="grid size-5 place-items-center rounded-full border-[1.5px] border-dashed border-brand">
          <Check className="size-3" strokeWidth={3.5} />
        </span>
      </span>
      {!compact && <span className="font-display text-xl font-semibold tracking-tight">Selly</span>}
    </span>
  );
}
