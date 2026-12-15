import { Text, type ElementProps, type TextProps } from "@mantine/core";

export interface WrappingTextProps
  extends TextProps,
    ElementProps<'p', keyof TextProps> {}

export function WrappingText(props: WrappingTextProps){
	return <Text title={props.children?.toString()} aria-label={props.children?.toString()} miw={100} truncate='end' lineClamp={2} style={{ textWrap: 'wrap', overflowWrap: 'anywhere' }} {...props} />
}