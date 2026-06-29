using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using ReformaSim.Api.Calculadora;
using ReformaSim.Api.Data;
using ReformaSim.Api.Dominio;
using ReformaSim.Api.Models;
using ReformaSim.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// EF Core + PostgreSQL
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("Default")));

// JWT
var jwtKey = builder.Configuration["Jwt:Key"]!;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        opt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddScoped<AuthService>();

// CORS — liberar frontend local; trocar em produção
builder.Services.AddHttpClient();

builder.Services.AddCors(opt =>
    opt.AddDefaultPolicy(p =>
        p.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()));

var app = builder.Build();

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// Seed: cria admin na primeira execução
await SeedAdminAsync(app);

// ── Auth ──────────────────────────────────────────────────────────────────────

app.MapPost("/api/auth/registrar", async (RegistrarRequest req, AppDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(req.Nome) || string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Senha))
        return Results.BadRequest(new ErroResponse("Nome, email e senha são obrigatórios."));

    if (await db.Usuarios.AnyAsync(u => u.Email == req.Email.ToLower()))
        return Results.BadRequest(new ErroResponse("E-mail já cadastrado."));

    var usuario = new Usuario
    {
        Nome = req.Nome.Trim(),
        Email = req.Email.Trim().ToLower(),
        SenhaHash = BCrypt.Net.BCrypt.HashPassword(req.Senha),
        Ativo = false,
        IsAdmin = false
    };

    db.Usuarios.Add(usuario);
    await db.SaveChangesAsync();

    return Results.Ok(new MensagemResponse("Cadastro realizado. Aguarde a liberação do administrador."));
});

app.MapPost("/api/auth/login", async (LoginRequest req, AppDbContext db, AuthService auth) =>
{
    var usuario = await db.Usuarios.FirstOrDefaultAsync(u => u.Email == req.Email.ToLower());

    if (usuario is null || !BCrypt.Net.BCrypt.Verify(req.Senha, usuario.SenhaHash))
        return Results.Unauthorized();

    if (!usuario.Ativo)
        return Results.Json(new ErroResponse("Conta aguardando liberação do administrador."), statusCode: 403);

    var token = auth.GerarToken(usuario);
    return Results.Ok(new LoginResponse(token, usuario.Nome, usuario.IsAdmin));
});

// ── Admin ─────────────────────────────────────────────────────────────────────

app.MapGet("/api/admin/usuarios", async (AppDbContext db, ClaimsPrincipal user) =>
{
    if (!IsAdmin(user)) return Results.Forbid();

    var usuarios = await db.Usuarios
        .OrderBy(u => u.CriadoEm)
        .Select(u => new UsuarioDto(u.Id, u.Nome, u.Email, u.Ativo, u.IsAdmin, u.CriadoEm))
        .ToListAsync();

    return Results.Ok(usuarios);
}).RequireAuthorization();

app.MapPut("/api/admin/usuarios/{id:int}/toggle", async (int id, AppDbContext db, ClaimsPrincipal user) =>
{
    if (!IsAdmin(user)) return Results.Forbid();

    var adminId = int.Parse(user.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    if (id == adminId) return Results.BadRequest(new ErroResponse("Você não pode alterar seu próprio status."));

    var usuario = await db.Usuarios.FindAsync(id);
    if (usuario is null) return Results.NotFound(new ErroResponse("Usuário não encontrado."));

    usuario.Ativo = !usuario.Ativo;
    await db.SaveChangesAsync();

    var status = usuario.Ativo ? "ativado" : "bloqueado";
    return Results.Ok(new MensagemResponse($"Usuário {status} com sucesso."));
}).RequireAuthorization();

app.MapDelete("/api/admin/usuarios/{id:int}", async (int id, AppDbContext db, ClaimsPrincipal user) =>
{
    if (!IsAdmin(user)) return Results.Forbid();

    var adminId = int.Parse(user.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    if (id == adminId) return Results.BadRequest(new ErroResponse("Você não pode excluir sua própria conta."));

    var usuario = await db.Usuarios.FindAsync(id);
    if (usuario is null) return Results.NotFound(new ErroResponse("Usuário não encontrado."));

    db.Usuarios.Remove(usuario);
    await db.SaveChangesAsync();

    return Results.Ok(new MensagemResponse("Usuário excluído com sucesso."));
}).RequireAuthorization();

// ── Simulador ─────────────────────────────────────────────────────────────────

app.MapPost("/api/simular", (EntradaSimulacao entrada) =>
{
    var regimes = new List<ResultadoRegime>
    {
        CalculadoraLucroReal.Calcular(entrada),
        CalculadoraLucroPresumido.Calcular(entrada),
        CalculadoraSimplesComCredito.Calcular(entrada),
        CalculadoraSemCredito.Calcular(entrada),
    };

    var resumo = regimes.Select(r => new ResumoRegime(
        r.Regime,
        Math.Round(r.TotalImpostosAntes, 2),
        Math.Round(r.TotalImpostosDepois, 2),
        Math.Round(r.TotalImpostosDepois - r.TotalImpostosAntes, 2),
        Math.Round(r.LucroLiquidoAntes, 2),
        Math.Round(r.LucroLiquidoDepois, 2),
        Math.Round(r.LucroLiquidoDepois - r.LucroLiquidoAntes, 2)
    )).ToList();

    return Results.Ok(new ResultadoSimulacao(regimes, resumo));
}).RequireAuthorization();

app.MapPut("/api/admin/minha-conta", async (AlterarContaRequest req, AppDbContext db, ClaimsPrincipal user) =>
{
    if (!IsAdmin(user)) return Results.Forbid();

    var adminId = int.Parse(user.FindFirst(ClaimTypes.NameIdentifier)!.Value);
    var admin = await db.Usuarios.FindAsync(adminId);
    if (admin is null) return Results.NotFound();

    if (!string.IsNullOrWhiteSpace(req.Email))
    {
        var emailNovo = req.Email.Trim().ToLower();
        if (await db.Usuarios.AnyAsync(u => u.Email == emailNovo && u.Id != adminId))
            return Results.BadRequest(new ErroResponse("E-mail já está em uso."));
        admin.Email = emailNovo;
    }

    if (!string.IsNullOrWhiteSpace(req.Senha))
        admin.SenhaHash = BCrypt.Net.BCrypt.HashPassword(req.Senha);

    await db.SaveChangesAsync();
    return Results.Ok(new MensagemResponse("Conta atualizada com sucesso."));
}).RequireAuthorization();

// ── Chat IA (Groq) ────────────────────────────────────────────────────────────

app.MapPost("/api/chat", async (ChatRequest req, IHttpClientFactory httpFactory, IConfiguration config) =>
{
    if (string.IsNullOrWhiteSpace(req.Mensagem))
        return Results.BadRequest(new ErroResponse("Mensagem não pode ser vazia."));

    var apiKey = config["Groq:ApiKey"] ?? "";
    if (string.IsNullOrWhiteSpace(apiKey) || apiKey == "SUA_CHAVE_GROQ_AQUI")
        return Results.BadRequest(new ErroResponse("Chave da IA não configurada. Adicione a chave Groq em appsettings.json."));

    const string systemPrompt =
        "Você é o assistente tributário do ReformaSim, especialista na Reforma Tributária Brasileira. " +
        "Conhece profundamente a EC 132/2023 e a LC 214/2025, incluindo CBS (federal, substitui PIS/COFINS), " +
        "IBS (estadual+municipal, substitui ICMS/ISS), Imposto Seletivo, split payment e o cronograma de transição 2026-2033. " +
        "Também domina os 4 regimes fiscais: Lucro Real, Lucro Presumido, Simples Nacional com crédito e sem crédito. " +
        "Responda sempre em português do Brasil, de forma clara, objetiva e prática. " +
        "Quando citar valores ou alíquotas, use o padrão brasileiro (vírgula como decimal). " +
        "Seja conciso — máximo 3 parágrafos por resposta, a menos que o usuário peça mais detalhes.";

    var payload = new
    {
        model    = "llama-3.3-70b-versatile",
        messages = new[]
        {
            new { role = "system", content = systemPrompt },
            new { role = "user",   content = req.Mensagem }
        },
        temperature = 0.7,
        max_tokens  = 800
    };

    try
    {
        var client = httpFactory.CreateClient();
        client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);

        var response = await client.PostAsJsonAsync("https://api.groq.com/openai/v1/chat/completions", payload);

        if (!response.IsSuccessStatusCode)
            return Results.BadRequest(new ErroResponse("Erro ao consultar a IA. Verifique a chave Groq."));

        var groq  = await response.Content.ReadFromJsonAsync<GroqResponse>();
        var texto = groq?.Choices?.FirstOrDefault()?.Message?.Content
                    ?? "Não foi possível gerar uma resposta.";

        return Results.Ok(new { resposta = texto });
    }
    catch
    {
        return Results.BadRequest(new ErroResponse("Falha na conexão com a IA."));
    }
}).RequireAuthorization();

app.Run();

// ── Helpers ───────────────────────────────────────────────────────────────────

static bool IsAdmin(ClaimsPrincipal user)
{
    var claim = user.FindFirst("isAdmin")?.Value;
    return claim == "true";
}

static async Task SeedAdminAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();

    await db.Database.MigrateAsync();

    var emailAdmin = config["Admin:Email"]!.ToLower();
    if (!await db.Usuarios.AnyAsync(u => u.Email == emailAdmin))
    {
        db.Usuarios.Add(new Usuario
        {
            Nome = config["Admin:Nome"]!,
            Email = emailAdmin,
            SenhaHash = BCrypt.Net.BCrypt.HashPassword(config["Admin:Senha"]!),
            Ativo = true,
            IsAdmin = true
        });
        await db.SaveChangesAsync();
    }
}

// ── DTOs chat ─────────────────────────────────────────────────────────────────

record ChatRequest(string Mensagem);

record GroqResponse(List<GroqChoice>? Choices);
record GroqChoice(GroqMessage? Message);
record GroqMessage(string? Content);
