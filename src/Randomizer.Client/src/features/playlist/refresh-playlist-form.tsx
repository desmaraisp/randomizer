import { useForm } from "@mantine/form";
import { Button, Card, Stack, Text } from "@mantine/core";
import type { GetLocalPlaylistMetadataApiModel, GetRemotePlaylistApiModel } from "../../gen/model";
import { invalidateGetApiV1UsersUserIdLocalPlaylists, usePutApiV1UsersUserIdLocalPlaylistsPlaylistId } from "../../gen";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../auth/auth-provider";

type FromPropsType = {
	newPlaylistData: GetRemotePlaylistApiModel;
	currentPlaylistData: GetLocalPlaylistMetadataApiModel;
	cancelCallback: () => void
};

export function RefreshPlaylistForm({ newPlaylistData, currentPlaylistData, cancelCallback }: FromPropsType) {
	const form = useForm()
	const auth = useAuth();
	const queryClient = useQueryClient()
	const mutator = usePutApiV1UsersUserIdLocalPlaylistsPlaylistId()

	const handler = async () => {
		await mutator.mutate({
			playlistId: currentPlaylistData.playlistId,
			data: {
				remotePlaylistId: newPlaylistData.playlistId,
				...newPlaylistData,
				tracks: newPlaylistData.tracks.map(x => ({ ...x }))
			},
			userId: auth?.user?.uid ?? ''
		}, {
			onSuccess: async () => {
				await invalidateGetApiV1UsersUserIdLocalPlaylists(queryClient, auth?.user?.uid ?? '');
				cancelCallback()
			}
		})
	}

	return (
		<Card>
			<form onSubmit={form.onSubmit(handler)}>
				<Stack>
					<Text>
						{
							`Refreshing ${currentPlaylistData.musicProvider} playlist ${currentPlaylistData.playlistName}`
						}
					</Text>
					<Text>
						{
							`${newPlaylistData.tracks.length} tracks found`
						}
					</Text>

					<Button type='submit'>Update playlist</Button>
					<Button type='reset' onClick={cancelCallback}>Cancel</Button>
				</Stack>
			</form>
		</Card>
	)
}