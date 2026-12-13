import { Card, Group, Popover, Table, Text } from "@mantine/core";
import type { GetLocalPlaylistApiModel } from "../../gen/model";
import { TrackLink } from "./track-link";
import { PlaylistLink } from "./playlist-link";
import { TrackDeleteButton } from "./delete-track-button";

export function EditPlaylist({ playlist }: { playlist: GetLocalPlaylistApiModel }) {
	return <Card withBorder shadow="sm">
		<Card.Section withBorder p="sm">
			<Group>
				<Text mr={"auto"} truncate='end' style={{ maxWidth: '30vw' }}>{playlist.playlistName}</Text>
				<PlaylistLink Playlist={playlist} />
			</Group>
		</Card.Section>
		<Card.Section>
			<Table style={{ tableLayout: "fixed", width: "100%" }}>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Tracks</Table.Th>
						<Table.Th w={50}>Link</Table.Th>
						<Table.Th w={50} />
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{playlist.tracks?.length === 0 ? (
						<Table.Tr>
							<Table.Td colSpan={3}>
								<Text ta="center" c="dimmed">
									Nothing to show here.
								</Text>
							</Table.Td>
						</Table.Tr>
					) : (
						playlist.tracks.map(track => (
							<Table.Tr key={track.localTrackId}>
								<Table.Td style={{ overflow: "hidden" }}>
									<Text truncate="end" style={{ cursor: "pointer", textOverflow: 'ellipsis' }}>{track.trackName}</Text>
								</Table.Td>
								<Table.Td>
									<TrackLink remoteTrackId={track.remoteTrackId} type={playlist.musicProvider} />
								</Table.Td>
								<Table.Td>
									<Group preventGrowOverflow={false} wrap="nowrap" gap={15}>
										<TrackDeleteButton playlistId={playlist.playlistId} track={track} />
									</Group>
								</Table.Td>
							</Table.Tr>
						))
					)}
				</Table.Tbody>
			</Table>
		</Card.Section>
	</Card>
}