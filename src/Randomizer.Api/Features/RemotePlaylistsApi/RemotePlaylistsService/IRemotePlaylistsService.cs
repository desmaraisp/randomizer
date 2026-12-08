using Microsoft.Extensions.Options;
using Randomizer.Dal;

namespace Randomizer.Api.Features.RemotePlaylistsApi.RemotePlaylistsService;

public interface IRemotePlaylistsService
{
	public Task<GetRemotePlaylistDto> GetPlaylistContents(string playlistId, CancellationToken cancellationToken);
}

public interface IRemotePlaylistsServiceResolver
{
	public IRemotePlaylistsService GetService(MusicProvider musicProvider);
}
public class RemotePlaylistsServiceResolver(IOptions<RemotePlaylistsServiceOptions> options, IServiceProvider sp) : IRemotePlaylistsServiceResolver
{
	public IRemotePlaylistsService GetService(MusicProvider musicProvider)
	{
		return musicProvider switch
		{
			MusicProvider.Youtube when options.Value.YoutubeServiceImplementation is YoutubeServiceImplementation.GoogleApi => sp.GetRequiredService<YoutubePlaylistsService>(),
			MusicProvider.Youtube when options.Value.YoutubeServiceImplementation is YoutubeServiceImplementation.Fake => sp.GetRequiredService<FakeYoutubePlaylistsService>(),
			MusicProvider.Spotify when options.Value.SpotifyServiceImplementation is SpotifyServiceImplementation.SpotifyApi => sp.GetRequiredService<SpotifyPlaylistsService>(),
			MusicProvider.Spotify when options.Value.SpotifyServiceImplementation is SpotifyServiceImplementation.Fake => sp.GetRequiredService<FakeSpotifyPlaylistsService>(),
			_ => throw new NotImplementedException("No playlist provider implemented")
		};
	}
}