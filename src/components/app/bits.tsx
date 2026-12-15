import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronsUpDown,
  CreditCard,
  Gift,
  Minus,
  Plus,
  Store,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateTime, MOVEMENT_LABELS } from "@/lib/catalog";
import { INTEGRATIONS, isIntegrationAvailable } from "@/lib/integrations";
import type { AppData, Movement, MovementType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  highlight = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-card p-4",
        highlight && "border-transparent bg-brand text-brand-foreground",
      )}
    >
      <p className={cn("text-sm", highlight ? "opacity-80" : "text-muted-foreground")}>{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold tabular-nums">{value}</p>
      {hint && (
        <p className={cn("mt-1 text-xs", highlight ? "opacity-70" : "text-muted-foreground")}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-secondary">
        <Icon className="size-5" />
      </span>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="h-11"
      />
    </div>
  );
}

export function Switcher({
  label,
  items,
  currentId,
  onSelect,
  footer,
}: {
  label: string;
  items: { id: string; name: string }[];
  currentId: string | null;
  onSelect: (id: string) => void;
  footer?: ReactNode;
}) {
  const current = items.find((item) => item.id === currentId);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="max-w-48 rounded-full" aria-label={label}>
          <span className="truncate">{current?.name ?? label}</span>
          <ChevronsUpDown className="opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-80 w-64 overflow-y-auto">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        {items.map((item) => (
          <DropdownMenuItem key={item.id} onSelect={() => onSelect(item.id)}>
            <span className="truncate">{item.name}</span>
            {item.id === currentId && <Check className="ml-auto size-4" />}
          </DropdownMenuItem>
        ))}
        {footer && (
          <>
            <DropdownMenuSeparator />
            {footer}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const MOVEMENT_ICONS: Record<MovementType, LucideIcon> = {
  cartao_emitido: CreditCard,
  selo_adicionado: Plus,
  selo_removido: Minus,
  recompensa_resgatada: Gift,
};

export function MovementList({
  data,
  movements,
  show,
}: {
  data: AppData;
  movements: Movement[];
  show: "cliente" | "estabelecimento";
}) {
  if (movements.length === 0) {
    return <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">Nenhuma movimentação ainda.</p>;
  }
  return (
    <ul className="divide-y rounded-2xl border bg-card">
      {movements.map((movement) => {
        const Icon = MOVEMENT_ICONS[movement.type];
        const card = data.cards.find((c) => c.id === movement.cardId);
        const program = data.programs.find((p) => p.id === card?.programId);
        const who =
          show === "cliente"
            ? data.customers.find((c) => c.id === movement.customerId)?.name
            : data.establishments.find((e) => e.id === movement.establishmentId)?.name;
        return (
          <li key={movement.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3.5">
            <span
              className={cn(
                "grid size-9 place-items-center rounded-full bg-secondary",
                movement.type === "recompensa_resgatada" && "bg-brand text-brand-foreground",
                movement.type === "selo_removido" && "bg-destructive/10 text-destructive",
              )}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{MOVEMENT_LABELS[movement.type]}</p>
              <p className="truncate text-xs text-muted-foreground">
                {[who, program?.name, movement.note].filter(Boolean).join(" · ")}
              </p>
            </div>
            <time className="shrink-0 text-xs text-muted-foreground">
              {formatDateTime(movement.createdAt)}
            </time>
          </li>
        );
      })}
    </ul>
  );
}

export function IntegrationsPanel() {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {INTEGRATIONS.map((integration) => (
        <li
          key={integration.id}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-dashed p-4"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium">{integration.name}</p>
            <p className="text-xs text-muted-foreground">{integration.description}</p>
          </div>
          <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {isIntegrationAvailable(integration.id) ? "Disponível" : "Em breve"}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function MissingProfile({
  icon,
  title,
  text,
  to,
  cta,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  to: "/cliente/cadastro" | "/comerciante/estabelecimento";
  cta: string;
}) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      text={text}
      action={
        <Button asChild className="h-11 rounded-full px-6">
          <Link to={to}>{cta}</Link>
        </Button>
      }
    />
  );
}

export function NoEstablishment() {
  return (
    <MissingProfile
      icon={Store}
      title="Cadastre seu estabelecimento"
      text="Com o estabelecimento cadastrado você cria cartões e começa a dar selos."
      to="/comerciante/estabelecimento"
      cta="Cadastrar estabelecimento"
    />
  );
}
