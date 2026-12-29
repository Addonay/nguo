<script lang="ts" module>
	import { type VariantProps, tv } from "tailwind-variants";

	export const nativeSelectVariants = tv({
		base: "w-full min-w-0 appearance-none bg-none border bg-background text-sm transition-colors outline-none select-none cursor-pointer focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 disabled:pointer-events-none disabled:cursor-not-allowed",
		variants: {
			variant: {
				default: "border-input rounded-md pr-9 pl-3 text-foreground hover:bg-muted/40",
				pill: "border-border rounded-full pr-9 pl-4 text-foreground hover:bg-muted/40",
				stage0: "border-transparent rounded-full pr-8 pl-3.5 text-xs font-[560] bg-stage-0-bg text-stage-0-fg",
				stage1: "border-transparent rounded-full pr-8 pl-3.5 text-xs font-[560] bg-stage-1-bg text-stage-1-fg",
				stage2: "border-transparent rounded-full pr-8 pl-3.5 text-xs font-[560] bg-stage-2-bg text-stage-2-fg",
				stage3: "border-transparent rounded-full pr-8 pl-3.5 text-xs font-[560] bg-stage-3-bg text-stage-3-fg",
			},
			size: {
				sm: "h-8 py-1 text-xs",
				default: "h-10 py-1.5 text-sm",
				lg: "h-12 py-2 text-sm",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	});

	export type NativeSelectVariant = VariantProps<typeof nativeSelectVariants>["variant"];
	export type NativeSelectSize = VariantProps<typeof nativeSelectVariants>["size"];
</script>

<script lang="ts">
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import { cn, type WithElementRef } from "#ui/utils.js";
	import type { HTMLSelectAttributes } from "svelte/elements";

	type NativeSelectProps = Omit<WithElementRef<HTMLSelectAttributes, HTMLSelectElement>, "size"> & {
		size?: NativeSelectSize;
		variant?: NativeSelectVariant;
	};

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		size = "default",
		variant = "default",
		children,
		...restProps
	}: NativeSelectProps = $props();
</script>

<div
	class={cn(
		"group/native-select relative w-fit has-[select:disabled]:opacity-50",
		className
	)}
	data-slot="native-select-wrapper"
	data-size={size}
>
	<select
		bind:value
		bind:this={ref}
		data-slot="native-select"
		data-size={size}
		class={cn(nativeSelectVariants({ variant, size }))}
		{...restProps}
	>
		{@render children?.()}
	</select>
	<ChevronDownIcon
		class="text-current opacity-65 top-1/2 right-2.5 size-4 -translate-y-1/2 pointer-events-none absolute select-none"
		aria-hidden="true"
		data-slot="native-select-icon"
	/>
</div>

<style>
	select[data-slot="native-select"] {
		-webkit-appearance: none;
		-moz-appearance: none;
		appearance: none;
		background-image: none;
	}
	select[data-slot="native-select"]::picker-icon {
		display: none;
		content: "";
	}
</style>
