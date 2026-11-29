using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using TodoApi;

var builder = WebApplication.CreateBuilder(args);

// Register the DbContext in the DI container
var connectionString = builder.Configuration.GetConnectionString("ToDoDB");
builder.Services.AddDbContext<ToDoDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

// JWT settings (Key, Issuer, Audience) come from the "Jwt" section in appsettings.json
var jwt = builder.Configuration.GetSection("Jwt");
var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Key"]!));

// Tells the server how to check the token that arrives in the Authorization header
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwt["Issuer"],
            ValidAudience = jwt["Audience"],
            IssuerSigningKey = key
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    // Adds the "Authorize" button to Swagger, so the token can be pasted there
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Paste the token only (without the word Bearer)"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Order matters: CORS first, then "who are you?", then "are you allowed?"
app.UseCors("AllowAll");
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/", () => "Hello World!");

// All /items routes require a valid token
var items = app.MapGroup("/items").RequireAuthorization();

// GET /items - all tasks
items.MapGet("/", async (ToDoDbContext db) =>
    await db.Items.ToListAsync());

// POST /items - add a new task (the task comes in the request body as JSON)
items.MapPost("/", async (ToDoDbContext db, Item newItem) =>
{
    newItem.Id = 0;                    // the DB generates the Id (AUTO_INCREMENT)
    newItem.IsComplete ??= false;      // a new task is not complete
    db.Items.Add(newItem);
    await db.SaveChangesAsync();
    return Results.Created($"/items/{newItem.Id}", newItem);
});

// PUT /items/{id} - update a task (only the fields that were sent)
items.MapPut("/{id}", async (ToDoDbContext db, int id, Item input) =>
{
    var item = await db.Items.FindAsync(id);
    if (item is null) return Results.NotFound();
    if (input.Name is not null) item.Name = input.Name;
    if (input.IsComplete is not null) item.IsComplete = input.IsComplete;
    await db.SaveChangesAsync();
    return Results.Ok(item);
});

// DELETE /items/{id} - delete a task
items.MapDelete("/{id}", async (ToDoDbContext db, int id) =>
{
    var item = await db.Items.FindAsync(id);
    if (item is null) return Results.NotFound();
    db.Items.Remove(item);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

// POST /register - new user (open to everyone), returns a token
app.MapPost("/register", async (ToDoDbContext db, LoginDto dto) =>
{
    if (string.IsNullOrWhiteSpace(dto.Username) || string.IsNullOrWhiteSpace(dto.Password))
        return Results.BadRequest("Username and password are required");

    if (await db.Users.AnyAsync(u => u.Username == dto.Username))
        return Results.Conflict("Username already exists");

    var user = new User
    {
        Username = dto.Username,
        Password = BCrypt.Net.BCrypt.HashPassword(dto.Password)   // store a hash, never the password itself
    };
    db.Users.Add(user);
    await db.SaveChangesAsync();

    return Results.Ok(new { token = CreateToken(user) });
});

// POST /login - existing user, returns a token
app.MapPost("/login", async (ToDoDbContext db, LoginDto dto) =>
{
    var user = await db.Users.FirstOrDefaultAsync(u => u.Username == dto.Username);
    if (user is null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.Password))
        return Results.Unauthorized();

    return Results.Ok(new { token = CreateToken(user) });
});

app.Run();

// ---------- Helpers ----------

// Creates a signed token that holds the user's id and name
string CreateToken(User user)
{
    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Name, user.Username)
    };
    var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
    var token = new JwtSecurityToken(
        issuer: jwt["Issuer"],
        audience: jwt["Audience"],
        claims: claims,
        expires: DateTime.UtcNow.AddHours(2),
        signingCredentials: creds);
    return new JwtSecurityTokenHandler().WriteToken(token);
}

record LoginDto(string Username, string Password);
