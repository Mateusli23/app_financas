"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, FileDown, Pencil, Trash2, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CATEGORIES } from "@/lib/constants";
import type { Transaction } from "@/lib/types";
import { formatCurrency, formatDateBR } from "@/lib/utils";
import { transactionsToCsv, downloadCsv } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TransactionDialog } from "./transaction-dialog";

const ALL = "__all__";

function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function TransactionsClient() {
  const supabase = useMemo(() => createClient(), []);

  const [rows, setRows] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros
  const [month, setMonth] = useState<string>(currentMonthStr()); // YYYY-MM ou ""
  const [category, setCategory] = useState<string>(ALL);
  const [search, setSearch] = useState("");

  // Modal
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .order("occurred_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setRows([]);
    } else {
      setRows((data ?? []) as Transaction[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Aplica filtros em memória — dataset por usuário tende a ser pequeno.
  const filtered = useMemo(() => {
    return rows.filter((t) => {
      if (month) {
        const ym = t.occurred_at.slice(0, 7);
        if (ym !== month) return false;
      }
      if (category !== ALL && t.category !== category) return false;
      if (search.trim()) {
        const needle = search.trim().toLowerCase();
        if (!t.description.toLowerCase().includes(needle)) return false;
      }
      return true;
    });
  }, [rows, month, category, search]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of filtered) {
      if (t.type === "income") income += Number(t.amount);
      else expense += Number(t.amount);
    }
    return { income, expense, balance: income - expense };
  }, [filtered]);

  async function handleDelete(id: string) {
    if (!confirm("Excluir esta transação?")) return;
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) {
      alert("Erro ao excluir: " + error.message);
      return;
    }
    setRows((r) => r.filter((t) => t.id !== id));
  }

  function handleExportCsv() {
    if (filtered.length === 0) {
      alert("Nada para exportar com os filtros atuais.");
      return;
    }
    const csv = transactionsToCsv(filtered);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`transacoes-${stamp}.csv`, csv);
  }

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }
  function openEdit(t: Transaction) {
    setEditing(t);
    setDialogOpen(true);
  }

  function clearFilters() {
    setMonth("");
    setCategory(ALL);
    setSearch("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Transações</h1>
          <p className="text-muted-foreground">
            Gerencie receitas e despesas, filtre e exporte para CSV.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCsv}>
            <FileDown className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Nova
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-3 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="filter-month">Mês</Label>
              <Input
                id="filter-month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Todas</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="filter-search">Buscar descrição</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="filter-search"
                  className="pl-9"
                  placeholder="Ex.: mercado, uber..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Limpar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Resumo dos filtrados */}
      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryStat label="Receitas" value={totals.income} accent="text-emerald-600" />
        <SummaryStat label="Despesas" value={totals.expense} accent="text-rose-600" />
        <SummaryStat
          label="Saldo"
          value={totals.balance}
          accent={totals.balance >= 0 ? "text-blue-600" : "text-rose-600"}
        />
      </div>

      {/* Tabela */}
      <Card>
        <CardHeader>
          <CardTitle>
            {filtered.length} transaç{filtered.length === 1 ? "ão" : "ões"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <p className="text-sm text-destructive mb-3">
              Erro: {error}. Confirme se o schema SQL foi aplicado.
            </p>
          )}

          {loading ? (
            <p className="text-sm text-muted-foreground">Carregando...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma transação encontrada.
            </p>
          ) : (
            <>
              {/* Tabela em desktop */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Data</th>
                      <th className="py-2 pr-4 font-medium">Descrição</th>
                      <th className="py-2 pr-4 font-medium">Categoria</th>
                      <th className="py-2 pr-4 font-medium">Tipo</th>
                      <th className="py-2 pr-4 font-medium text-right">Valor</th>
                      <th className="py-2 pl-4 font-medium text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t) => (
                      <tr key={t.id} className="border-b last:border-0">
                        <td className="py-3 pr-4 whitespace-nowrap">
                          {formatDateBR(t.occurred_at)}
                        </td>
                        <td className="py-3 pr-4">{t.description}</td>
                        <td className="py-3 pr-4">
                          <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs">
                            {t.category}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          {t.type === "income" ? "Receita" : "Despesa"}
                        </td>
                        <td
                          className={
                            t.type === "income"
                              ? "py-3 pr-4 text-right font-medium text-emerald-600 whitespace-nowrap"
                              : "py-3 pr-4 text-right font-medium text-rose-600 whitespace-nowrap"
                          }
                        >
                          {t.type === "income" ? "+" : "−"}
                          {formatCurrency(Number(t.amount))}
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <div className="inline-flex gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => openEdit(t)}
                              aria-label="Editar"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(t.id)}
                              aria-label="Excluir"
                            >
                              <Trash2 className="h-4 w-4 text-rose-600" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Cards em mobile */}
              <ul className="md:hidden divide-y">
                {filtered.map((t) => (
                  <li key={t.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium truncate">{t.description}</p>
                        <span
                          className={
                            t.type === "income"
                              ? "text-sm font-semibold text-emerald-600 whitespace-nowrap"
                              : "text-sm font-semibold text-rose-600 whitespace-nowrap"
                          }
                        >
                          {t.type === "income" ? "+" : "−"}
                          {formatCurrency(Number(t.amount))}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatDateBR(t.occurred_at)} · {t.category}
                      </p>
                      <div className="flex gap-1 mt-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(t)}>
                          <Pencil className="h-3.5 w-3.5 mr-1" /> Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(t.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1 text-rose-600" /> Excluir
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>

      <TransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        onSaved={(saved, mode) => {
          setRows((r) => {
            if (mode === "create") return [saved, ...r];
            return r.map((x) => (x.id === saved.id ? saved : x));
          });
        }}
      />
    </div>
  );
}

function SummaryStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`text-xl font-bold mt-1 ${accent}`}>{formatCurrency(value)}</p>
      </CardContent>
    </Card>
  );
}
