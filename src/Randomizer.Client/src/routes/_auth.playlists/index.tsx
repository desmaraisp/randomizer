import { createFileRoute } from "@tanstack/react-router"
import { Stack, Title } from "@mantine/core"
import { RemotePlaylistImportForm } from "../../features/remote-playlist/remote-playlist-import-form";
import { PlaylistsDisplayTable } from "../../features/playlist/display-table";

export const Route = createFileRoute('/_auth/playlists/')({
  component: RouteComponent,
})

function RouteComponent() {
	return (
		<>
			<Title>Playlists</Title>
			<Stack>
				<PlaylistsDisplayTable />
				<RemotePlaylistImportForm />
			</Stack>
		</>
	)
}