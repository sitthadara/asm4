using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Cryptography.KeyDerivation;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using System.Security.Cryptography;
using System.Text;
using ToDo.Models;
using ToDo.DTOs;

namespace ToDo.Controllers;

[ApiController]
[Route("[controller]")]
public class UsersController : ControllerBase
{
    private readonly ILogger<UsersController> _logger;

    public UsersController(ILogger<UsersController> logger)
    {
        _logger = logger;
    }

    private static string GenerateSalt24()
    {
        byte[] saltBytes = new byte[16];
        RandomNumberGenerator.Fill(saltBytes);
        return Convert.ToBase64String(saltBytes);
    }

    [HttpPost]
    public IActionResult Post([FromBody] DTOs.Register data)
    {
        if (data.NationalId == null ||
            data.Password == null ||
            data.Title == null ||
            data.FirstName == null ||
            data.LastName == null)
        {
            return BadRequest(new { message = "All fields are required" });
        }

        var db = new ToDoDbContext();

        var user = (from x in db.User
            where x.NationalId == data.NationalId
            select x).FirstOrDefault();

        if (user != null)
        {
            return Conflict(new { message = "User already exists" });
        }

        var Salt = GenerateSalt24();

        string hash = Convert.ToBase64String(KeyDerivation.Pbkdf2(
            password: data.Password,
            salt: Convert.FromBase64String(Salt),
            prf: KeyDerivationPrf.HMACSHA256,
            iterationCount: 100000,
            numBytesRequested: 256 / 8));

        var u = new Models.User
        {
            NationalId = data.NationalId,
            Salt = Salt,
            HashedPassword = hash,
            Title = data.Title,
            FirstName = data.FirstName,
            LastName = data.LastName
        };

        db.User.Add(u);
        db.SaveChanges();

        var desc = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new Claim[]
            {
                new Claim(ClaimTypes.Name, u.Id.ToString()),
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

    [HttpGet]
    [Authorize(Roles = "user")]
    public IActionResult Get()
    {
        var db = new ToDoDbContext();

        if (User.Identity?.Name == null)
            return Unauthorized(new { message = "Authentication failed" });


        var user = (from x in db.User
            where x.Id == Convert.ToUInt32(User.Identity.Name)
            select new {
                id = x.Id,
                nationalId = x.NationalId,
                title = x.Title,
                firstName = x.FirstName,
                lastName = x.LastName
            }).FirstOrDefault();

        if (user == null) return NotFound(new { message = "User not found" });

        return Ok(user);
    }
}