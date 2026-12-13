import { ActionIcon } from "@mantine/core";
import { invalidateGetApiV1UsersUserIdLocalPlaylists, invalidateGetApiV1UsersUserIdLocalPlaylistsPlaylistId, useDeleteApiV1UsersUserIdLocalTracksTrackId } from "../../gen";
import { useQueryClient } from "@tanstack/react-query";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "../auth/auth-provider";
import type { GetPlaylistTrackApiModel } from "../../gen/model";

export function TrackDeleteButton({ track, playlistId }: { track: GetPlaylistTrackApiModel, playlistId: string }) {
	const mutator = useDeleteApiV1UsersUserIdLocalTracksTrackId();
	const auth = useAuth();
	const queryClient = useQueryClient()
	const title = `Delete track '${track.trackName}'`


	return <ActionIcon loading={mutator.isPending} variant="subtle" aria-label={title} title={title} onClick={async () => {
		mutator.mutate({
			trackId: track.localTrackId,
			userId: auth?.user?.uid ?? ""
		}, {
			onSuccess: async () => {
				await invalidateGetApiV1UsersUserIdLocalPlaylists(queryClient, auth?.user?.uid ?? '');
				await invalidateGetApiV1UsersUserIdLocalPlaylistsPlaylistId(queryClient, auth?.user?.uid ?? '', playlistId);
			}
		});
	}}>
		<FontAwesomeIcon
			icon={faTrash} />
	</ActionIcon>;
}

