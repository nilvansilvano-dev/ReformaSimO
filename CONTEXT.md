# CONTEXT.md — ReformaSim
# Glossário de Termos do Domínio

**Data:** 2026-06-26

---

## Regimes Tributários

Os 4 regimes calculados pelo sistema — exatamente os que a Reforma Tributária (LC 214/2025) abrange:

| Tag | Nome completo | Observação |
|---|---|---|
| **LR** | Lucro Real | IRPJ/CSLL sobre lucro real; IBS/CBS com crédito pleno |
| **LP** | Lucro Presumido | IRPJ/CSLL sobre base presumida; IBS/CBS com crédito pleno |
| **SNC** | Simples Nacional com crédito | DAS reduzido; IBS/CBS destacado com aproveitamento de crédito |
| **SNS** | Simples Nacional sem crédito | DAS com IBS/CBS embutido; sem aproveitamento de crédito nas compras |

---

## Impacto da Reforma

Comparação **dupla**:
1. **Temporal:** situação antes da reforma (com PIS, COFINS, ICMS, ISS, IPI) versus situação pós-reforma (com IBS e CBS)
2. **Entre regimes:** qual dos 4 regimes resulta em menor carga após a reforma

Os dois eixos são calculados e exibidos juntos — o usuário vê o antes/depois de cada regime e compara os regimes entre si.

---

## DRE (Demonstração do Resultado do Exercício)

Output principal do sistema. Gerada por regime, mostra:
- Coluna **Atual** (antes da reforma): tributos vigentes (PIS/COFINS/ICMS/ISS)
- Coluna **Pós-Reforma** (IBS/CBS): tributos novos
- Coluna **Variação**: diferença entre os dois cenários

Ao final: **tabela resumo comparativa** com todos os regimes lado a lado, mostrando menor total de impostos e maior lucro líquido — o usuário decide qual regime adotar.

---

## Dados de Entrada — Empresa

Valores fornecidos pelo usuário antes do cálculo:

| Campo | Tipo | Descrição |
|---|---|---|
| Faturamento Produtos | Valor (R$) | Receita bruta com produtos |
| Faturamento Serviços | Valor (R$) | Receita bruta com serviços |
| Faturamento Total | Calculado | Soma dos dois anteriores |
| CMV | Percentual (%) | Custo das Mercadorias Vendidas sobre faturamento |
| CSV | Percentual (%) | Custo dos Serviços Vendidos sobre faturamento |
| Despesas Operacionais | Percentual (%) ou Valor (R$) | Aceita ambos os formatos |
| Direito a Crédito IBS/CBS | Percentual (%) | % das despesas/serviços com direito a crédito de IBS/CBS |

---

## Parâmetros da Reforma

Alíquotas configuráveis pelo usuário (refletem a legislação ou estimativas do Comitê Gestor):

| Grupo | Campo | Descrição |
|---|---|---|
| Reforma | Alíquota IBS/CBS | Alíquota geral dos novos tributos |
| Reforma | Alíquotas tributos extintos | Por regime (sobre receita, CMV, despesas) |
| LR | Alíquotas IRPJ/CSLL | Sobre lucro real apurado |
| LP | Alíquotas IRPJ/CSLL + % presunção | Produtos e serviços têm % de presunção distintos |
| SNC | Alíquotas DAS | DAS sem ISS/PIS/COFINS (destacados) |
| SNS | Alíquotas DAS + IBS/CBS embutido | IBS/CBS dentro do DAS, sem crédito nas compras |

---

## Melhor Regime

O sistema **não decide** qual regime é melhor — apresenta os dois critérios e o usuário escolhe:

1. **Menor total de impostos pagos** (menor carga tributária absoluta)
2. **Maior lucro líquido** (melhor resultado para a empresa)

Os dois podem apontar para regimes diferentes; a decisão final é do usuário.
