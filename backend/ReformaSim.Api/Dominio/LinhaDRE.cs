namespace ReformaSim.Api.Dominio;

public record LinhaDRE(
    string Descricao,
    decimal ValorAntes,
    decimal PctAntes,
    decimal ValorDepois,
    decimal PctDepois
);
