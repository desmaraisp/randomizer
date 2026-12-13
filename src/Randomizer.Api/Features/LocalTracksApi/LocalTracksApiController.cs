using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Randomizer.Api.Features.Authentication;
using Randomizer.Dal;

namespace Randomizer.Api.Features.LocalTracksApi;


[ApiController]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Policy = RouteUserIdAuthorizationHandler.RouteUserIdPolicyName)]
[Route("api/v1/users/{userId}/local-tracks")]
public class LocalTracksApiController(RandomizerContext dbContext) : ControllerBase
{
	[HttpDelete("{trackId:Guid}")]
	[ProducesResponseType(204)]
	[ProducesResponseType(typeof(ValidationProblemDetails), 400)]
	[ProducesResponseType(typeof(ProblemDetails), 401)]
	[ProducesResponseType(typeof(ProblemDetails), 404)]
	[ProducesResponseType(typeof(ProblemDetails), 500)]
	public async Task<IActionResult> DeleteLocalTrack([FromRoute] string userId, [FromRoute] Guid trackId)
	{
		var res = await dbContext.PlaylistTracks.Where(x => x.Playlist.UserId == userId && x.PlaylistTrackId == trackId).ExecuteDeleteAsync(HttpContext.RequestAborted);
		if (res > 0)
		{
			return NoContent();
		}
		return NotFound();
	}

}