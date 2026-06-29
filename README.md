# BaruchGest — Simulador de Impacto da Reforma Tributária

> **BaruchGest** é uma plataforma web profissional que simula o impacto financeiro da Reforma Tributária brasileira (Lei Complementar 214/2025) nos principais regimes fiscais de uma empresa.

---

## Visão Geral

O sistema foi construído para auxiliar **contadores, empresários e consultores fiscais** a entenderem como a substituição dos tributos (PIS, COFINS, ICMS, ISS, IPI) pelo novo sistema IBS/CBS afeta o resultado (DRE) de uma empresa, regime a regime.

---

## Funcionalidades Implementadas

### Simulador de Impacto Tributário
- Cálculo comparativo entre **Lucro Real**, **Lucro Presumido**, **Simples Nacional com crédito** e **Simples Nacional sem crédito**
- Geração de **DRE completa** por regime (antes e depois da reforma)
- Tabela comparativa de **Lucro Líquido** entre todos os regimes
- Suporte a empresa com faturamento misto (produtos + serviços)
- **Exportação em PDF** direto pelo navegador
- Todos os cálculos executados no servidor (lógica de negócio protegida)

### Sistema de Acesso com Login
- Tela de **login** e **cadastro de conta** com validação
- Novos usuários aguardam **liberação do administrador** (`Ativo = false`)
- Autenticação via **JWT Bearer Token** (validade de 8 horas)
- Redirecionamento automático ao expirar a sessão

### Painel Administrativo
- Listagem de todos os usuários com status (Ativo / Aguardando / Admin)
- **Liberar ou bloquear** acesso de qualquer usuário
- **Excluir** usuários
- **Alterar email e senha** da própria conta de administrador
- Proteção: administrador não pode excluir nem alterar a própria conta pelo painel de usuários

### Assistente IA — Baruch IA
- Chat flutuante em todas as páginas (botão fixo canto inferior direito)
- Integrado ao **Google Gemini 1.5 Flash** (gratuito, 1.500 req/dia)
- Restrito exclusivamente a dúvidas sobre **Reforma Tributária brasileira**
- Contexto das últimas 10 mensagens preservado na conversa
- Responde sobre: IBS, CBS, Imposto Seletivo, Split Payment, alíquotas, isenções, cronograma 2026–2033

### Página Lei Complementar 214/2025
- Explicação dos **3 novos tributos** (CBS, IBS, IS) com comparação visual
- **Tabela de substituição** dos tributos extintos por regime
- Diagrama do **Split Payment** (fluxo de pagamento automático)
- **Cronograma de transição** 2026–2033 (linha do tempo interativa)
- Lista de **isenções** (Cesta Básica, medicamentos, educação, etc.)
- Link direto para o **texto oficial da lei no Diário Oficial da União**

### Tema Claro / Escuro
- Toggle disponível em todas as páginas
- Preferência salva no `localStorage` (persiste entre sessões)
- Design adaptado com paleta coerente em ambos os modos

### Proteção do Código
- Script de **build com obfuscação** (`javascript-obfuscator`)
- Toda a lógica de cálculo tributário reside **apenas no servidor** (C#)
- O frontend não contém as fórmulas — apenas consome a API

---

## Arquitetura

```
BaruchGest.Api  (ASP.NET Core 10 — Backend)
    └── Controllers/
    │       AuthController      →  POST /api/auth/login | /api/auth/registrar
    │       AdminController     →  GET/PUT/DELETE /api/admin/usuarios, PUT /api/admin/minha-conta
    │       SimuladorController →  POST /api/simular
    │       ChatController      →  POST /api/chat
    └── Calculadora/
    │       Calculadora.cs      →  Lógica completa dos 4 regimes tributários
    │       Empresa.cs          →  Model de entrada do cálculo
    └── Models/
    │       Usuario.cs          →  Entidade do banco
    │       Dtos.cs             →  DTOs de entrada/saída da API
    └── Services/
            AuthService.cs      →  Geração e validação de JWT

CalculoContabilidade/frontend  (HTML/CSS/JS puro — Frontend)
    ├── login.html    →  Tela de login e cadastro
    ├── index.html    →  Simulador (formulário + resultados)
    ├── admin.html    →  Painel de gestão de usuários
    ├── lei214.html   →  Página informativa sobre a LC 214/2025
    ├── app.js        →  Lógica do simulador (chama API, renderiza DRE)
    ├── chat.js       →  Widget de chat flutuante com Baruch IA
    ├── theme.js      →  Toggle de tema claro/escuro
    ├── style.css     →  Estilos globais com variáveis BaruchGest
    └── build.js      →  Script de obfuscação para produção (Node.js)
```

---

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Backend | ASP.NET Core 10 (C#) |
| Banco de dados | SQLite + Entity Framework Core 10 |
| Autenticação | JWT Bearer Token |
| Hash de senha | BCrypt.Net |
| IA | Google Gemini 1.5 Flash (API REST) |
| Frontend | HTML5 + CSS3 + JavaScript (Vanilla) |
| Obfuscação | javascript-obfuscator (npm) |

---

## Regimes Tributários Calculados

| Tag | Regime | Tributos considerados |
|---|---|---|
| **LR** | Lucro Real | IRPJ + CSLL sobre lucro real; IBS/CBS com crédito pleno |
| **LP** | Lucro Presumido | IRPJ + CSLL sobre base presumida; IBS/CBS com crédito pleno |
| **SNC** | Simples Nacional c/ crédito | DAS reduzido (sem ISS/PIS/COFINS); IBS/CBS destacado com crédito |
| **SNS** | Simples Nacional s/ crédito | DAS com IBS/CBS embutido; sem aproveitamento de crédito nas compras |

---

## Endpoints da API

### Autenticação
```
POST /api/auth/login       → { email, senha }  →  { token, nome, isAdmin }
POST /api/auth/registrar   → { nome, email, senha }  →  { mensagem }
```

### Simulador
```
POST /api/simular   (requer JWT)
Body: { fatProduto, fatServico, pctCmv, pctCsv, pctDespesas, pctDirCredito,
        aliqIbsCbs, aliqExtintosServDesp, aliqExtitosCmv,
        lrAliqExtintosReceita, lrAliqIrpjCsll,
        lpAliqExtintosReceita, lpPctPresuncaoProd, lpPctPresuncaoServ, lpAliqIrpj, lpAliqCsll,
        snAliqExtintosReceita, snAliqIrpjDas, snAliqCsllDas, snAliqCppDas,
        snsAliqExtintosReceita, snsAliqIbsCbsDas, snsAliqIbsCbsCompras, snsAliqIrpjDas, snsAliqCsllDas }
Retorno: [ { regime, linhas: [ { descricao, valorAtual, valorReforma, variacao } ] } ]
```

### Administração (requer JWT + isAdmin)
```
GET    /api/admin/usuarios            →  lista todos os usuários
PUT    /api/admin/usuarios/{id}/toggle →  ativa/bloqueia usuário
DELETE /api/admin/usuarios/{id}        →  exclui usuário
PUT    /api/admin/minha-conta          →  altera email/senha do admin logado
```

### Chat IA (requer JWT)
```
POST /api/chat   →  { mensagem, historico[] }  →  { resposta }
```

---

## Como Executar Localmente

### Pré-requisitos
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/) (apenas para build de obfuscação)
- Chave da API do [Google AI Studio](https://aistudio.google.com/) (gratuita)

### 1. Configurar a API

```bash
cd BaruchGest.Api
```

Edite `appsettings.json` e preencha:
```json
{
  "Jwt": {
    "Key": "SuaChaveSecretaAqui"
  },
  "Gemini": {
    "ApiKey": "SuaChaveGeminiAqui"
  }
}
```

### 2. Iniciar a API

```bash
cd BaruchGest.Api
dotnet run --launch-profile http
```

A API sobe em `http://localhost:5000`. O banco SQLite (`baruchgest.db`) é criado automaticamente com o usuário admin padrão.

**Credenciais iniciais do admin:**
```
Email: admin@baruchgest.com.br
Senha: BaruchGest@2025
```
> Troque as credenciais pelo painel Admin → seção "Minha Conta" após o primeiro acesso.

### 3. Abrir o Frontend

Abra diretamente no navegador:
```
CalculoContabilidade/frontend/login.html
```
Não é necessário servidor web — os arquivos funcionam como arquivos locais.

### 4. Build de Produção (obfuscação)

```bash
cd CalculoContabilidade/frontend
npm install
npm run build
```

Os arquivos obfuscados são gerados em `frontend/dist/`.

---

## Segurança

| Mecanismo | Descrição |
|---|---|
| JWT RS256 | Tokens assinados com chave secreta configurável |
| BCrypt | Senhas armazenadas como hash (custo padrão) |
| Ativo flag | Novos usuários ficam inativos até aprovação do admin |
| Autorização | Endpoints admin exigem claim `isAdmin = true` |
| Lógica no servidor | Fórmulas tributárias ficam apenas no C# — o JS não as contém |
| Obfuscação | Build de produção embaralha o código JavaScript |
| CORS | Configurável para restringir origens em produção |

---

## Deploy (Railway + Netlify)

### Backend — Railway
1. Crie uma conta em [railway.app](https://railway.app)
2. Conecte o repositório GitHub
3. Configure as variáveis de ambiente no painel Railway:
   ```
   ASPNETCORE_URLS       = http://+:${{PORT}}
   Jwt__Key              = <sua chave JWT>
   Gemini__ApiKey        = <sua chave Gemini>
   ```
4. Railway detecta automaticamente o projeto .NET e faz o build

### Frontend — Netlify
1. Crie uma conta em [netlify.com](https://netlify.com)
2. Arraste a pasta `frontend/` para o painel do Netlify
3. Atualize a URL da API no arquivo `frontend/config.js`:
   ```js
   const API = 'https://seu-projeto.up.railway.app';
   ```

---

## Roadmap — Próximas Melhorias

- [ ] **Pagamento via PIX** — exibir QR Code de cobrança no cadastro; liberar acesso após confirmação de pagamento
- [ ] **Integração com gateway de pagamento** — Asaas ou Mercado Pago para automação do fluxo de cobrança
- [ ] **Domínio próprio** — `baruchgest.com.br` com HTTPS (Registro.br + Cloudflare)
- [ ] **Banco de dados em nuvem** — migrar SQLite para PostgreSQL para persistência garantida em produção
- [ ] **Histórico de simulações** — salvar e recuperar simulações por usuário
- [ ] **Relatório exportável** — PDF com layout profissional e marca BaruchGest
- [ ] **Multiusuário com planos** — plano básico (simulador) e plano premium (IA ilimitada + histórico)
- [ ] **App mobile** — versão React Native ou PWA

---

## Autor

Desenvolvido por **Nilvan** — BaruchGest  
Plataforma de gestão e inteligência tributária para contadores e empresários brasileiros.

---

*Simulações baseadas na Lei Complementar n.º 214, de 16 de janeiro de 2025, e na Emenda Constitucional n.º 132/2023. Alíquotas sujeitas a regulamentação definitiva pelo Comitê Gestor do IBS.*
