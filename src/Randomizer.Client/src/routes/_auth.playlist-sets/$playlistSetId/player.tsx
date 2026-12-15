import { Title, Group, Stack, Loader } from '@mantine/core'
import { createFileRoute } from '@tanstack/react-router'
import { PlayerMenu } from '../../../features/player/menu'
import { useGetApiV1UsersUserIdPlaylistSetsPlaylistSetIdPlayer } from '../../../gen'
import { useAuth } from '../../../features/auth/auth-provider'
import { ShowError } from '../../../features/error-handler/error-handler'
import { PlayerMainDisplay } from '../../../features/player/main-display'
import { GlowCard } from '../../../features/glow-card/glow-card'

export const Route = createFileRoute(
	'/_auth/playlist-sets/$playlistSetId/player',
)({
	component: RouteComponent,
})

function RouteComponent() {
	const auth = useAuth()
	const { playlistSetId } = Route.useParams()
	const fetcher = useGetApiV1UsersUserIdPlaylistSetsPlaylistSetIdPlayer(auth?.user?.uid ?? '', playlistSetId)

	if(fetcher.isFetching) {
		return <Loader/>
	}

	if(fetcher.data?.status !== 200){
		ShowError(fetcher.data)
		return <></>
	}

	if(fetcher.data.data.tracks.length === 0){
		return <>Nothing to see here</>
	}

	return <>
		<Title>Player</Title>
		<Group justify="space-evenly" wrap="wrap" align="stretch">
			<GlowCard style={{ flex: 2, aspectRatio: '16/9', minWidth: '400px', height:'fit-content' }} >
				<PlayerMainDisplay playlistSetId={playlistSetId} data={fetcher.data} />
			</GlowCard>
			<Stack style={{ flex: 1 }}>
				<PlayerMenu playlistSetId={playlistSetId} data={fetcher.data} />
				{/* <TracksListDisplayTable /> */}
			</Stack>
		</Group>

	</>
}
