import { Box, Group, Loader, Table, Text } from "@mantine/core";
import { useGetApiV1UsersUserIdPlaylistSets } from "../../gen";
import { useAuth } from "../auth/auth-provider";
import { PlaylistSetAddButton } from "./playlist-set-add-button";
import { PlaylistSetDeleteButton } from "./playlist-set-delete-button";
import { PlaylistSetEditButton } from "./playlist-set-edit-button";
import { ShowError } from "../error-handler/error-handler";
import { PlaylistSetPlayButton } from "./playlist-set-play-button";
import { WrappingText } from "../wrapping-text/wrapping-text";
import { GlowCard } from "../glow-card/glow-card";

export function PlaylistSetsTable() {
	const auth = useAuth()
	const playlistSetsFetcher = useGetApiV1UsersUserIdPlaylistSets(auth?.user?.uid ?? '')

	if (playlistSetsFetcher.isPending) {
		return <Loader />
	}

	if (playlistSetsFetcher.data?.status !== 200) {
		ShowError(playlistSetsFetcher.data)
		return
	}

	return <GlowCard>
		<Box style={{ overflowX: 'auto' }}>
			<Table>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Playlist set name</Table.Th>
						<Table.Th aria-label="Playlists count" title="Playlists count"></Table.Th>
						<Table.Th w={0}>
							<PlaylistSetAddButton />
						</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{playlistSetsFetcher.data.data?.length === 0 ? (
						<Table.Tr>
							<Table.Td colSpan={3}>
								<Text ta="center" c="dimmed">
									Nothing to show here.
								</Text>
							</Table.Td>
						</Table.Tr>
					) : (
						playlistSetsFetcher.data.data.map(playlistSet => (
							<Table.Tr key={playlistSet.playlistSetId}>
								<Table.Td>
									<WrappingText>{playlistSet.playlistSetName}</WrappingText>
								</Table.Td>
								<Table.Td><Text size="xs" miw={80} c='dimmed'>{PlaylistCountText(playlistSet.playlists.length)}</Text></Table.Td>
								<Table.Td>
									<Group preventGrowOverflow={false} wrap="nowrap" gap={15}>
										<PlaylistSetPlayButton playlistSet={playlistSet} />
										<PlaylistSetEditButton playlistSet={playlistSet} />
										<PlaylistSetDeleteButton playlistSet={playlistSet} />
									</Group>
								</Table.Td>
							</Table.Tr>
						))
					)}
				</Table.Tbody>
			</Table>
		</Box>
	</GlowCard>
}

function PlaylistCountText(count: number) {
	if (count === 0) {
		return 'This playlist set is empty.'
	}

	if (count === 1) {
		return 'This playlist set has 1 playlist.'
	}

	return `This playlist set has ${count} playlists.`
}