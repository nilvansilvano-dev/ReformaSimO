# Arquitetura — ReformaSim

**Atualizado em:** 2026-06-26
**Baseado no ADR:** v1.0

---

## 1. Contexto (o que o sistema é)

ReformaSim é uma plataforma web de simulação tributária que calcula o impacto da Reforma Tributária brasileira (LC 214/2025) nos 4 regimes fiscais (LR, LP, SNC, SNS). O usuário informa os dados financeiros da empresa e recebe uma DRE comparativa (antes/depois da reforma) por regime, mais uma tabela resumo indicando qual regime resulta em menor carga tributária e maior lucro líquido. O acesso é controlado: novos usuários aguardam aprovação do administrador (modelo de monetização).

```mermaid
graph TD
    Contador[Contador / Consultor] -->|HTTPS| Frontend[Frontend HTML/JS]
    Admin[Administrador] -->|HTTPS| Frontend
    Frontend -->|JWT + REST| API[ASP.NET Core Minimal API]
    API -->|EF Core| DB[(PostgreSQL)]
```

---

## 2. Componentes (os módulos e suas fronteiras)

```mermaid
graph LR
    UI[Frontend\nHTML/CSS/JS] -->|REST /api/simular| Simulador[Calculadora\nTributária]
    UI -->|REST /api/auth| Auth[Autenticação\nJWT]
    UI -->|REST /api/admin| Admin[Painel Admin]
    Simulador --> Dominio[Domínio\nRegimes + DRE]
    Auth --> Infra[Infra\nPostgreSQL + EF Core]
    Admin --> Infra
    Dominio --> Infra
```

| Módulo | Responsabilidade | Pode importar de | NÃO pode importar de |
|---|---|---|---|
| Frontend (UI) | Formulário de entrada, renderização de DRE e tabela comparativa | — (arquivos estáticos) | Lógica de cálculo |
| Auth | Login, cadastro, geração/validação de JWT | Infra | Calculadora, Admin |
| Calculadora Tributária | Lógica de cálculo dos 4 regimes (antes/depois da reforma) | Domínio | Auth, Infra diretamente |
| Domínio | Modelos: Empresa, Regime, DRE, Alíquota | — | Auth, Infra |
| Admin | Listagem, ativação/bloqueio e exclusão de usuários | Infra | Calculadora |
| Infra | PostgreSQL via EF Core, entidades de banco | — | Domínio, Auth, Calculadora |

---

## 3. Invariantes de arquitetura

Regras estruturais que não podem ser violadas sem virar uma decisão registrada:

- [x] A Calculadora Tributária não importa de módulos de Auth ou Infra diretamente
- [x] Nenhum endpoint de simulação (`/api/simular`) é acessível sem JWT válido
- [x] O Frontend não contém fórmulas tributárias — apenas consome a API
- [x] Novos usuários têm `Ativo = false` por padrão até aprovação do admin

---

## 4. Fitness Functions (regras vivas, checadas por fase)

| Fitness Function | Como checar (agente) | Status última revisão |
|---|---|---|
| Calculadora não importa de Auth/Infra | Grep de usings na classe Calculadora | — |
| `/api/simular` retorna 401 sem JWT | Chamada manual sem token | — |
| Frontend sem fórmulas tributárias | Grep de operações de cálculo no JS | — |
| Novo usuário `Ativo = false` por padrão | Cadastro + tentativa de login imediata | — |

---

## 5. Desvios conhecidos do ADR

- Nenhum desvio registrado (sistema em fase de planejamento)
