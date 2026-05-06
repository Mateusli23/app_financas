import Link from "next/link";
import { ArrowRight, BarChart3, Filter, FileDown, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: BarChart3,
    title: "Dashboard visual",
    description:
      "Cards de receita, despesa e saldo + gráfico de pizza por categoria com Recharts.",
  },
  {
    icon: Filter,
    title: "Filtros e busca",
    description:
      "Filtre por mês, ano e categoria, e busque transações por descrição.",
  },
  {
    icon: FileDown,
    title: "Exportação CSV",
    description:
      "Exporte as transações filtradas para .csv com um clique — pronto para o Excel.",
  },
  {
    icon: ShieldCheck,
    title: "Privado por padrão",
    description:
      "Auth via Supabase e Row Level Security: cada usuário só vê os próprios dados.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold">
              F
            </div>
            <span className="font-semibold">Finanças Pessoais</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost">
              <Link href="/login">Entrar</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Criar conta</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container flex-1 flex flex-col items-center justify-center text-center py-20 md:py-28">
        <span className="inline-flex items-center rounded-full border bg-muted px-3 py-1 text-xs font-medium">
          ✨ Construído com Next.js + Supabase + shadcn/ui
        </span>
        <h1 className="mt-6 text-4xl md:text-6xl font-bold tracking-tight max-w-3xl">
          Suas finanças pessoais em um só lugar.
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
          Registre receitas e despesas, categorize com um clique e visualize
          seu saldo em tempo real. Simples, visual e responsivo — no celular ou
          no desktop.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Button asChild size="lg">
            <Link href="/signup">
              Começar agora <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">Já tenho conta</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/30">
        <div className="container py-16">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <CardContent className="pt-6">
                  <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Finanças Pessoais — feito com Claude Code.
        </div>
      </footer>
    </div>
  );
}
