using ReformaSim.Api.Dominio;

namespace ReformaSim.Api.Calculadora;

public static class CalculadoraSemCredito
{
    public static ResultadoRegime Calcular(EntradaSimulacao e)
    {
        var fat = e.FatProduto + e.FatServico;
        var despBase = e.ValorDespesas ?? fat * e.PctDespesas;

        // Antes: CMV e CSV com redução dos extintos (fornecedor remove extintos do preço)
        var cmvNetAntes = e.FatProduto * e.PctCmv * (1 - e.AliqExtitosCmv);
        var csvNetAntes = e.FatServico * e.PctCsv * (1 - e.AliqExtintosServDesp);
        var despNetAntes = despBase * (1 - e.PctDirCredito * e.AliqExtintosServDesp);

        // Depois (SNS): fornecedor remove extintos MAS adiciona IBS/CBS ao preço,
        // e a empresa SNS NÃO tem crédito — o IBS/CBS vira custo direto
        var cmvNetDepois  = cmvNetAntes  * (1 + e.SnsAliqIbsCbsCompras);
        var csvNetDepois  = csvNetAntes  * (1 + e.SnsAliqIbsCbsCompras * e.PctDirCredito);
        var despNetDepois = despNetAntes * (1 + e.SnsAliqIbsCbsCompras * e.PctDirCredito);

        // DAS: IRPJ + CSLL (componente que permanece nos dois cenários)
        var dasSemExtintos = fat * (e.SnsAliqIrpjDas + e.SnsAliqCsllDas);

        // ── ANTES ────────────────────────────────────────────────────────────
        var extintosA = fat * e.SnsAliqExtintosReceita;  // extintos dentro do DAS
        var rlA       = fat - extintosA;
        var cmvCsvA   = cmvNetAntes + csvNetAntes;
        var mcA       = rlA - cmvCsvA;
        var lucroA    = mcA - despNetAntes;
        var llA       = lucroA - dasSemExtintos;

        // ── DEPOIS ───────────────────────────────────────────────────────────
        // IBS/CBS embutido no DAS à alíquota efetiva reduzida (não há crédito)
        var ibsNoDas = fat * e.SnsAliqIbsCbsDas;
        var rlD      = fat - ibsNoDas;
        var cmvCsvD  = cmvNetDepois + csvNetDepois;
        var mcD      = rlD - cmvCsvD;
        var lucroD   = mcD - despNetDepois;
        var llD      = lucroD - dasSemExtintos;

        var dre = new List<LinhaDRE>
        {
            CalculadoraBase.Linha("Receita Bruta",                           fat,       fat,       fat),
            CalculadoraBase.Linha("(-) Impostos s/ Receita (DAS/IBS no DAS)", -extintosA, -ibsNoDas, fat),
            CalculadoraBase.Linha("(=) Receita Líquida",                     rlA,       rlD,       fat),
            CalculadoraBase.Linha("(-) CMV + CSV",                          -cmvCsvA,  -cmvCsvD,  fat),
            CalculadoraBase.Linha("(=) Margem de Contribuição",              mcA,       mcD,       fat),
            CalculadoraBase.Linha("(-) Despesas (incl. CPP-INSS no DAS)",   -despNetAntes, -despNetDepois, fat),
            CalculadoraBase.Linha("(=) Lucro Antes do DAS (IRPJ+CSLL)",     lucroA,    lucroD,    fat),
            CalculadoraBase.Linha("(-) DAS (IRPJ + CSLL)",                 -dasSemExtintos, -dasSemExtintos, fat),
            CalculadoraBase.Linha("(=) Lucro Líquido",                       llA,       llD,       fat),
        };

        return new ResultadoRegime("SNS", dre,
            TotalImpostosAntes: extintosA + dasSemExtintos,
            TotalImpostosDepois: ibsNoDas + dasSemExtintos,
            LucroLiquidoAntes: llA,
            LucroLiquidoDepois: llD);
    }
}
