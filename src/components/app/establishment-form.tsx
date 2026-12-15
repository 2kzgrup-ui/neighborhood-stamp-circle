import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES } from "@/lib/catalog";
import type { EstablishmentInput } from "@/lib/loyalty";
import { TextField } from "./bits";

const empty: EstablishmentInput = {
  name: "",
  category: "Cafeteria",
  address: "",
  phone: "",
  ownerName: "",
  email: "",
};

export function EstablishmentForm({
  idPrefix,
  initial = empty,
  submitLabel,
  onSubmit,
}: {
  idPrefix: string;
  initial?: EstablishmentInput;
  submitLabel: string;
  onSubmit: (input: EstablishmentInput) => void;
}) {
  const [form, setForm] = useState(initial);
  const set = (key: keyof EstablishmentInput) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <TextField id={`${idPrefix}-nome`} label="Nome do estabelecimento" value={form.name} onChange={set("name")} required />
      <div className="grid gap-1.5">
        <Label htmlFor={`${idPrefix}-categoria`}>Categoria</Label>
        <Select value={form.category} onValueChange={set("category")}>
          <SelectTrigger id={`${idPrefix}-categoria`} className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="sm:col-span-2">
        <TextField id={`${idPrefix}-endereco`} label="Endereço" value={form.address} onChange={set("address")} />
      </div>
      <TextField id={`${idPrefix}-responsavel`} label="Responsável" value={form.ownerName} onChange={set("ownerName")} required />
      <TextField id={`${idPrefix}-telefone`} label="Telefone" type="tel" value={form.phone} onChange={set("phone")} />
      <div className="sm:col-span-2">
        <TextField id={`${idPrefix}-email`} label="E-mail de contato" type="email" value={form.email} onChange={set("email")} />
      </div>
      <Button type="submit" className="h-11 rounded-full sm:col-span-2 sm:justify-self-start sm:px-8">
        {submitLabel}
      </Button>
    </form>
  );
}
