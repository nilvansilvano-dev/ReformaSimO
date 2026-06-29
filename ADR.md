# ADR — ReformaSim

**Data:** 2026-06-26
**Baseado no PRD:** v1.0

---

## Núcleo do Domínio

- [ ] Dados (armazenamento, transformação, consulta)
- [ ] Fluxo (processo, pipeline, automação)
- [x] Regras de negócio (cálculos tributários por regime, comparação antes/depois da reforma)
- [x] UI/Experiência (formulário de entrada + DRE por regime + tabela comparativa)

---

## Complexidade de Estado

- [ ] **Simples** — poucos dados, poucos estados, fluxo linear
- [x] **Moderada** — múltiplos módulos (auth, cálculo, admin), estado compartilhado (usuário autenticado, parâmetros de simulação)
- [ ] **Alta** — estado distribuído, concorrência, muitas regras

---

## Ciclo de Vida Esperado

- [ ] **MVP descartável** — valida ideia, pode ser reescrito
- [x] **Produto de longo prazo** — será vendido para contadores, precisará de manutenção e evolução
- [ ] **Biblioteca/SDK** — vai ser consumido por outros projetos

---

## Consumidor

- [ ] Solo (só eu)
- [ ] Equipe pequena (2–5)
- [x] API pública / usuários externos (contadores e consultores fiscais que compram acesso)

---

## Decisão de Metodologia

**Escolha:** SDD com camada de domínio (DDD-lite) — Híbrido

**Justificativa:**
A spec de cálculo é clara e documentada na planilha Excel (favorece SDD — output previsível). Porém, o domínio tributário tem linguagem rica e precisa (Regime, DRE, Alíquota, CMV, CSV, IBS/CBS — definidos no CONTEXT.md), o que justifica modelagem de domínio explícita (DDD-lite) para evitar que termos ambíguos contaminem o código.

**Camada dominante:** SDD — a planilha é a especificação. Quando houver conflito entre modelagem de domínio e clareza da spec, a spec prevalece.

---

## Stack Decidida

| Camada | Tecnologia | Motivo |
|---|---|---|
| Frontend | HTML5 + CSS3 + JavaScript (Vanilla) | Sem curva de aprendizado de framework; funciona como arquivo estático |
| Backend | ASP.NET Core Minimal API (C#) | C# dominado pelo dev; Minimal API é mais enxuta que Controllers MVC |
| Banco de dados | PostgreSQL | Suporta concorrência de múltiplos usuários; gratuito; sem custo de licença |
| Autenticação | JWT Bearer Token | Padrão consolidado para API; stateless; validade configurável |
| Hash de senha | BCrypt.Net | Padrão seguro, disponível como pacote NuGet |
| ORM | Entity Framework Core | Integração nativa com ASP.NET Core; suporte a PostgreSQL via Npgsql |
| Hospedagem Backend | Railway (ou Render) | Deploy automático, tier gratuito para início, PostgreSQL incluso |
| Hospedagem Frontend | Netlify ou GitHub Pages | Arquivos estáticos, gratuito, CDN global |

---

## Decisões Descartadas

| Opção | Motivo da rejeição |
|---|---|
| React | Sem familiaridade; adiciona build step e complexidade desnecessária para o escopo |
| Vue | Mesmo motivo do React |
| Blazor Server / WASM | Curva de aprendizado nova; overhead para projeto solo |
| Node.js (backend) | Fora do ecossistema C# preferido pelo dev |
| SQLite | Limitação de concorrência para múltiplos usuários simultâneos em produção |
| SQL Server | Custo de licença; Express tem limite de 10GB; PostgreSQL entrega o mesmo via EF Core |
| Backend inexistente | Descartado quando ficou claro que há controle de acesso e monetização |

---

## Fitness Functions

| Fitness Function | Característica protegida | Como checar |
|---|---|---|
| Lógica de cálculo não importa de módulos de auth ou infra | Separação: domínio isolado | Grep de usings na camada de cálculo |
| Nenhum endpoint de simulação acessível sem JWT válido | Segurança: acesso controlado | Teste manual sem token → deve retornar 401 |
| Frontend não contém fórmulas tributárias | Proteção da lógica de negócio | Grep de cálculos no JS |
| Novos usuários ficam inativos até aprovação do admin | Controle de acesso para monetização | Teste de cadastro + tentativa de acesso |
