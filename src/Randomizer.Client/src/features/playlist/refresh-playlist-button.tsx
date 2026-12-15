import { faRefresh } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ActionIcon, Loader, Popover } from "@mantine/core";
import { RefreshPlaylistForm } from "./refresh-playlist-form";
import { useEffect, useState } from "react";
import type { GetLocalPlaylistMetadataApiModel, GetRemotePlaylistApiModel } from "../../gen/model";
import { getApiV1RemotePlaylists } from "../../gen";
import { useDisclosure } from "@mantine/hooks";
import { ShowError } from "../error-handler/error-handler";

export function RefreshPlaylistButton({ playlistData }: { playlistData: GetLocalPlaylistMetadataApiModel }) {
	const [opened, {set, toggle}] = useDisclosure(false);
	const title = `Refresh playlist '${playlistData.playlistName}'`

	return (<Popover opened={opened} onChange={set}>
		<Popover.Target>
			<ActionIcon onClick={() => toggle()} variant="subtle" title={title} aria-label={title}>
				<FontAwesomeIcon icon={faRefresh} />
			</ActionIcon>
		</Popover.Target>
		<Popover.Dropdown maw={'100vw'}>
			<RefreshButtonDropdownInner playlistData={playlistData} cancelCallback={() => { set(false) }} />
		</Popover.Dropdown>
	</Popover>)
}

function RefreshButtonDropdownInner({ playlistData, cancelCallback }: { playlistData: GetLocalPlaylistMetadataApiModel, cancelCallback: () => void }) {
	const [newPlaylistData, setNewPlaylistData] = useState<GetRemotePlaylistApiModel>()

	useEffect(() => {
		const callback = async () => {
			const result = await getApiV1RemotePlaylists({
				musicProvider: playlistData.musicProvider,
				playlistId: playlistData.remotePlaylistId
			})

			if(result.status === 200) {
				setNewPlaylistData(result.data)
				return
			}

			ShowError(result)
		}
		callback()
	}, [playlistData])

	if (!newPlaylistData) return <Loader />

	return <RefreshPlaylistForm
		currentPlaylistData={playlistData}
		newPlaylistData={newPlaylistData}
		cancelCallback={cancelCallback} />
}