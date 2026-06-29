namespace ReformaSim.Api.Models;

public record LoginRequest(string Email, string Senha);
public record RegistrarRequest(string Nome, string Email, string Senha);
public record LoginResponse(string Token, string Nome, bool IsAdmin);
public record MensagemResponse(string Mensagem);
public record ErroResponse(string Erro);
public record AlterarContaRequest(string? Email, string? Senha);

public record UsuarioDto(int Id, string Nome, string Email, bool Ativo, bool IsAdmin, DateTime CriadoEm);
