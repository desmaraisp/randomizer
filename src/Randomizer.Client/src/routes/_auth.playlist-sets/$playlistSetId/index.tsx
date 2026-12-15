import { createFileRoute } from '@tanstack/react-router'
import { useGetApiV1UsersUserIdPlaylistSetsPlaylistSetId } from '../../../gen'
import { useAuth } from '../../../features/auth/auth-provider'
import { Loader } from '@mantine/core'
import { EditPlaylistSetForm } from '../../../features/playlist-set/edit-playlist-set-form'
import { ShowError } from '../../../features/error-handler/error-handler'
import { GlowCard } from '../../../features/glow-card/glow-card'

export const Route = createFileRoute('/_auth/playlist-sets/$playlistSetId/')({
	component: RouteComponent,
})

function RouteComponent() {
	const { playlistSetId } = Route.useParams()

	return <PlaylistSetDetails playlistSetId={playlistSetId} />
}

function PlaylistSetDetails({ playlistSetId }: { playlistSetId: string }) {
	const auth = useAuth()
	const getter = useGetApiV1UsersUserIdPlaylistSetsPlaylistSetId(auth?.user?.uid ?? '', playlistSetId)


	if (getter.isPending) {
		return <Loader />
	}

	if (getter.data?.status === 404) {
		return <>Nothing to see here</>
	}

	if (getter.data?.status === 200) {
		return <GlowCard>
			<EditPlaylistSetForm playlistSet={getter.data?.data} />
		</GlowCard>
	}

	ShowError(getter.data)
}

