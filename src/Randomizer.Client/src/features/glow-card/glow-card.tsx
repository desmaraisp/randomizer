import { Card, type CardProps } from "@mantine/core";
import classes from './glow-card.module.css'

export function GlowCard(props: CardProps) {
	return (
		<Card
			withBorder
			shadow="md"
			className={classes.fancyCard}
			{...props}
		/>
	);
}