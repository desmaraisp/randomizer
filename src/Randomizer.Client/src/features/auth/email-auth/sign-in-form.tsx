import { signInWithEmailAndPassword } from "@firebase/auth"
import { Stack, TextInput, Button, PasswordInput } from "@mantine/core"
import { isNotEmpty, useForm } from "@mantine/form"
import { auth } from "../firebase-auth"
import { useRouter } from "@tanstack/react-router"
import { FirebaseError } from "@firebase/app"
import { ShowError } from "../../error-handler/error-handler"
import { GlowCard } from "../../glow-card/glow-card"


type FormType = {
	email: string
	password: string
}

export function EmailSignIn() {
	const form = useForm<FormType>({
		validate: {
			email: isNotEmpty('Email missing'),
			password: isNotEmpty('Password missing'),
		}
	})
	const router = useRouter()

	const handler = async (data: FormType) => {
		try {
			const res = await signInWithEmailAndPassword(
				auth,
				data.email,
				data.password
			)

			if(res.user.emailVerified === false) {
				router.navigate({ to: "/signup-verify" });
				return
			}

			router.navigate({ to: "/" });
		}
		catch (e) {
			if (e instanceof FirebaseError && e.code === "auth/user-not-found") {
				form.setFieldError('email', 'Invalid email')
				return
			}

			if (e instanceof FirebaseError && e.code === "auth/wrong-password") {
				form.setFieldError('password', 'Invalid password')
				return
			}

			ShowError(e)
		}

	}

	return (
		<GlowCard>
			<form onSubmit={form.onSubmit(handler)}>
				<Stack>
					<TextInput autoComplete="email" type="email" label="Email" {...form.getInputProps("email")} />
					<PasswordInput autoComplete="current-password" label="Password" {...form.getInputProps("password")} />
					<Button type='submit'>Sign in</Button>
				</Stack>
			</form>
		</GlowCard>
	)
}
