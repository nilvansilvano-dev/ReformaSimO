# ROADMAP — ReformaSim

**Data:** 2026-06-26
**Total de fases:** 5

---

## Como ler este roadmap

- **Critério de conclusão** = comportamento observável, não tarefa técnica
- **[AFK]** = agente completa sozinho (implementação isolada, SDD claro)
- **[HITL]** = requer validação do usuário antes de avançar
- **Gate de arquitetura** = toda fase termina com Revisão de Arquitetura em `ARCH-REVIEWS.md`

---

## Fases

### Fase 1 — Fundação (Projeto + Auth + Banco)

**Objetivo:** ter a estrutura do projeto criada, banco rodando e login funcionando.

**Critério de conclusão:**
> Eu consigo cadastrar um usuário, ver ele como "aguardando" no banco, ativá-lo como admin, e então fazer login recebendo um JWT válido.

**Tarefas:**
1. [AFK] Criar estrutura de pastas conforme SDD (`backend/ReformaSim.Api/` + `frontend/`)
2. [AFK] Configurar ASP.NET Core Minimal API com EF Core + PostgreSQL + JWT
3. [AFK] Criar entidade `Usuario` e `AppDbContext` com migration inicial
4. [AFK] Implementar `POST /api/auth/registrar` (cria usuário com `Ativo = false`)
5. [AFK] Implementar `POST /api/auth/login` (valida ativo, retorna JWT)
6. [AFK] Seed: criar usuário admin padrão no banco na primeira execução
7. [HITL] Validar: cadastro → login bloqueado → ativar no banco → login com JWT ✓

**Dependência:** nenhuma
**Gate de arquitetura:** [ ] Revisão registrada em `ARCH-REVIEWS.md`

---

### Fase 2 — Painel Admin

**Objetivo:** o administrador consegue gerenciar quem acessa o sistema.

**Critério de conclusão:**
> Eu consigo listar todos os usuários, liberar ou bloquear um deles, e excluir uma conta — tudo pelo painel web, sem tocar no banco diretamente.

**Tarefas:**
1. [AFK] Implementar `GET /api/admin/usuarios` (lista todos)
2. [AFK] Implementar `PUT /api/admin/usuarios/{id}/toggle` (ativa/bloqueia)
3. [AFK] Implementar `DELETE /api/admin/usuarios/{id}` (exclui)
4. [AFK] Implementar `PUT /api/admin/minha-conta` (altera email/senha do admin logado)
5. [AFK] Criar `admin.html` + `admin.js` com listagem e botões de ação
6. [HITL] Validar: liberar usuário pelo painel → usuário consegue logar; bloquear → não consegue

**Dependência:** Fase 1
**Gate de arquitetura:** [ ] Revisão registrada em `ARCH-REVIEWS.md`

---

### Fase 3 — Calculadora Tributária (núcleo)

**Objetivo:** o cálculo dos 4 regimes funciona corretamente no backend.

**Critério de conclusão:**
> Eu consigo chamar `POST /api/simular` com os dados de uma empresa real e receber as DREs dos 4 regimes (antes e depois da reforma) com valores corretos — conferidos manualmente contra a planilha Excel.

**Tarefas:**
1. [AFK] Criar modelos de domínio: `Empresa`, `ParametrosReforma`, `ParametrosRegime`, `ResultadoSimulacao`, `LinhasDRE`
2. [AFK] Implementar `CalculadoraLucroReal.cs` (9 linhas de DRE × 2 colunas)
3. [AFK] Implementar `CalculadoraLucroPresumido.cs`
4. [AFK] Implementar `CalculadoraSimplesComCredito.cs`
5. [AFK] Implementar `CalculadoraSemCredito.cs`
6. [AFK] Implementar `POST /api/simular` (orquestra os 4 calculadores, monta resumo)
7. [HITL] Validar: inserir os mesmos valores da planilha Excel → comparar resultado linha a linha

**Dependência:** Fase 1
**Gate de arquitetura:** [ ] Revisão registrada em `ARCH-REVIEWS.md`

---

### Fase 4 — Frontend do Simulador

**Objetivo:** o usuário consegue usar o simulador completo pela interface web.

**Critério de conclusão:**
> Eu consigo preencher os dados de uma empresa no formulário, clicar em "Simular" e ver as DREs dos 4 regimes com as colunas Antes/Depois/Variação, mais a tabela comparativa indicando qual tem menor imposto e qual tem maior lucro líquido.

**Tarefas:**
1. [AFK] Criar `login.html` + `auth.js` (login, cadastro, controle de JWT no localStorage)
2. [AFK] Criar `index.html` com formulário de entrada (dados empresa + parâmetros reforma + parâmetros por regime)
3. [AFK] Criar `app.js`: envio para `/api/simular`, renderização das DREs e tabela resumo
4. [AFK] Implementar toggle Despesas em % / R$ no formulário
5. [AFK] Criar `config.js` com URL da API (fácil troca dev/prod)
6. [AFK] Estilização básica com `style.css` (tabelas legíveis, destaque do melhor regime)
7. [HITL] Validar: fluxo completo — login → formulário → resultado → conferir valores contra planilha

**Dependência:** Fase 2 + Fase 3
**Gate de arquitetura:** [ ] Revisão registrada em `ARCH-REVIEWS.md`

---

### Fase 5 — Deploy e Produção

**Objetivo:** o sistema está no ar, acessível para contadores externos.

**Critério de conclusão:**
> Eu consigo acessar o ReformaSim pela internet, cadastrar um contador, liberar o acesso pelo painel admin, e o contador consegue simular — tudo funcionando em produção.

**Tarefas:**
1. [AFK] Configurar variáveis de ambiente para produção (JWT Key, DB connection string)
2. [HITL] Deploy do backend no Railway (ou Render) com PostgreSQL provisionado
3. [AFK] Atualizar `config.js` com URL de produção da API
4. [HITL] Deploy do frontend no Netlify (ou GitHub Pages)
5. [HITL] Teste end-to-end em produção: cadastro → ativação → simulação → conferir resultado

**Dependência:** Fase 4
**Gate de arquitetura:** [ ] Revisão registrada em `ARCH-REVIEWS.md`

---

## Marcos de validação

| Após a Fase | Pergunta de validação |
|---|---|
| 1 | O fluxo de login e controle de acesso funciona como esperado? |
| 3 | Os valores calculados batem com a planilha Excel para um caso real? |
| 4 | Um contador conseguiria usar o simulador sem explicação prévia? |
| 5 | O sistema está estável em produção e pronto para receber os primeiros pagantes? |
