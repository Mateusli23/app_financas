import Link from "next/link";
import { ArrowDown, ArrowUp, Wallet, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateBR } from "@/lib/utils";
import type { Transaction } from "@/lib/types";
import { CategoryPieChart } from "@/components/dashboard/category-pie-chart";

function monthRange(date = new Date()) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const start = new Date(y, m, 1);
  const end = new Date(y, m + 1, 0);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  return { start: fmt(start), end: fmt(end) };
}

export default async function DashboardPage() {
  const supabase = createClient();
  const { start, end } = monthRange();

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .gte("occurred_at", start)
    .lte("occurred_at", end)
    .order("occurred_at", { ascending: false });

  const transactions = (data ?? []) as Transaction[];

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;

  // Agrupa despesas por categoria para o gráfico de pizza.
  const byCategory = transactions
    .filter((t) => t.type === "expense")
    .reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + Number(t.amount);
      return acc;
    }, {});
  const pieData = Object.entries(byCategory).map(([name, value]) => ({
    name,
    value,
  }));

  const monthLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground capitalize">{monthLabel}</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/transactions">
            <Plus className="h-4 w-4 mr-2" />
            Nova transação
          </Link>
        </Button>
      </div>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6 text-sm text-destructive">
            Erro ao carregar dados: {error.message}. Verifique se o schema SQL foi
            aplicado no Supabase.
          </CardContent>
        </Card>
      )}

      {/* Cards de resumo */}
      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title="Receita Total"
          value={totalIncome}
          icon={<ArrowUp className="h-4 w-4 text-emerald-600" />}
          accent="text-emerald-600"
        />
        <SummaryCard
          title="Despesa Total"
          value={totalExpense}
          icon={<ArrowDown className="h-4 w-4 text-rose-600" />}
          accent="text-rose-600"
        />
        <SummaryCard
          title="Saldo"
          value={balance}
          icon={<Wallet className="h-4 w-4 text-blue-600" />}
          accent={balance >= 0 ? "text-blue-600" : "text-rose-600"}
        />
      </div>

      {/* Gráfico + lista recente */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Despesas por categoria</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryPieChart data={pieData} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Transações recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma transação neste mês ainda.{" "}
                <Link
                  href="/dashboard/transactions"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Adicionar a primeira
                </Link>
              </p>
            ) : (
              <ul className="divide-y">
                {transactions.slice(0, 6).map((t) => (
                  <li key={t.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{t.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateBR(t.occurred_at)} · {t.category}
                      </p>
                    </div>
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
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  accent,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${accent}`}>{formatCurrency(value)}</div>
      </CardContent>
    </Card>
  );
}
