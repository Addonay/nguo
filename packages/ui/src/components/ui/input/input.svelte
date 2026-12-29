<script lang="ts" module>
	import { type VariantProps, tv } from "tailwind-variants";

	export const inputVariants = tv({
		base: "border-input bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/40 aria-invalid:ring-destructive/20 aria-invalid:border-destructive disabled:bg-muted/60 rounded-md border transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-2 aria-invalid:ring-2 w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
		variants: {
			size: {
				sm: "h-8 px-2.5 py-1 text-xs",
				default: "h-10 px-3 py-2 text-sm",
				lg: "h-12 px-3.5 py-2.5 text-sm",
			},
			tone: {
				default: "",
				warning: "bg-stage-0-bg border-stage-0-fg/20 text-foreground",
			},
		},
		defaultVariants: {
			size: "default",
			tone: "default",
		},
	});

	export type InputSize = VariantProps<typeof inputVariants>["size"];
	export type InputTone = VariantProps<typeof inputVariants>["tone"];
</script>

<script lang="ts">
	import { cn, type WithElementRef } from "#ui/utils.js";
	import type { HTMLInputAttributes, HTMLInputTypeAttribute } from "svelte/elements";

	type InputType = Exclude<HTMLInputTypeAttribute, "file">;

	type Props = WithElementRef<
		Omit<HTMLInputAttributes, "type" | "size"> &
			({ type: "file"; files?: FileList | null } | { type?: InputType; files?: undefined }) & {
				size?: InputSize;
				tone?: InputTone;
			}
	>;

	let {
		ref = $bindable(null),
		value = $bindable(),
		type,
		files = $bindable(),
		size = "default",
		tone = "default",
		class: className,
		"data-slot": dataSlot = "input",
		...restProps
	}: Props = $props();
</script>

{#if type === "file"}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		class={cn(inputVariants({ size, tone }), className)}
		type="file"
		bind:files
		bind:value
		{...restProps}
	/>
{:else}
	<input
		bind:this={ref}
		data-slot={dataSlot}
		class={cn(inputVariants({ size, tone }), className)}
		{type}
		bind:value
		{...restProps}
	/>
{/if}
