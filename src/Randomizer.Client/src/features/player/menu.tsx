import { faFastBackward, faFastForward, faShuffle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Text, Group, Stack, Paper, ActionIcon } from "@mantine/core";
import { useAuth } from "../auth/auth-provider";
import { invalidateGetApiV1UsersUserIdPlaylistSetsPlaylistSetIdPlayer, usePutApiV1UsersUserIdPlaylistSetsPlaylistSetIdPlayer, type getApiV1UsersUserIdPlaylistSetsPlaylistSetIdPlayerResponseSuccess } from "../../gen";
import { useQueryClient } from "@tanstack/react-query";
import { useTrackIndexIterator } from "./current-track-index-updater";

export function PlayerMenu({ data, playlistSetId }: { data: getApiV1UsersUserIdPlaylistSetsPlaylistSetIdPlayerResponseSuccess, playlistSetId: string }) {
	const auth = useAuth()
	const queryClient = useQueryClient()
	const mutator = usePutApiV1UsersUserIdPlaylistSetsPlaylistSetIdPlayer()
	const { iterator } = useTrackIndexIterator(playlistSetId, data)

	return (
		<Paper withBorder p={'xs'}>
			<Stack gap={0}>
				<Text truncate ta='center'>{`(${data.data.currentTrackIndex + 1}/${data.data.tracks.length}) ${data.data.tracks[data.data.currentTrackIndex].trackName}`}</Text>
				<Group justify="space-evenly">
					<ActionIcon title="Next track" aria-label="Next track" variant="transparent" onClick={async () => iterator((old) => old - 1)}>
						<FontAwesomeIcon icon={faFastBackward} />
					</ActionIcon>
					<ActionIcon title="Shuffle tracks" aria-label="Shuffle tracks" variant="transparent" onClick={async () => {
						await mutator.mutateAsync({
							playlistSetId: playlistSetId,
							userId: auth?.user?.uid ?? '',
							data: {
								currentTrackIndex: 0,
								seed: data.data.seed + 1
							}
						}, {
							onSuccess: async () => {
								invalidateGetApiV1UsersUserIdPlaylistSetsPlaylistSetIdPlayer(queryClient, auth?.user?.uid ?? '', playlistSetId)
							}
						})
					}}>
						<FontAwesomeIcon icon={faShuffle} />
					</ActionIcon>
					<ActionIcon title="Previous track" aria-label="Previous track" variant="transparent" onClick={async () => iterator((old) => old + 1)}>
						<FontAwesomeIcon icon={faFastForward} />
					</ActionIcon>
				</Group>
			</Stack>
		</Paper>
	)
}