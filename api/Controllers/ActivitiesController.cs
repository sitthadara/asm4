using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ToDo.Models;
using ToDo.DTOs;

namespace ToDo.Controllers;

[ApiController]
[Route("[controller]")]
public class ActivitiesController : ControllerBase
{
    private readonly ILogger<ActivitiesController> _logger;

    public ActivitiesController(ILogger<ActivitiesController> logger)
    {
        _logger = logger;
    }

    [HttpPost]
    [Authorize(Roles = "user")]
    public IActionResult Post([FromBody] DTOs.Activity data)
    {
        var db = new ToDoDbContext();

        if (User.Identity?.Name == null)
            return Unauthorized(new { message = "Authentication failed" });

        if (data.Name == null)
            return BadRequest(new { message = "All fields are required" });

        var a = new Models.Activity
        {
            Name = data.Name,
            When = data.When,
            UserId = Convert.ToUInt32(User.Identity.Name)
        };

        db.Activity.Add(a);
        db.SaveChanges();

        return Ok(new {id = a.Id});
    }

    [HttpGet]
    [Authorize(Roles = "user")]
    public IActionResult Get()
    {
        var db = new ToDoDbContext();

        if (User.Identity?.Name == null)
            return Unauthorized(new { message = "Authentication failed" });

        var Activities = from x in db.Activity
            where x.UserId == Convert.ToUInt32(User.Identity.Name)
            orderby x.When
            select new {
                id = x.Id,
                name = x.Name,
                when = x.When
            };

        if (!Activities.Any()) return NoContent();

        return Ok(Activities);
    }

    [HttpGet]
    [Route("{id}")]
    [Authorize(Roles = "user")]
    public IActionResult Get(uint id)
    {
        var db = new ToDoDbContext();

        if (User.Identity?.Name == null)
            return Unauthorized(new { message = "Authentication failed" });

        var Activity = (from x in db.Activity
            where x.UserId == Convert.ToUInt32(User.Identity.Name) && x.Id == id
            select new {
                id = x.Id,
                name = x.Name,
                when = x.When
            }).FirstOrDefault();

        if (Activity == null) return NotFound(new { message = "Activity not found" });

        return Ok(Activity);
    }

    [HttpPut]
    [Route("{id}")]
    [Authorize(Roles = "user")]
    public IActionResult Put(uint id, [FromBody] DTOs.Activity data)
    {
        var db = new ToDoDbContext();

        if (User.Identity?.Name == null)
            return Unauthorized(new { message = "Authentication failed" });

        if (data.Name == null)
            return BadRequest(new { message = "All fields are required" });

        var activity = (from x in db.Activity
                where x.UserId == Convert.ToUInt32(User.Identity.Name) && x.Id == id
                select x)
               .FirstOrDefault();

        if (activity == null) return NotFound(new { message = "Activity not found" });

        activity.Name = data.Name;
        activity.When = data.When;

        db.SaveChanges();

        return Ok();
    }

    [HttpDelete]
    [Route("{id}")]
    [Authorize(Roles = "user")]
    public IActionResult Delete(uint id)
    {
        var db = new ToDoDbContext();

        if (User.Identity?.Name == null)
            return Unauthorized(new { message = "Authentication failed" });

        var activity = (from x in db.Activity
                where x.UserId == Convert.ToUInt32(User.Identity.Name) && x.Id == id
                select x)
               .FirstOrDefault();

        if (activity == null) return NotFound(new { message = "Activity not found" });

        db.Activity.Remove(activity);
        db.SaveChanges();

        return Ok();
    }
}