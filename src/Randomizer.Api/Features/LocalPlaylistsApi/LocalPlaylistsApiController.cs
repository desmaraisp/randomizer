using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Randomizer.Api.Features.Authentication;
using Randomizer.Dal;

namespace Randomizer.Api.Features.LocalPlaylistsApi;


[ApiController]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Policy = RouteUserIdAuthorizationHandler.RouteUserIdPolicyName)]
[Route("api/v1/users/{userId}/local-playlists")]
public class LocalPlaylistsApiController(RandomizerContext dbContext) : ControllerBase
{
	[HttpGet]
	[ProducesResponseType(typeof(List<GetLocalPlaylistMetadataApiModel>), 200)]
	[ProducesResponseType(typeof(ValidationProblemDetails), 400)]
	[ProducesResponseType(typeof(ProblemDetails), 401)]
	[ProducesResponseType(typeof(ProblemDetails), 500)]
	public async Task<ActionResult<GetLocalPlaylistMetadataApiModel>> GetLocalPlaylistsMetadata([FromRoute] string userId)
	{
		var res = await dbContext.Playlists.Where(x => x.UserId == userId).Select(x => new GetLocalPlaylistMetadataApiModel
		{
			PlaylistId = x.PlaylistId,
			MusicProvider = x.PlaylistType,
			PlaylistName = x.PlaylistName,
			UsedByPlaylistSets = x.PlaylistSetPlaylistMappings.Count(),
			RemotePlaylistId = x.RemotePlaylistId,
			TrackCount = x.TrackCount
		}).ToListAsync(HttpContext.RequestAborted);

		return Ok(res);
	}

	[HttpGet("{playlistId:Guid}")]
	[ProducesResponseType(typeof(GetLocalPlaylistApiModel), 200)]
	[ProducesResponseType(typeof(ValidationProblemDetails), 400)]
	[ProducesResponseType(typeof(ProblemDetails), 401)]
	[ProducesResponseType(typeof(ProblemDetails), 404)]
	[ProducesResponseType(typeof(ProblemDetails), 500)]
	public async Task<ActionResult<GetLocalPlaylistApiModel>> GetLocalPlaylist([FromRoute] string userId, [FromRoute] Guid playlistId)
	{
		var res = await dbContext.Playlists.Where(x => x.UserId == userId && x.PlaylistId == playlistId).Select(x => new GetLocalPlaylistApiModel
		{
			PlaylistId = x.PlaylistId,
			MusicProvider = x.PlaylistType,
			PlaylistName = x.PlaylistName,
			UsedByPlaylistSets = x.PlaylistSetPlaylistMappings.Count(),
			Tracks = x.PlaylistTracks.Select(y => new GetPlaylistTrackApiModel
			{
				LocalTrackId = y.PlaylistTrackId,
				RemoteTrackId = y.RemoteTrackId,
				TrackName = y.TrackName
			}).ToList(),
			RemotePlaylistId = x.RemotePlaylistId,
			TrackCount = x.TrackCount
		}).SingleOrDefaultAsync(HttpContext.RequestAborted);

		if(res is null) return NotFound();

		return Ok(res);
	}

	[HttpDelete("{playlistId:Guid}")]
	[ProducesResponseType(204)]
	[ProducesResponseType(typeof(ValidationProblemDetails), 400)]
	[ProducesResponseType(typeof(ProblemDetails), 401)]
	[ProducesResponseType(typeof(ProblemDetails), 404)]
	[ProducesResponseType(typeof(ProblemDetails), 500)]
	public async Task<IActionResult> DeleteLocalPlaylist([FromRoute] string userId, [FromRoute] Guid playlistId)
	{
		var res = await dbContext.Playlists.Where(x => x.UserId == userId && x.PlaylistId == playlistId).ExecuteDeleteAsync(HttpContext.RequestAborted);
		if (res > 0)
		{
			return NoContent();
		}
		return NotFound();
	}

	[HttpPost]
	[ProducesResponseType(201)]
	[ProducesResponseType(typeof(ValidationProblemDetails), 400)]
	[ProducesResponseType(typeof(ProblemDetails), 401)]
	[ProducesResponseType(typeof(ProblemDetails), 500)]
	public async Task<IActionResult> AddLocalPlaylist([FromRoute] string userId, [FromBody] UpdateLocalPlaylistApiModel payload)
	{
		dbContext.Playlists.Add(new Playlist
		{
			PlaylistName = payload.PlaylistName,
			PlaylistType = payload.MusicProvider,
			RemotePlaylistId = payload.RemotePlaylistId,
			TrackCount = payload.Tracks.Count,
			UserId = userId,
			PlaylistTracks = payload.Tracks.ConvertAll(x => new PlaylistTrack
			{
				RemoteTrackId = x.RemoteTrackId,
				TrackName = x.TrackName,
			})
		});
		await dbContext.SaveChangesAsync(HttpContext.RequestAborted);
		return Created();
	}

	[HttpPut("{playlistId:Guid}")]
	[ProducesResponseType(204)]
	[ProducesResponseType(typeof(ValidationProblemDetails), 400)]
	[ProducesResponseType(typeof(ProblemDetails), 401)]
	[ProducesResponseType(typeof(ProblemDetails), 404)]
	[ProducesResponseType(typeof(ProblemDetails), 500)]
	public async Task<IActionResult> UpdateLocalPlaylist([FromRoute] string userId, [FromRoute] Guid playlistId, [FromBody] UpdateLocalPlaylistApiModel payload)
	{
		var res = await dbContext.Playlists.Include(x => x.PlaylistTracks).Where(x => x.UserId == userId && x.PlaylistId == playlistId).SingleOrDefaultAsync(HttpContext.RequestAborted);
		if (res == null)
		{
			return NotFound();
		}

		res.PlaylistName = payload.PlaylistName;
		res.PlaylistTracks = payload.Tracks.ConvertAll(x => new PlaylistTrack
		{
			RemoteTrackId = x.RemoteTrackId,
			TrackName = x.TrackName,
		});
		res.PlaylistType = payload.MusicProvider;
		res.RemotePlaylistId = payload.RemotePlaylistId;
		res.TrackCount = payload.Tracks.Count;

		await dbContext.SaveChangesAsync(HttpContext.RequestAborted);
		return NoContent();
	}

}