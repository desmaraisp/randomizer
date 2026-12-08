using System.Text.Json.Serialization;
using Duende.AccessTokenManagement;
using Google.Apis.YouTube.v3;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.OpenApi;
using Randomizer.Api.Features.Authentication;
using Randomizer.Api.Features.Database;
using Randomizer.Api.Features.RemotePlaylistsApi;
using Randomizer.Api.Features.RemotePlaylistsApi.RemotePlaylistsService;
using Randomizer.Dal;
using Serilog;

internal sealed class Program
{
	private static void Main(string[] args)
	{
		var builder = WebApplication.CreateBuilder(args);
		builder.Host.UseSerilog((context, config) =>
		{
			Environment.SetEnvironmentVariable("BASEDIR", AppDomain.CurrentDomain.BaseDirectory);
			config.ReadFrom.Configuration(context.Configuration);
		});

		builder.Services
					.AddScoped<FakeYoutubePlaylistsService>()
					.AddScoped<YoutubePlaylistsService>()
					.AddScoped<SpotifyPlaylistsService>()
					.AddScoped<FakeSpotifyPlaylistsService>()
					.AddScoped<IRemotePlaylistsServiceResolver, RemotePlaylistsServiceResolver>()
					.AddScoped((sp) =>
					{
						return new YouTubeService(new Google.Apis.Services.BaseClientService.Initializer
						{
							ApiKey = sp.GetRequiredService<IOptions<RemotePlaylistsServiceOptions>>().Value.YoutubeApiKey
						});
					});

		builder.Services.AddOptions<RemotePlaylistsServiceOptions>()
					.BindConfiguration("RemotePlaylistsService")
					.ValidateDataAnnotations()
					.ValidateOnStart();

		// builder.Services.AddScoped<IPlayerProgressService, PlayerProgressService>()
		// 		.AddScoped<IPlayersService, PlayersService>()
		// 		.AddScoped<IPlayerTracksService, PlayerTracksService>();


		builder.Services.AddHttpClient<IRemotePlaylistsService, SpotifyPlaylistsService>(client =>
		{
			client.BaseAddress = new Uri("https://api.spotify.com/");
		})
		.AddClientCredentialsTokenHandler(ClientCredentialsClientName.Parse("spotify.clientCredentials"));

		builder.Services.AddDistributedMemoryCache();

		builder.Services.AddClientCredentialsTokenManagement();
		builder.Services.AddOptions<ClientCredentialsClient>("spotify.clientCredentials")
			.Configure<IOptions<RemotePlaylistsServiceOptions>>((client, options) =>
			{
				client.ClientId = ClientId.Parse(options.Value.SpotifyClientId);
				client.ClientSecret = ClientSecret.Parse(options.Value.SpotifyClientSecret);
				client.TokenEndpoint = new Uri("https://accounts.spotify.com/api/token");
			});

		builder.Services.AddOptions<AuthOptions>()
			.BindConfiguration("Authentication")
			.ValidateDataAnnotations()
			.ValidateOnStart();

		builder.Services.AddDataProtection()
			.PersistKeysToDbContext<RandomizerContext>();

		builder.Services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme).Configure<IOptions<AuthOptions>>((c, options) =>
		{
			c.Authority = $"https://securetoken.google.com/{options.Value.FirebaseProjectId}";
			c.TokenValidationParameters.ValidIssuer = $"https://securetoken.google.com/{options.Value.FirebaseProjectId}";
			c.TokenValidationParameters.ValidAudience = options.Value.FirebaseProjectId;
			c.TokenValidationParameters.RequireSignedTokens = !options.Value.InsecureAllowUnsignedTokens;
		});

		builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
			.AddJwtBearer(JwtBearerDefaults.AuthenticationScheme);

		builder.Services.AddAuthorizationBuilder()
				.AddDefaultPolicy(
					"default",
					policy => 
					{
						policy.RequireAuthenticatedUser();
						policy.Requirements.Add(new VerifiedEmailRequirement());
					}
				)
				.AddPolicy(
					RouteUserIdAuthorizationHandler.RouteUserIdPolicyName,
					policy =>
					{
						policy.RequireAuthenticatedUser();
						policy.Requirements.Add(new VerifiedEmailRequirement());
						policy.Requirements.Add(new RouteUserIdAuthorizationRequirement());
					});
		builder.Services.AddSingleton<IAuthorizationHandler, RouteUserIdAuthorizationHandler>().AddSingleton<IAuthorizationHandler, VerifiedEmailHandler>();


		builder.Services.AddOptions<DatabaseOptions>()
				.BindConfiguration("DatabaseConfiguration");

		builder.Services.AddDbContext<RandomizerContext>((sp, c) =>
		{
			var options = sp.GetRequiredService<IOptions<DatabaseOptions>>().Value;
			string? connectionString = builder.Configuration.GetConnectionString(nameof(RandomizerContext));

			c = options.DatabaseProvider switch
			{
				DatabaseType.SqlServer => c.UseSqlServer(connectionString, y =>
				{
					y.MigrationsAssembly("Randomizer.Dal.Migrations.SqlServer");
				}),
				DatabaseType.PostgreSQl => c.UseNpgsql(connectionString, y =>
				{
					y.MigrationsAssembly("Randomizer.Dal.Migrations.Postgresql");
				}),
				_ => throw new InvalidOperationException("Unrecognized database type"),
			};
		});

		builder.Services.AddControllers().AddJsonOptions(x =>
		{
			x.JsonSerializerOptions.NumberHandling = JsonNumberHandling.Strict;
			x.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
		});
		builder.Services.Configure<JsonOptions>(x =>
		{
			x.SerializerOptions.NumberHandling = JsonNumberHandling.Strict;
			x.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
		});
		builder.Services.AddProblemDetails();
		builder.Services.AddOpenApi(options =>
		{
			options.OpenApiVersion = OpenApiSpecVersion.OpenApi3_0;
			options.AddDocumentTransformer(async (doc, ctx, token) =>
			{
				var authenticationSchemeProvider = ctx.ApplicationServices.GetRequiredService<IAuthenticationSchemeProvider>();
				var authenticationSchemes = await authenticationSchemeProvider.GetAllSchemesAsync();
				if (authenticationSchemes.Any(authScheme => authScheme.Name == "Bearer"))
				{
					var securitySchemes = new Dictionary<string, IOpenApiSecurityScheme>
					{
						["Bearer"] = new OpenApiSecurityScheme
						{
							Type = SecuritySchemeType.Http,
							Scheme = "bearer",
							In = ParameterLocation.Header,
							BearerFormat = "Json Web Token"
						}
					};
					doc.Components ??= new OpenApiComponents();
					doc.Components.SecuritySchemes = securitySchemes;

					foreach (var operation in doc.Paths.Values.SelectMany(path => path.Operations!))
					{
						operation.Value.Security ??= [];
						operation.Value.Security.Add(new OpenApiSecurityRequirement
						{
							[new OpenApiSecuritySchemeReference("Bearer", doc)] = []
						});
					}
				}
			});
		});
		builder.Services.AddHealthChecks();

		builder.Services.AddAuthorization();

		var app = builder.Build();

		app.MapHealthChecks("/health");
		app.MapOpenApi();
		app.UseSwaggerUI(c =>
		{
			c.SwaggerEndpoint("/openapi/v1.json", "Randomizer api");
		});
		app.UseStaticFiles();
		app.UseSerilogRequestLogging();
		app.UseExceptionHandler();
		app.UseAuthentication();
		app.UseAuthorization();
		app.MapControllers();
		app.MapFallbackToFile("react-app/index.html");

		app.Run();
	}
}