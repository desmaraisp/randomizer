import { ActionIcon } from "@mantine/core";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { GetLocalPlaylistMetadataApiModel } from "../../gen/model";
import { Link } from "@tanstack/react-router";

export function PlaylistEditButton({ playlist }: { playlist: GetLocalPlaylistMetadataApiModel }) {

	return <ActionIcon 
				variant="subtle"
				renderRoot={(props) => <Link to="/playlists/$playlistId/edit" params={{ playlistId: playlist.playlistId }} {...props} />}
		>
		<FontAwesomeIcon icon={faEdit} />
	</ActionIcon>;
}

