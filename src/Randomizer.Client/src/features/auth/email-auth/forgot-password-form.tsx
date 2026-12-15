import { sendPasswordResetEmail } from "@firebase/auth"
import { Stack, TextInput, Button } from "@mantine/core"
import { isNotEmpty, useForm } from "@mantine/form"
import { auth } from "../firebase-auth"
import { notifications } from "@mantine/notifications"
import { useDisclosure } from "@mantine/hooks"
import { ShowError } from "../../error-handler/error-handler"
import { GlowCard } from "../../glow-card/glow-card"


type FormType = {
	email: string
}

export function ForgotPasswordForm() {
	const form = useForm<FormType>({
		validate: {email: isNotEmpty("Email is required")}
	})
	const [loading, { set }] = useDisclosure(false);

	const handler = async (data: FormType) => {
		set(true);
		try {
			await sendPasswordResetEmail(
				auth,
				data.email
			)
			
			set(false);
			notifications.show({
				title: 'Password reset email sent',
				message: 'Please check your email for instructions on how to reset your password.',
				color: 'green',
			})
		}
		catch (e) {
			ShowError(e)
		}

	}

	return (
		<GlowCard>
			<form onSubmit={form.onSubmit(handler)}>
				<Stack>
					<TextInput autoComplete="email" type="email" label="Email" {...form.getInputProps("email")} />
					<Button type='submit' loading={loading}>Reset Password</Button>
				</Stack>
			</form>
		</GlowCard>
	)
}
