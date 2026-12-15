import { createUserWithEmailAndPassword } from "@firebase/auth"
import { Stack, TextInput, Button, PasswordInput } from "@mantine/core"
import { isNotEmpty, useForm } from "@mantine/form"
import { useRouter } from "@tanstack/react-router"
import { useCallback } from "react"
import { auth } from "../firebase-auth"
import { FirebaseError } from "@firebase/app"
import { ShowError } from "../../error-handler/error-handler"
import { GlowCard } from "../../glow-card/glow-card"


type FormType = {
	email: string
	password: string
	passwordConfirmation: string
}

export function EmailSignUp() {
	const form = useForm<FormType>({
		validate: {
			email: isNotEmpty('Email missing'),
			password: isNotEmpty('Password missing'),
			passwordConfirmation: (value, values) => value !== values.password ? 'Passwords did not match' : null
		}
	})
	const router = useRouter()

	const handler = useCallback(async (data: FormType) => {
		try {
			await createUserWithEmailAndPassword(
				auth,
				data.email,
				data.password
			)
			router.navigate({
				to: "/signup-verify",
				reloadDocument: true,
			})
		}

		catch (e) {
			if (e instanceof FirebaseError && (e.code === "auth/user-not-found" || e.code === "auth/email-already-in-use")) {
				form.setFieldError('email', 'Invalid email')
				return
			}

			if (e instanceof FirebaseError && e.code === "auth/wrong-password") {
				form.setFieldError('password', 'Invalid password')
				return
			}

			ShowError(e)
		}

	}, [form, router])

	return (
		<GlowCard>
			<form onSubmit={form.onSubmit(handler)}>
				<Stack>
					<TextInput autoComplete="email" type="email" label="Email" {...form.getInputProps("email")} />
					<PasswordInput autoComplete="new-password" label="Password" {...form.getInputProps("password")} />
					<PasswordInput autoComplete="new-password" label="Confirm password" {...form.getInputProps("passwordConfirmation")} />
					<Button type='submit'>Sign up</Button>
				</Stack>
			</form>
		</GlowCard>
	)
}
