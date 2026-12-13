import { createFileRoute } from '@tanstack/react-router'
import { useAuth } from '../../../features/auth/auth-provider'
import { useGetApiV1UsersUserIdLocalPlaylistsPlaylistId } from '../../../gen'
import { Loader } from '@mantine/core'
import { ShowError } from '../../../features/error-handler/error-handler'
import { EditPlaylist } from '../../../features/playlist/edit-playlist'

export const Route = createFileRoute('/_auth/playlists/$playlistId/edit')({
	component: RouteComponent,
})

function RouteComponent() {
	const auth = useAuth()
	const { playlistId } = Route.useParams()
	const getter = useGetApiV1UsersUserIdLocalPlaylistsPlaylistId(auth?.user?.uid ?? '', playlistId)

	if (getter.isFetching) return <Loader />

	if (getter.data?.status === 404) {
		return <>Nothing to see here</>
	}

	if (getter.data?.status === 200) {
		return <EditPlaylist playlist={getter.data?.data} />
	}

	ShowError(getter.data)

}
