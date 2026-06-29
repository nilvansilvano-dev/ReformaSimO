namespace ReformaSim.Api.Dominio;

public record ResultadoRegime(
    string Regime,
    List<LinhaDRE> Dre,
    decimal TotalImpostosAntes,
    decimal TotalImpostosDepois,
    decimal LucroLiquidoAntes,
    decimal LucroLiquidoDepois
);

public record ResumoRegime(
    string Regime,
    decimal TotalImpostosAntes,
    decimal TotalImpostosDepois,
    decimal VariacaoImpostos,
    decimal LucroLiquidoAntes,
    decimal LucroLiquidoDepois,
    decimal VariacaoLucro
);

public record ResultadoSimulacao(
    List<ResultadoRegime> Regimes,
    List<ResumoRegime> Resumo
);
