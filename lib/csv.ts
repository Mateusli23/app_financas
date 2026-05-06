import type { Transaction } from "./types";

const HEADERS = ["Data", "Descrição", "Categoria", "Tipo", "Valor"];

function escapeCsv(value: string): string {
  // Sempre entre aspas duplas; aspas internas duplicadas (RFC 4180).
  return `"${value.replace(/"/g, '""')}"`;
}

export function transactionsToCsv(rows: Transaction[]): string {
  const lines = [HEADERS.map(escapeCsv).join(",")];

  for (const t of rows) {
    const tipo = t.type === "income" ? "Receita" : "Despesa";
    const valor = Number(t.amount).toFixed(2).replace(".", ",");
    lines.push(
      [
        escapeCsv(t.occurred_at),
        escapeCsv(t.description),
        escapeCsv(t.category),
        escapeCsv(tipo),
        escapeCsv(valor),
      ].join(",")
    );
  }

  return lines.join("\r\n");
}

export function downloadCsv(filename: string, csv: string): void {
  // BOM para Excel reconhecer acentuação UTF-8.
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
