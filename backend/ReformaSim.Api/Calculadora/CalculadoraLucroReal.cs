using ReformaSim.Api.Dominio;

namespace ReformaSim.Api.Calculadora;

public static class CalculadoraLucroReal
{
    public static ResultadoRegime Calcular(EntradaSimulacao e)
    {
        var (fat, cmvNet, csvNet, despNet, ibsLiq) = CalculadoraBase.Calcular(e);
        var cmvCsv = cmvNet + csvNet;

        // ── ANTES ────────────────────────────────────────────────────────────
        var extintosA = fat * e.LrAliqExtintosReceita;
        var rlA       = fat - extintosA;
        var mcA       = rlA - cmvCsv;
        var lucroA    = mcA - despNet;
        var irpjA     = Math.Max(0, lucroA) * e.LrAliqIrpjCsll;
        var llA       = lucroA - irpjA;

        // ── DEPOIS ───────────────────────────────────────────────────────────
        var rlD    = fat - ibsLiq;
        var mcD    = rlD - cmvCsv;
        var lucroD = mcD - despNet;
        var irpjD  = Math.Max(0, lucroD) * e.LrAliqIrpjCsll;
        var llD    = lucroD - irpjD;

        var dre = new List<LinhaDRE>
        {
            CalculadoraBase.Linha("Receita Bruta",                      fat,      fat,      fat),
            CalculadoraBase.Linha("(-) Impostos s/ Receita",            -extintosA, -ibsLiq,  fat),
            CalculadoraBase.Linha("(=) Receita Líquida",                rlA,      rlD,      fat),
            CalculadoraBase.Linha("(-) CMV + CSV",                      -cmvCsv,  -cmvCsv,  fat),
            CalculadoraBase.Linha("(=) Margem de Contribuição",         mcA,      mcD,      fat),
            CalculadoraBase.Linha("(-) Despesas Operacionais",          -despNet, -despNet, fat),
            CalculadoraBase.Linha("(=) Lucro Antes do IRPJ e CSLL",    lucroA,   lucroD,   fat),
            CalculadoraBase.Linha("(-) IRPJ e CSLL",                   -irpjA,   -irpjD,   fat),
            CalculadoraBase.Linha("(=) Lucro Líquido",                  llA,      llD,      fat),
        };

        return new ResultadoRegime("LR", dre,
            TotalImpostosAntes: extintosA + irpjA,
            TotalImpostosDepois: ibsLiq + irpjD,
            LucroLiquidoAntes: llA,
            LucroLiquidoDepois: llD);
    }
}
