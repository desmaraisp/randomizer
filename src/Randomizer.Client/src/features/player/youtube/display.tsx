import { Loader } from '@mantine/core'
import { useEffect, useRef, useState } from 'react'
import type { GetPlayerTrackApiModel } from '../../../gen/model';

interface YoutubePlayerProps {
	track: GetPlayerTrackApiModel,
	onEnded?: () => Promise<void>
}
type YoutubePlayerProps2 = Required<YoutubePlayerProps>;


let youtubeApiPromise: Promise<void> | undefined
function loadYoutubeApi(): Promise<void> {
	if (window.YT?.Player) return Promise.resolve()
	if (youtubeApiPromise) return youtubeApiPromise

	youtubeApiPromise = new Promise((resolve) => {
		window.onYouTubeIframeAPIReady = () => resolve()

		if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
			const script = document.createElement('script')
			script.src = 'https://www.youtube.com/iframe_api'
			script.async = true
			document.head.appendChild(script)
		}
	})

	return youtubeApiPromise
}

export function YoutubePlayer({ track, onEnded = async () => { } }: YoutubePlayerProps) {
	const [isReady, setIsReady] = useState(false)

	useEffect(() => {
		loadYoutubeApi().then(() => {
			setIsReady(true)
		})
	}, [])

	if (!isReady || !window?.YT?.Player) {
		return <Loader />
	}


	return <Inner track={track} onEnded={onEnded} />
}

function Inner({ track, onEnded }: YoutubePlayerProps2) {
	const containerRef = useRef<HTMLDivElement>(null)
	const playerRef = useRef<YT.Player | null>(null)
	const [isPlayerReady, setIsPlayerReady] = useState(false)

	useEffect(() => {
		if (!containerRef.current)
			return

		playerRef.current = new window.YT.Player(containerRef.current, {
			width: '100%',
			height: '100%',
			host: 'https://www.youtube-nocookie.com',
			events: {
				onReady: (ev) => {
					playerRef.current = ev.target
					setIsPlayerReady(true)
				}
			}
		})

		return () => {
			playerRef.current?.destroy()
			playerRef.current = null
		}
	}, [])

	useEffect(() => {
		const player = playerRef.current
		if (!player || !isPlayerReady)
			return

		if (track.trackType !== 'Youtube') {
			player.pauseVideo()
			return
		}

		const onStateChange = (ev: YT.OnStateChangeEvent) => {
			if (ev.data === YT.PlayerState.ENDED) {
				void onEnded()
			}
		}

		const onError = () => {
			void onEnded()
		}

		player.loadVideoById(track.remoteTrackId)
		if (player.getDuration() === 0) {
			onEnded();
			return
		}

		player.addEventListener('onStateChange', onStateChange)
		player.addEventListener('onError', onError)
		player.seekTo(0, true)
		player.playVideo()
		return () => {
			player.removeEventListener('onStateChange', onStateChange)
			player.removeEventListener('onError', onError)
		}
	}, [isPlayerReady, track, onEnded])

	return (
		<div style={{ width: '100%', height: '100%', display: track.trackType === 'Youtube' ? 'block' : 'none' }}>
			<div ref={containerRef} />
		</div>
	)
}
