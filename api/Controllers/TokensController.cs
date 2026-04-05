using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Cryptography.KeyDerivation;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ToDo.Models;
using ToDo.DTOs;

namespace ToDo.Controllers;

[ApiController]
[Route("[controller]")]
public class TokensController : ControllerBase
{
    private readonly ILogger<TokensController> _logger;

    public TokensController(ILogger<TokensController> logger)
    {
        _logger = logger;
    }

    [HttpPost]
    public IActionResult Post([FromBody] DTOs.Login data)
    {

        if (data.NationalId == null ||
            data.Password == null
        )
        {
            return BadRequest(new { message = "All fields are required" });
        }

        var db = new ToDoDbContext();

        var user = (from x in db.User
                    where x.NationalId == data.NationalId
                    select x).FirstOrDefault();

        if (user == null) return Unauthorized(new { message = "User not found" });
        
        string hash = Convert.ToBase64String(KeyDerivation.Pbkdf2(
            password: data.Password,
            salt: Convert.FromBase64String(user.Salt),
            prf: KeyDerivationPrf.HMACSHA256,
            iterationCount: 100000,
            numBytesRequested: 256 / 8));

        if (hash != user.HashedPassword) return Unauthorized(new { message = "Password not correct" });

        var desc = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new Claim[]
            {
                new Claim(ClaimTypes.Name, user.Id.ToString()),
                new Claim(ClaimTypes.Role, "user")
            }),
            NotBefore = DateTime.UtcNow,
            Expires = DateTime.UtcNow.AddHours(3),
            IssuedAt = DateTime.UtcNow,
            Issuer = "ToDo",
            Audience = "public",
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(
                    Encoding.UTF8.GetBytes(Program.SecurityKey)
                ),
                SecurityAlgorithms.HmacSha256Signature
            )
        };

        var handler = new JwtSecurityTokenHandler();
        var token = handler.CreateToken(desc);

        return Ok(new
        {
            token = handler.WriteToken(token)
        });
    }
}