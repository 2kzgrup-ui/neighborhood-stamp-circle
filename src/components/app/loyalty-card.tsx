import { Check, Gift } from "lucide-react";
import type { CardView } from "@/lib/selectors";
import type { CardTheme } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface LoyaltyCardProps {
  establishmentName: string;
  programName: string;
  rewardName: string;
  theme: CardTheme;
  stamps: number;
  stampsRequired: number;
  className?: string;
}

export const cardProps = (view: CardView): LoyaltyCardProps => ({
  establishmentName: view.establishment.name,
  programName: view.program.name,
  rewardName: view.reward.name,
  theme: view.program.theme,
  stamps: view.card.stamps,
  stampsRequired: view.program.stampsRequired,
});

export function LoyaltyCard(props: LoyaltyCardProps) {
  const { stamps, stampsRequired } = props;
  const remaining = Math.max(stampsRequired - stamps, 0);
  return (
    <div
      data-theme={props.theme}
      className={cn("loyalty-card rounded-3xl p-5 shadow-card", props.className)}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-widest opacity-70">
            {props.establishmentName}
          </p>
          <h3 className="truncate text-xl font-semibold">{props.programName}</h3>
        </div>
        <span className="shrink-0 rounded-full border border-current/25 px-2.5 py-1 text-xs font-semibold tabular-nums">
          {stamps}/{stampsRequired}
        </span>
      </div>
      <div
        className="mt-5 grid grid-cols-5 gap-2"
        role="img"
        aria-label={`${stamps} de ${stampsRequired} selos`}
      >
        {Array.from({ length: stampsRequired }, (_, i) => (
          <span
            key={i}
            data-on={i < stamps}
            className="stamp grid aspect-square max-h-12 w-full max-w-12 place-items-center justify-self-center rounded-full"
          >
            {i < stamps && <Check className="size-4" strokeWidth={3} />}
          </span>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm">
        <span className="flex min-w-0 items-center gap-2">
          <Gift className="size-4 shrink-0" />
          <span className="truncate">{props.rewardName}</span>
        </span>
        <span className="shrink-0 font-medium">
          {remaining === 0 ? "Pronto para resgatar" : `Faltam ${remaining}`}
        </span>
      </div>
    </div>
  );
}
