import { Box, Group, Loader, Table, Text } from "@mantine/core";
import { PlaylistLink } from "./playlist-link";
import { useGetApiV1UsersUserIdLocalPlaylists } from "../../gen";
import { useAuth } from "../auth/auth-provider";
import { PlaylistDeleteButton } from "./delete-button";
import { RefreshPlaylistButton } from "./refresh-playlist-button";
import { StatusIcon } from "./status-icon";
import { PlaylistEditButton } from "./edit-button";
import { WrappingText } from "../wrapping-text/wrapping-text";
import { GlowCard } from "../glow-card/glow-card";

export function PlaylistsDisplayTable() {
	const auth = useAuth()
	const getter = useGetApiV1UsersUserIdLocalPlaylists(auth?.user?.uid ?? '');

	if (getter.isPending) {
		return <Loader />
	}
	if (getter.isError || getter.data?.status !== 200) {
		return <>Nothing to show here</>
	}
	const playlists = getter.data?.data;

	return <GlowCard>
		<Box style={{ overflowX: 'auto' }}>
			<Table>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Name</Table.Th>
						<Table.Th>Tracks</Table.Th>
						<Table.Th w={0}>Link</Table.Th>
						<Table.Th w={0}>Status</Table.Th>
						<Table.Th w={0} />
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{playlists?.length === 0 ? (
						<Table.Tr>
							<Table.Td colSpan={5}>
								<Text ta="center" c="dimmed">
									Nothing to show here.
								</Text>
							</Table.Td>
						</Table.Tr>
					) : (
						playlists.map(playlist => (
							<Table.Tr key={playlist.playlistId}>
								<Table.Td><WrappingText>{playlist.playlistName}</WrappingText></Table.Td>
								<Table.Td>{playlist.trackCount}</Table.Td>
								<Table.Td>
									<PlaylistLink Playlist={playlist} />
								</Table.Td>
								<Table.Td>
									<StatusIcon playlist={playlist} />
								</Table.Td>
								<Table.Td>
									<Group preventGrowOverflow={false} wrap="nowrap" gap='clamp(2px, 1vw, 15px)'>
										<PlaylistEditButton playlist={playlist} />
										<RefreshPlaylistButton playlistData={playlist} />
										<PlaylistDeleteButton playlist={playlist} />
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