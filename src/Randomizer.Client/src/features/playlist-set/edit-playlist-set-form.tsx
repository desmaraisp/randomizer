import { Stack, TextInput, Group, Button, Loader, Table, Checkbox } from "@mantine/core"
import { useForm } from "@mantine/form"
import { useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"
import { usePutApiV1UsersUserIdPlaylistSetsPlaylistSetId, invalidateGetApiV1UsersUserIdPlaylistSets, invalidateGetApiV1UsersUserIdPlaylistSetsPlaylistSetId, useGetApiV1UsersUserIdLocalPlaylists } from "../../gen"
import type { GetPlaylistSetApiModel, UpdateOrCreatePlaylistSetApiModel } from "../../gen/model"
import { useAuth } from "../auth/auth-provider"
import { PlaylistSetDeleteButton } from "./playlist-set-delete-button"
import { useRouter } from "@tanstack/react-router"
import { ShowError } from "../error-handler/error-handler"
import { PlaylistSetPlayButton } from "./playlist-set-play-button"
import { WrappingText } from "../wrapping-text/wrapping-text"

type SetterLambda = () => string[]
export function EditPlaylistSetForm({ playlistSet }: { playlistSet: GetPlaylistSetApiModel }) {
	const mutator = usePutApiV1UsersUserIdPlaylistSetsPlaylistSetId()
	const router = useRouter()
	const queryClient = useQueryClient()
	const auth = useAuth()
	const form = useForm<UpdateOrCreatePlaylistSetApiModel>({
		initialValues: {
			name: playlistSet.playlistSetName,
			playlists: playlistSet.playlists.map(x => x.playlistId)
		}
	})
	const handler = useCallback(async (values: UpdateOrCreatePlaylistSetApiModel) => {
		mutator.mutateAsync({
			data: values,
			playlistSetId: playlistSet.playlistSetId,
			userId: auth?.user?.uid ?? ''
		}, {
			onSuccess: () => {
				invalidateGetApiV1UsersUserIdPlaylistSets(queryClient, auth?.user?.uid ?? '')
				invalidateGetApiV1UsersUserIdPlaylistSetsPlaylistSetId(queryClient, auth?.user?.uid ?? '', playlistSet.playlistSetId)
			}
		})
	}, [auth?.user?.uid, mutator, playlistSet.playlistSetId, queryClient])

	return <form onSubmit={form.onSubmit(handler)} onReset={form.onReset}>
		<Stack>
			<Group justify="flex-end">
				<TextInput {...form.getInputProps("name")} style={{ flexGrow: 3 }} />
				<PlaylistSetPlayButton playlistSet={playlistSet} />
				<PlaylistSetDeleteButton playlistSet={playlistSet} callback={async () => await router.navigate({ to: '/playlist-sets' })} />
			</Group>

			<PlaylistSelect enabledPlaylists={form.values.playlists} playlistsSetter={(setter) => form.setFieldValue('playlists', setter)} />
			<Group justify='center'>
				<Button type='submit' loading={mutator.isPending}>Save</Button>
				<Button color='red' type='reset'>Discard changes</Button>
			</Group>
		</Stack>
	</form>
}

function PlaylistSelect({ enabledPlaylists, playlistsSetter }: { enabledPlaylists: string[], playlistsSetter: (setter: SetterLambda) => void }) {
	const auth = useAuth()
	const getter = useGetApiV1UsersUserIdLocalPlaylists(auth?.user?.uid ?? '')

	if (getter.isPending) {
		return <Loader></Loader>
	}

	if (getter.data?.status !== 200) {
		ShowError(getter.data)
		return;
	}

	return <Table>
		<Table.Tbody>
			{
				getter.data?.data.map(x =>
					<Table.Tr
						key={x.playlistId}
						bg={enabledPlaylists.includes(x.playlistId) ? 'var(--mantine-color-blue-light)' : undefined}
					>
						<Table.Td>
							<Checkbox
								aria-label="Select row"
								checked={enabledPlaylists.includes(x.playlistId)}
								onChange={(event) =>
									playlistsSetter(() => {
										return event.currentTarget.checked
											? [...enabledPlaylists, x.playlistId]
											: enabledPlaylists.filter((id) => id !== x.playlistId)
									}
									)
								}
							/>
						</Table.Td>
						<Table.Td><WrappingText>{x.playlistName}</WrappingText></Table.Td>
						<Table.Td>{x.trackCount}</Table.Td>
					</Table.Tr>
				)
			}
		</Table.Tbody>
	</Table>
}