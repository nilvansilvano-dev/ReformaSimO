using ReformaSim.Api.Dominio;

namespace ReformaSim.Api.Calculadora;

public static class CalculadoraSimplesComCredito
{
    public static ResultadoRegime Calcular(EntradaSimulacao e)
    {
        var (fat, cmvNet, csvNet, despNet, ibsLiq) = CalculadoraBase.Calcular(e);
        var cmvCsv = cmvNet + csvNet;

        // DAS restante (IRPJ + CSLL + CPP) — permanece igual antes e depois
        var dasSemExtintos = fat * (e.SnAliqIrpjDas + e.SnAliqCsllDas + e.SnAliqCppDas);

        // ── ANTES ────────────────────────────────────────────────────────────
        // Extintos = parte do DAS que vai embora (PIS/COFINS/ISS embutidos)
        var extintosA = fat * e.SnAliqExtintosReceita;
        var rlA       = fat - extintosA;
        var mcA       = rlA - cmvCsv;
        var lucroA    = mcA - despNet;
        var llA       = lucroA - dasSemExtintos;

        // ── DEPOIS ───────────────────────────────────────────────────────────
        // IBS/CBS separado do DAS, com créditos plenos (empresa destaca fora do DAS)
        var rlD    = fat - ibsLiq;
        var mcD    = rlD - cmvCsv;
        var lucroD = mcD - despNet;
        var llD    = lucroD - dasSemExtintos;

        var dre = new List<LinhaDRE>
        {
            CalculadoraBase.Linha("Receita Bruta",                          fat,       fat,       fat),
            CalculadoraBase.Linha("(-) Impostos s/ Receita (DAS/IBS-CBS)", -extintosA, -ibsLiq,   fat),
            CalculadoraBase.Linha("(=) Receita Líquida",                    rlA,       rlD,       fat),
            CalculadoraBase.Linha("(-) CMV + CSV",                         -cmvCsv,   -cmvCsv,   fat),
            CalculadoraBase.Linha("(=) Margem de Contribuição",             mcA,       mcD,       fat),
            CalculadoraBase.Linha("(-) Despesas (incl. CPP-INSS no DAS)",  -despNet,  -despNet,  fat),
            CalculadoraBase.Linha("(=) Lucro Antes do DAS (IRPJ+CSLL)",    lucroA,    lucroD,    fat),
            CalculadoraBase.Linha("(-) DAS (IRPJ + CSLL + CPP)",          -dasSemExtintos, -dasSemExtintos, fat),
            CalculadoraBase.Linha("(=) Lucro Líquido",                      llA,       llD,       fat),
        };

        return new ResultadoRegime("SNC", dre,
            TotalImpostosAntes: extintosA + dasSemExtintos,
            TotalImpostosDepois: ibsLiq + dasSemExtintos,
            LucroLiquidoAntes: llA,
            LucroLiquidoDepois: llD);
    }
}
