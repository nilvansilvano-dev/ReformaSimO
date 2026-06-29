namespace ReformaSim.Api.Dominio;

public record EntradaSimulacao(
    // Dados da empresa
    decimal FatProduto,
    decimal FatServico,
    decimal PctCmv,
    decimal PctCsv,
    decimal PctDespesas,
    decimal? ValorDespesas,      // se informado, substitui PctDespesas
    decimal PctDirCredito,       // % despesas/serviços com direito a crédito IBS/CBS

    // Parâmetros gerais da reforma
    decimal AliqIbsCbs,          // alíquota geral IBS/CBS (ex: 0.265)
    decimal AliqExtintosServDesp,// extintos sobre serviços e despesas
    decimal AliqExtitosCmv,      // extintos sobre CMV

    // Lucro Real
    decimal LrAliqExtintosReceita,
    decimal LrAliqIrpjCsll,

    // Lucro Presumido
    decimal LpAliqExtintosReceita,
    decimal LpPctPresuncaoProd,
    decimal LpPctPresuncaoServ,
    decimal LpAliqIrpj,
    decimal LpAliqCsll,

    // Simples Nacional com crédito
    decimal SnAliqExtintosReceita,
    decimal SnAliqIrpjDas,
    decimal SnAliqCsllDas,
    decimal SnAliqCppDas,

    // Simples Nacional sem crédito
    decimal SnsAliqExtintosReceita,
    decimal SnsAliqIbsCbsDas,    // IBS/CBS efetivo dentro do DAS
    decimal SnsAliqIbsCbsCompras,// IBS/CBS que vira custo nas compras (sem crédito)
    decimal SnsAliqIrpjDas,
    decimal SnsAliqCsllDas
);
