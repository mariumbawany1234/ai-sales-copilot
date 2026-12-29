"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api";
import type { Field, Row } from "@/lib/crm";

interface Props {
  name: string;
  plural: string;
  fields: Field[];
}

export function CrudManager({ name, plural, fields }: Props) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [lookups, setLookups] = useState<Record<string, Row[]>>({});
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [confirm, setConfirm] = useState("");
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<Record<string, string>>();

  const load = useCallback(async () => {
    try {
      const sources = fields.flatMap((f) => (f.source ? [f.source] : []));
      const [main, ...others] = await Promise.all(
        [plural, ...sources].map((p) => api.get<Row[]>(`/crm/${p}?limit=200`)),
      );
      setRows(main.data);
      setLookups(Object.fromEntries(sources.map((s, i) => [s, others[i].data])));
    } catch (error) {
      setRows([]);
      toast.error(errorMessage(error));
    }
  }, [plural, fields]);
  useEffect(() => void load(), [load]);

  function open(row: Row | "new") {
    reset(Object.fromEntries(fields.map((f) => [f.key, String((row === "new" ? f.options?.[0] : row[f.key]) ?? "")])));
    setEditing(row);
  }

  const save = handleSubmit(async (values) => {
    const body = Object.fromEntries(
      fields.map((f) => [f.key, f.type === "number" ? Number(values[f.key] || 0) : values[f.key]?.trim() || null]),
    );
    try {
      if (editing === "new") await api.post(`/crm/${name}`, body);
      else if (editing) await api.put(`/crm/${name}/${editing.id}`, body);
      toast.success("Saved.");
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  async function remove(id: string) {
    if (confirm !== id) return setConfirm(id);
    try {
      await api.delete(`/crm/${name}/${id}`);
      toast.success("Deleted.");
      await load();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  const label = (row: Row) => String(row.name ?? row.title);
  const show = (f: Field, row: Row) => {
    const value = row[f.key];
    if (!f.source) return value ?? "—";
    const match = lookups[f.source]?.find((r) => r.id === value);
    return match ? label(match) : "—";
  };
  const columns = fields.filter((f) => f.column);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => open("new")}><Plus size={16} />New {name}</Button>
      </div>
      {editing && (
        <Card>
          <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <label key={f.key} className={`space-y-1 text-sm text-zinc-400 ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
                {f.label}
                {f.source || f.options ? (
                  <select className="field" {...register(f.key)}>
                    {f.source && <option value="">None</option>}
                    {f.options?.map((o) => <option key={o}>{o}</option>)}
                    {f.source && lookups[f.source]?.map((r) => <option key={r.id} value={r.id}>{label(r)}</option>)}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea className="field" required={f.required} maxLength={f.key === "next_step" ? 500 : 2000} {...register(f.key)} />
                ) : (
                  <input className="field" type={f.type ?? "text"} min={0} step="any" maxLength={100} required={f.required} {...register(f.key)} />
                )}
              </label>
            ))}
            <div className="flex gap-2 sm:col-span-2">
              <Button disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save"}</Button>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}
      <Card className="overflow-x-auto p-0">
        {!rows ? (
          <div className="h-40 animate-pulse" />
        ) : rows.length === 0 ? (
          <p className="p-10 text-center text-sm text-zinc-500">No {plural} yet. Add your first one.</p>
        ) : (
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-white/10 text-zinc-500">
              <tr>{columns.map((f) => <th key={f.key} className="p-3 font-medium">{f.label}</th>)}<th /></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  {columns.map((f) => <td key={f.key} className="p-3">{show(f, row)}</td>)}
                  <td className="whitespace-nowrap p-3 text-right">
                    <button aria-label="Edit" className="p-2 text-zinc-400 hover:text-white" onClick={() => open(row)}><Pencil size={15} /></button>
                    <button aria-label="Delete" className="p-2 text-zinc-400 hover:text-red-400" onClick={() => remove(row.id)}>
                      {confirm === row.id ? <span className="text-red-400">Confirm?</span> : <Trash2 size={15} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
