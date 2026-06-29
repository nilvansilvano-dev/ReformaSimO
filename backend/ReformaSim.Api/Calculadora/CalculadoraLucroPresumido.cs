using ReformaSim.Api.Dominio;

namespace ReformaSim.Api.Calculadora;

public static class CalculadoraLucroPresumido
{
    public static ResultadoRegime Calcular(EntradaSimulacao e)
    {
        var (fat, cmvNet, csvNet, despNet, ibsLiq) = CalculadoraBase.Calcular(e);
        var cmvCsv = cmvNet + csvNet;

        // IRPJ/CSLL calculados sobre base presumida (não muda entre antes/depois)
        var basePresumida = e.FatProduto * e.LpPctPresuncaoProd + e.FatServico * e.LpPctPresuncaoServ;
        var irpjCsll = basePresumida * (e.LpAliqIrpj + e.LpAliqCsll);

        // ── ANTES ────────────────────────────────────────────────────────────
        var extintosA = fat * e.LpAliqExtintosReceita;
        var rlA       = fat - extintosA;
        var mcA       = rlA - cmvCsv;
        var lucroA    = mcA - despNet;
        var llA       = lucroA - irpjCsll;

        // ── DEPOIS ───────────────────────────────────────────────────────────
        var rlD    = fat - ibsLiq;
        var mcD    = rlD - cmvCsv;
        var lucroD = mcD - despNet;
        var llD    = lucroD - irpjCsll;

        var dre = new List<LinhaDRE>
        {
            CalculadoraBase.Linha("Receita Bruta",                      fat,      fat,      fat),
            CalculadoraBase.Linha("(-) Impostos s/ Receita",            -extintosA, -ibsLiq, fat),
            CalculadoraBase.Linha("(=) Receita Líquida",                rlA,      rlD,      fat),
            CalculadoraBase.Linha("(-) CMV + CSV",                      -cmvCsv,  -cmvCsv,  fat),
            CalculadoraBase.Linha("(=) Margem de Contribuição",         mcA,      mcD,      fat),
            CalculadoraBase.Linha("(-) Despesas Operacionais",          -despNet, -despNet, fat),
            CalculadoraBase.Linha("(=) Lucro Antes do IRPJ e CSLL",    lucroA,   lucroD,   fat),
            CalculadoraBase.Linha("(-) IRPJ e CSLL",                   -irpjCsll, -irpjCsll, fat),
            CalculadoraBase.Linha("(=) Lucro Líquido",                  llA,      llD,      fat),
        };

        return new ResultadoRegime("LP", dre,
            TotalImpostosAntes: extintosA + irpjCsll,
            TotalImpostosDepois: ibsLiq + irpjCsll,
            LucroLiquidoAntes: llA,
            LucroLiquidoDepois: llD);
    }
}
