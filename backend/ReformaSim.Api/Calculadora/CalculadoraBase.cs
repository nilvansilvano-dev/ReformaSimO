using ReformaSim.Api.Dominio;

namespace ReformaSim.Api.Calculadora;

internal static class CalculadoraBase
{
    // Valores derivados compartilhados entre todos os regimes
    internal static (
        decimal FatTotal,
        decimal CmvNet, decimal CsvNet, decimal DespNet,
        decimal IbsCbsLiquido
    ) Calcular(EntradaSimulacao e)
    {
        var fatTotal = e.FatProduto + e.FatServico;
        var despBase = e.ValorDespesas ?? fatTotal * e.PctDespesas;

        // Após reforma: fornecedores removem extintos do preço → custo cai
        var cmvNet = e.FatProduto * e.PctCmv * (1 - e.AliqExtitosCmv);
        var csvNet = e.FatServico * e.PctCsv * (1 - e.AliqExtintosServDesp);
        var despNet = despBase * (1 - e.PctDirCredito * e.AliqExtintosServDesp);

        // IBS/CBS líquido = bruto sobre receita - créditos sobre compras/despesas
        var ibsBruto = fatTotal * e.AliqIbsCbs;
        var ibsCred = cmvNet * e.AliqIbsCbs
                    + csvNet * e.PctDirCredito * e.AliqIbsCbs
                    + despNet * e.PctDirCredito * e.AliqIbsCbs;
        var ibsLiquido = ibsBruto - ibsCred;

        return (fatTotal, cmvNet, csvNet, despNet, ibsLiquido);
    }

    internal static LinhaDRE Linha(string desc, decimal antes, decimal depois, decimal fatTotal) =>
        new(desc,
            Math.Round(antes, 2),
            fatTotal == 0 ? 0 : Math.Round(antes / fatTotal * 100, 2),
            Math.Round(depois, 2),
            fatTotal == 0 ? 0 : Math.Round(depois / fatTotal * 100, 2));
}
