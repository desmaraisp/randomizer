import { Card, Group, Table, Text } from "@mantine/core";
import type { GetLocalPlaylistApiModel } from "../../gen/model";
import { TrackLink } from "./track-link";
import { PlaylistLink } from "./playlist-link";
import { TrackDeleteButton } from "./delete-track-button";
import { WrappingText } from "../wrapping-text/wrapping-text";
import { GlowCard } from "../glow-card/glow-card";

export function EditPlaylist({ playlist }: { playlist: GetLocalPlaylistApiModel }) {
	return <GlowCard>
		<Card.Section withBorder p="sm">
			<Group wrap="nowrap">
				<WrappingText mr={"auto"}>{playlist.playlistName}</WrappingText>
				<PlaylistLink Playlist={playlist} />
			</Group>
		</Card.Section>
		<Card.Section>
			<Table>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Tracks</Table.Th>
						<Table.Th w={0}>Link</Table.Th>
						<Table.Th w={0} />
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
								<Table.Td>
									<WrappingText>{track.trackName}</WrappingText>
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
	</GlowCard>
}