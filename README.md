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

### Passo a passo

1. **Faça push para o GitHub** (este repo já está em [github.com/Mateusli23/app_financas](https://github.com/Mateusli23/app_financas))

2. **Importe na Vercel**: acesse [vercel.com/new](https://vercel.com/new), selecione o repositório `app_financas` e clique em **Import**

3. **Configure as variáveis de ambiente** na tela de import (ou depois em **Project Settings → Environment Variables**):

   | Nome | Valor | Ambiente |
   |------|-------|----------|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://SEU-PROJETO.supabase.co` | Production, Preview, Development |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | sua publishable key (`sb_publishable_...`) | Production, Preview, Development |

4. **Clique em Deploy** — A Vercel detecta o Next.js automaticamente, sem `vercel.json` ou config extra. O build leva ~2 minutos.

5. **Configure URLs no Supabase** depois do deploy:
   - Vá em **Supabase → Authentication → URL Configuration**
   - **Site URL**: `https://seu-projeto.vercel.app`
   - **Redirect URLs**: adicione `https://seu-projeto.vercel.app/**`
   - Isso permite que e-mails de confirmação/reset apontem pro domínio certo.

6. **Aplicar o schema SQL** no Supabase (caso ainda não tenha): cole [supabase/schema.sql](supabase/schema.sql) no SQL Editor.

### CI/CD automático

A Vercel já fica conectada ao GitHub. Cada `git push` em `main` dispara um deploy de produção; cada PR vira um preview com URL única. Não precisa configurar nada além disso.

---

## 🔒 Segurança

Este projeto segue boas práticas de segurança para apps Next.js + Supabase. **Nenhum segredo do servidor é exposto no frontend.**

### O que está protegido

| Camada | Mecanismo |
|--------|-----------|
| **Chaves não vão pro Git** | `.env.local` está no `.gitignore`. Apenas `.env.local.example` (template sem valores) é versionado. |
| **Banco de dados** | **Row Level Security** habilitado em `transactions`. Cada policy filtra por `auth.uid() = user_id` — usuário A nunca lê/escreve dados de usuário B, mesmo se a chave vazar. |
| **Sessões** | Cookies HTTP-only gerenciados pelo `@supabase/ssr`. Token de acesso não fica em `localStorage`. |
| **Headers HTTP** | [next.config.mjs](next.config.mjs) injeta `X-Frame-Options: DENY` (anti-clickjacking), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy` restritivo em todas as rotas. |
| **Middleware** | Rotas `/dashboard/*` exigem sessão válida. Sem auth → redirect para `/login`. Verificação dupla em [app/dashboard/layout.tsx](app/dashboard/layout.tsx). |

### Sobre as variáveis `NEXT_PUBLIC_*`

⚠️ **Variáveis com prefixo `NEXT_PUBLIC_` são embutidas no JavaScript que vai pro navegador.** Use esse prefixo apenas para valores que **podem ser públicos**.

Para este projeto:

- ✅ **`NEXT_PUBLIC_SUPABASE_URL`** — público por design. É só a URL do projeto.
- ✅ **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** (publishable key, formato `sb_publishable_...`) — projetada pela Supabase para ficar no client-side. **A segurança vem do RLS no banco**, não de esconder a chave. Esta chave só permite operações que as policies de RLS autorizam.

### ❌ O que NUNCA deve ir pro client (e não está neste projeto)

- 🚫 **Service Role Key** (`sb_secret_...` / `service_role`) — bypassa todo o RLS. Usar **somente** em código server-only (ex.: API Routes, Edge Functions, scripts admin) com prefixo **sem** `NEXT_PUBLIC_`.
- 🚫 Senhas, tokens privados de APIs externas, chaves de pagamento, etc.

Se um dia você precisar dessas chaves (ex.: webhook do Stripe, função admin), guarde-as em variáveis sem `NEXT_PUBLIC_` e use-as apenas em `route.ts` / Server Actions / Edge Functions.

### Em caso de vazamento de chave

Se uma chave for exposta acidentalmente (commit, screenshot, etc.), **rotacione imediatamente** em **Supabase → Project Settings → API → Rotate keys**, atualize na Vercel (Project Settings → Environment Variables) e dispare um redeploy.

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
