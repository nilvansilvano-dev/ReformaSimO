# PRD — ReformaSim

**Data:** 2026-06-26
**Versão:** 1.0

---

## Problema

Calcular manualmente o impacto da Reforma Tributária (LC 214/2025) por regime é trabalhoso e sujeito a erro. O ReformaSim automatiza esse cálculo a partir de valores fornecidos pelo usuário, indicando qual regime tributário resulta em menor carga tributária pós-reforma.

Público: o próprio desenvolvedor (Nilvan) e profissionais externos (contadores, consultores fiscais) que atuam com empresas em processo de adequação à reforma.

---

## Usuários

- [x] Só eu (uso operacional direto)
- [x] Outras pessoas (profissionais da área tributária/contábil)
- [ ] API pública / terceiros

---

## Menor uso com valor real (MVP)

Entrega completa desde o início — alinhada com a lógica da planilha Excel existente (DRE_Comparativa_2.2 Caso Real.xlsx). O sistema só é útil se calcular corretamente todos os regimes e apresentar a comparação. Não há versão parcial aceitável.

---

## Fora do escopo (agora)

- Emissão de notas fiscais
- Integração com sistemas contábeis externos
- Relatórios avançados ou exportação elaborada
- Gestão de múltiplas empresas por usuário
- Histórico de simulações
- Qualquer funcionalidade além de: entrada de valores → cálculo → comparação de regimes

---

## Restrições conhecidas

Nenhuma restrição técnica definida. Stack a decidir na Etapa 1.8 (Stack Grill).

**Referência de lógica de cálculo:** planilha `Planilha Cálculo de Impacto da Reforma com DRE por Regimes _ DRE_Comparativa_2.2 Caso Real.xlsx` (na raiz do projeto).

---

## Critério de sucesso

O usuário informa os dados financeiros da empresa e o sistema retorna, de forma clara, qual regime tributário resulta em menor imposto pago após a Reforma Tributária — com os valores calculados para cada regime visíveis para comparação.
