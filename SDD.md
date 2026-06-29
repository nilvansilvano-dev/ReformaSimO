# SDD — ReformaSim

**Data:** 2026-06-26
**Metodologia:** SDD com modelagem de domínio (DDD-lite)
**Baseado no ADR:** v1.0

---

## Estrutura de Arquivos Esperada

```
ReformaSim/
├── backend/
│   └── ReformaSim.Api/
│       ├── Program.cs                  ← Minimal API: rotas, DI, CORS, JWT
│       ├── appsettings.json            ← Configurações (JWT Key, DB Connection)
│       ├── Dominio/
│       │   ├── Empresa.cs              ← Modelo de entrada do cálculo
│       │   ├── ParametrosReforma.cs    ← Alíquotas IBS/CBS e tributos extintos
│       │   ├── ParametrosRegime.cs     ← Alíquotas específicas por regime
│       │   ├── LinhasDRE.cs            ← Linhas da DRE (enum + dto)
│       │   └── ResultadoSimulacao.cs   ← Saída completa: DREs + resumo comparativo
│       ├── Calculadora/
│       │   ├── CalculadoraLucroReal.cs
│       │   ├── CalculadoraLucroPresumido.cs
│       │   ├── CalculadoraSimplesComCredito.cs
│       │   └── CalculadoraSemCredito.cs
│       ├── Models/
│       │   ├── Usuario.cs              ← Entidade do banco
│       │   └── Dtos.cs                 ← DTOs de entrada/saída da API
│       ├── Services/
│       │   └── AuthService.cs          ← Geração e validação de JWT
│       └── Data/
│           └── AppDbContext.cs         ← EF Core + PostgreSQL
│
└── frontend/
    ├── login.html                      ← Tela de login e cadastro
    ├── index.html                      ← Simulador (formulário + resultados DRE)
    ├── admin.html                      ← Painel de gestão de usuários
    ├── app.js                          ← Lógica do simulador (chama API, renderiza DRE)
    ├── auth.js                         ← Login, cadastro, controle de JWT
    ├── admin.js                        ← Gestão de usuários (admin)
    ├── config.js                       ← URL da API (troca prod/dev)
    └── style.css                       ← Estilos globais
```

---

## Módulos

### 1. Auth (Autenticação)

**Responsabilidade:** login, cadastro, geração e validação de JWT. Controla se o usuário está ativo.

**Entrada:**
```
POST /api/auth/login    → { email: string, senha: string }
POST /api/auth/registrar → { nome: string, email: string, senha: string }
```

**Saída:**
```
login:     { token: string, nome: string, isAdmin: bool }  ou  401 / 403
registrar: { mensagem: string }  ou  400 (email já existe)
```

**Regras invioláveis:**
- Novo usuário sempre criado com `Ativo = false`
- Login só funciona se `Ativo = true`
- Senha armazenada como hash BCrypt — nunca em texto puro
- Token JWT com validade de 8 horas

---

### 2. Admin (Painel Administrativo)

**Responsabilidade:** listar usuários, ativar/bloquear, excluir. Somente acessível por `isAdmin = true`.

**Entrada:**
```
GET    /api/admin/usuarios            → (sem body; requer JWT + isAdmin)
PUT    /api/admin/usuarios/{id}/toggle → (sem body)
DELETE /api/admin/usuarios/{id}        → (sem body)
PUT    /api/admin/minha-conta          → { email?: string, senha?: string }
```

**Saída:**
```
GET:    [ { id, nome, email, ativo, isAdmin } ]
PUT/DELETE: { mensagem: string }  ou  403 / 404
```

**Regras invioláveis:**
- Admin não pode excluir nem bloquear a si mesmo
- Endpoint exige JWT válido com claim `isAdmin = true`

---

### 3. Domínio (Modelos de Cálculo)

**Responsabilidade:** definir os contratos de entrada e saída da calculadora. Sem lógica de cálculo — só estrutura de dados.

**Empresa (entrada do cálculo):**
```
fatProduto:         decimal  ← Faturamento Produtos (R$)
fatServico:         decimal  ← Faturamento Serviços (R$)
pctCmv:             decimal  ← CMV (% do faturamento)
pctCsv:             decimal  ← CSV (% do faturamento)
pctDespesas:        decimal  ← Despesas Operacionais (%)
valorDespesas:      decimal? ← Despesas em R$ (alternativa ao percentual)
pctDirCredito:      decimal  ← % Desp/Serv com direito a crédito IBS/CBS
```

**ParametrosReforma (alíquotas gerais):**
```
aliqIbsCbs:             decimal  ← Alíquota geral IBS/CBS (ex: 0.265)
aliqExtintosReceita:    decimal  ← Alíquota tributos extintos sobre receita (PIS/COFINS/ICMS/ISS/IPI)
aliqExtitosCmv:         decimal  ← Alíquota extintos sobre CMV
aliqExtintosServDesp:   decimal  ← Alíquota extintos sobre serviços/despesas
```

**ParametrosRegime (alíquotas específicas por regime):**
```
Lucro Real:
  lrAliqIrpjCsll:          decimal

Lucro Presumido:
  lpPctPresuncaoProd:      decimal
  lpPctPresuncaoServ:      decimal
  lpAliqIrpj:              decimal
  lpAliqCsll:              decimal

Simples Nacional c/ crédito:
  snAliqIrpjDas:           decimal
  snAliqCsllDas:           decimal
  snAliqCppDas:            decimal

Simples Nacional s/ crédito:
  snsAliqIbsCbsDas:        decimal  ← IBS/CBS embutido no DAS (ex: 0.065)
  snsAliqIrpjDas:          decimal
  snsAliqCsllDas:          decimal
```

**LinhasDRE (saída de cada regime):**
```
[ { descricao: string, valorAntes: decimal, pctAntes: decimal,
                       valorDepois: decimal, pctDepois: decimal } ]
```

**ResultadoSimulacao (saída total):**
```
regimes: [
  { regime: "LR" | "LP" | "SNC" | "SNS",
    dre: LinhasDRE[],
    totalImpostosAntes:  decimal,
    totalImpostosDepois: decimal,
    lucroLiquidoAntes:   decimal,
    lucroLiquidoDepois:  decimal }
]
resumo: [
  { regime, totalImpostosAntes, totalImpostosDepois, variacao,
    lucroLiquidoAntes, lucroLiquidoDepois }
]
```

---

### 4. Calculadora Tributária

**Responsabilidade:** receber `Empresa + ParametrosReforma + ParametrosRegime` e retornar `ResultadoSimulacao`. Toda a lógica de cálculo dos 4 regimes vive aqui.

**Entrada:**
```
POST /api/simular  (requer JWT)
Body: { empresa: Empresa, reforma: ParametrosReforma, regimes: ParametrosRegime }
```

**Saída:**
```
ResultadoSimulacao  ou  400 (dados inválidos) / 401 (sem JWT)
```

**Linhas da DRE calculadas (por regime, antes e depois):**
```
1. Receita Bruta
2. (-) Deduções / Impostos Extintos    ← ANTES: PIS/COFINS/ICMS/ISS/IPI  |  DEPOIS: IBS/CBS pago
3. (=) Receita Líquida
4. (-) CMV + CSV                        ← ajustado pós-reforma (redução dos extintos + IBS/CBS)
5. (=) Margem de Contribuição
6. (-) Despesas Operacionais            ← ajustadas pós-reforma
7. (=) Lucro Antes do IRPJ e CSLL
8. (-) IRPJ e CSLL
9. (=) Lucro Líquido
```

**Regras invioláveis:**
- Esta camada não importa de Auth nem de Infra diretamente
- Se `valorDespesas` for informado, ignora `pctDespesas` (valor absoluto tem precedência)
- Todos os valores monetários calculados com precisão decimal (não float)
- IBS/CBS no SNS é calculado com a alíquota efetiva dentro do DAS (não a alíquota base)

---

### 5. Frontend — Simulador

**Responsabilidade:** formulário de entrada dos dados + renderização das DREs + tabela resumo comparativa.

**Fluxo:**
```
1. Usuário faz login → recebe JWT → armazenado em localStorage
2. Preenche formulário (dados da empresa + parâmetros)
3. POST /api/simular com JWT no header
4. Renderiza: DRE de cada regime (antes/depois) + tabela comparativa
5. Tabela comparativa destaca: menor total de impostos + maior lucro líquido
6. O usuário decide qual regime adotar
```

**Regras invioláveis:**
- Nenhuma fórmula tributária no JavaScript — só chamada de API
- Se JWT expirar → redireciona para login
- Despesas: aceita % ou R$ (toggle no formulário); envia o campo correto para a API

---

## Contratos entre Módulos

| De | Para | O que passa | Formato |
|---|---|---|---|
| Frontend | Auth API | Credenciais de login | `{ email, senha }` → JWT |
| Frontend | Calculadora API | Dados da simulação | `{ empresa, reforma, regimes }` + JWT header |
| Calculadora API | Domínio | Modelos de entrada | Empresa + Parâmetros (C# records) |
| Domínio | Calculadora | Estrutura de dados | ResultadoSimulacao |
| Calculadora API | Frontend | Resultado da simulação | JSON: `ResultadoSimulacao` |
| Frontend | Admin API | Ações de gestão | JWT (admin) + id do usuário |

---

## Fora do Escopo Técnico

- Emissão de notas fiscais ou documentos fiscais
- Integração com sistemas contábeis externos (SPED, EFD, etc.)
- Histórico de simulações por usuário
- Exportação de PDF ou relatório
- Gestão de múltiplas empresas por usuário
- Integração com gateway de pagamento (próxima versão)
- Cálculo de INSS patronal, contribuições trabalhistas
- Módulo de chat / assistente IA

---

## Convenções Obrigatórias

- **Nomenclatura C#:** PascalCase para classes/métodos, camelCase para parâmetros. Prefixo `Calculadora` para classes de cálculo.
- **Nomenclatura JS:** camelCase. Prefixo `render` para funções que manipulam DOM. Prefixo `api` para chamadas HTTP.
- **Valores monetários:** `decimal` no C# (nunca `double` ou `float` em valores tributários).
- **Percentuais:** sempre entre 0 e 1 no backend (ex: 27% = 0.27). O frontend converte antes de enviar.
- **Tratamento de erro:** endpoints retornam `{ erro: string }` com status HTTP adequado. Frontend exibe mensagem amigável ao usuário.
- **JWT:** enviado no header `Authorization: Bearer <token>`. Frontend verifica expiração antes de cada chamada.
- **CORS:** configurado no `Program.cs` para aceitar apenas a origem do frontend em produção.
