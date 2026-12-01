<script lang="ts">
	import type { EmailHeading } from '#lib/transitions/threadHandoff.ts';

	let { heading }: { heading: EmailHeading } = $props();
</script>

<!-- One email row: avatar, sender, time, subject. Shared by the inbox list and the thread header
so a tapped row can fly into the thread page and land pixel-for-pixel. -->
<div class="flex w-full gap-3 px-5 py-4 text-left">
	<div
		class="flex size-11 shrink-0 items-center justify-center rounded-full border border-stone-700 bg-stone-800 text-sm font-semibold text-stone-300"
	>
		{heading.initials}
	</div>
	<div class="min-w-0 flex-1">
		<div class="flex items-baseline justify-between gap-3">
			<p class="truncate text-[15px] font-semibold text-white">{heading.name}</p>
			<time datetime={heading.date.toISOString()} class="shrink-0 text-xs text-stone-500">
				{heading.time}
			</time>
		</div>
		<p class="truncate text-sm text-stone-300">{heading.subject || '(no subject)'}</p>
	</div>
</div>
