export const CATEGORIES = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Lazer",
  "Saúde",
  "Educação",
  "Salário",
  "Freelance",
  "Outros",
] as const;

export type Category = (typeof CATEGORIES)[number];

// Paleta usada no gráfico de pizza — mantém um tom por categoria.
export const CATEGORY_COLORS: Record<Category, string> = {
  Alimentação: "#ef4444",
  Transporte: "#f59e0b",
  Moradia: "#8b5cf6",
  Lazer: "#ec4899",
  Saúde: "#10b981",
  Educação: "#3b82f6",
  Salário: "#22c55e",
  Freelance: "#14b8a6",
  Outros: "#64748b",
};
