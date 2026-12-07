import { AppShell, Flex, Burger, Space, Divider, Stack, Anchor, Group, Image } from '@mantine/core'
import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router'
import { AuthButton } from '../features/auth/auth-button'
import { useDisclosure } from '@mantine/hooks';
import { ThemeSelector } from '../features/theming/theme-selector';

function RootLayout() {
	const [opened, { toggle }] = useDisclosure();

	return (
		<>
			<AppShell style={{ minHeight: 'calc(100dvh - 30px)' }} padding="xl" header={{ height: 40 }} navbar={{
				width: 300,
				breakpoint: 'sm',
				collapsed: { mobile: !opened, desktop: !opened },
			}} footer={{ offset: true, height: 25 }}>
				<AppShell.Header>
					<Flex justify={'end'} align={'center'} gap={'lg'} style={{ height: '100%' }}>
						<Burger
							style={{ marginRight: 'auto' }}
							opened={opened}
							onClick={toggle} />
						<AuthButton />
						<ThemeSelector />
					</Flex>
				</AppShell.Header>
				<AppShell.Navbar p='md'>
					<Space h={'lg'} />
					<Divider my={'lg'} />

					<AppShell.Section grow>
						<Stack align='center'>
							<Anchor mx='sm' underline='never' renderRoot={(props) => <Link to="/" {...props} />}>Home</Anchor>
							<Anchor mx='sm' underline='never' renderRoot={(props) => <Link to="/playlist-sets" {...props} />}>Playlist sets</Anchor>
							<Anchor mx='sm' underline='never' renderRoot={(props) => <Link to="/playlists" {...props} />}>Playlists</Anchor>
						</Stack>
					</AppShell.Section>

					<AppShell.Section>
						<Group justify='center'>
							<Anchor renderRoot={(props) => <Link to="/" {...props} />}>
								<Image width={45} height={45} src={"/favicon.svg"} alt='site-icon' />
							</Anchor>
						</Group>
					</AppShell.Section>
				</AppShell.Navbar>

				<AppShell.Main>
					<Outlet />
				</AppShell.Main>
			</AppShell>
			<Group h={'30px'} justify='center' gap={30}>
				<Anchor mx='sm' underline='never' href="https://github.com/desmaraisp/YoutubeMixer">Source code</Anchor>
				<Anchor mx='sm' underline='never' href="https://desmaraisp.com/">About me</Anchor>
			</Group>
		</>
	)
}

interface RootRouteContext {
	isAuthenticated: boolean;
	isVerified: boolean;
	isInitialLoading: boolean;
}


export const Route = createRootRouteWithContext<RootRouteContext>()({ component: RootLayout })