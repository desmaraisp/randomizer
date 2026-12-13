import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpotify, faYoutube } from "@fortawesome/free-brands-svg-icons";
import type { MusicProvider } from "../../gen/model";
import { Anchor } from "@mantine/core";

const YoutubePrefix = "https://www.youtube.com/watch?v="
const SpotifyPrefix = "https://open.spotify.com/track/"

export function TrackLink({ remoteTrackId, type}: { type: MusicProvider, remoteTrackId: string }) {
	const icon = type === 'Youtube' ? faYoutube : faSpotify;
	const linkPrefix = type === 'Youtube' ? YoutubePrefix : SpotifyPrefix;

	return <div style={{ height: "20px" }}>
		<Anchor target='_blank' href={`${linkPrefix}${remoteTrackId}`}>
			<FontAwesomeIcon icon={icon} />
		</Anchor>
	</div>;
}