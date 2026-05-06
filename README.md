# 💰 Finanças Pessoais

Web app de gestão financeira pessoal — registre receitas e despesas, categorize, visualize um dashboard com gráficos e exporte para CSV.

Construído com **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, **Supabase** (Auth + PostgreSQL + RLS) e **Recharts**.

---

## ✨ Features

- 🔐 **Auth** com Supabase (e-mail/senha) e proteção de rotas via middleware
- 📊 **Dashboard** com cards (Receita, Despesa, Saldo) e gráfico de pizza por categoria
- ✏️ **CRUD** completo de transações (criar, editar, excluir)
- 🏷️ **9 categorias** pré-definidas
- 🔎 **Filtros** por mês, categoria e busca por descrição
- 📁 **Exportar CSV** das transações filtradas (compatível com Excel)
- 📱 **Responsivo** — tabela em desktop, cards em mobile
- 🛡️ **Row Level Security** — cada usuário só vê os próprios dados

---

## 🚀 Setup local

### 1) Instale as dependências

```bash
npm install
```

### 2) Configure o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Vá em **SQL Editor** → cole o conteúdo de [supabase/schema.sql](supabase/schema.sql) → **Run**
3. Em **Authentication → Providers → Email**, decida se quer exigir confirmação de e-mail (para teste rápido, desligue "Confirm email")
4. Copie a **Project URL** e a **anon public key** em **Project Settings → API**

### 3) Configure as variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.local.example .env.local
```

E preencha:

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA-ANON-KEY
```

### 4) Rode o app

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

---

## 🌐 Deploy na Vercel

1. Faça push para o GitHub
2. Importe o repositório em [vercel.com/new](https://vercel.com/new)
3. Adicione as variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` em **Environment Variables**
4. Deploy

> ⚠️ Em **Supabase → Authentication → URL Configuration**, adicione o domínio Vercel em **Site URL** e em **Redirect URLs**.

---

## 📁 Estrutura

```
app/
├── layout.tsx                 # Root layout
├── page.tsx                   # Landing page
├── globals.css                # Tailwind + tokens shadcn
├── login/page.tsx             # Login
├── signup/page.tsx            # Cadastro
└── dashboard/
    ├── layout.tsx             # Sidebar + auth guard server-side
    ├── page.tsx               # Overview (cards + pie chart)
    └── transactions/page.tsx  # CRUD + filtros + CSV

components/
├── ui/                        # shadcn/ui (button, input, card, dialog, select, label)
├── dashboard/
│   ├── shell.tsx              # Sidebar responsiva + logout
│   └── category-pie-chart.tsx # Recharts
└── transactions/
    ├── transactions-client.tsx
    └── transaction-dialog.tsx # Modal de criar/editar

lib/
├── supabase/
│   ├── client.ts              # Browser client
│   ├── server.ts              # Server client (RSC)
│   └── middleware.ts          # Refresh de sessão
├── constants.ts               # Categorias + cores
├── types.ts                   # Transaction
├── utils.ts                   # cn, formatCurrency, formatDateBR
└── csv.ts                     # Geração e download de CSV

supabase/
└── schema.sql                 # Tabela transactions + RLS

middleware.ts                  # Protege /dashboard/*
```

---

## 🧪 Como testar

1. Crie uma conta em `/signup`
2. Adicione algumas transações em **Transações** (mistura de receitas e despesas)
3. Volte ao **Dashboard** — veja os cards e o gráfico de pizza
4. Em **Transações**, brinque com filtros de mês/categoria/busca
5. Clique em **Exportar CSV** e abra o arquivo no Excel/Google Sheets

---

## 🛠️ Stack

| Camada       | Tecnologia                                |
| ------------ | ----------------------------------------- |
| Frontend     | Next.js 14 (App Router) + TypeScript      |
| Estilo       | Tailwind CSS + shadcn/ui + lucide-react   |
| Gráficos     | Recharts                                  |
| Backend/BaaS | Supabase (PostgreSQL + Auth + RLS)        |
| Deploy       | Vercel                                    |
| Dev          | Claude Code                               |

---

Feito com ❤️ usando Claude Code.
