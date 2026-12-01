<script lang="ts">
	import { onMount } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { fade, fly } from 'svelte/transition';
	import CaretLeftIcon from 'phosphor-svelte/lib/CaretLeftIcon';
	import EmailItem from '#lib/components/EmailItem.svelte';
	import { createThreadController } from '#lib/controllers/thread/controller.svelte.ts';

	let { id }: { id: string } = $props();

	// The page is keyed by id in its route, so the id never changes for one instance.
	// svelte-ignore state_referenced_locally
	const thread = createThreadController(id);

	onMount(thread.load);
</script>

<svelte:head>
	<title>{thread.heading?.subject || 'Thread'}</title>
</svelte:head>

<div class="flex h-dvh flex-col bg-stone-950 text-stone-100 antialiased">
	<header class="flex h-14 shrink-0 items-end px-3 pt-[max(env(safe-area-inset-top),1rem)]">
		{#if thread.entered}
			<button
				type="button"
				onclick={thread.back}
				class="flex size-11 items-center justify-center rounded-full text-stone-300"
				aria-label="Back to inbox"
				in:fade|global={{ duration: thread.duration }}
			>
				<CaretLeftIcon size={22} weight="bold" />
			</button>
		{/if}
	</header>

	<!-- The tapped inbox row lands here (see the controller's `hero`). -->
	<div class="min-h-[77px] shrink-0 border-b border-stone-800">
		{#if thread.heading}
			<div {@attach thread.hero} in:fade={{ duration: thread.entered ? thread.duration : 0 }}>
				<EmailItem heading={thread.heading} />
			</div>
		{/if}
	</div>

	<main class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
		{#if thread.entered}
			{#if thread.messages.length > 0}
				<div
					class="pb-[max(env(safe-area-inset-bottom),2rem)]"
					in:fly|global={{ x: 16, y: 24, duration: thread.duration * 1.5, easing: cubicOut }}
				>
					{#each thread.messages as message (message.id)}
						<article class="border-b border-stone-800 px-5 py-5 last:border-b-0">
							{#if thread.messages.length > 1}
								<div class="mb-3 flex items-baseline justify-between gap-3">
									<p class="truncate text-sm font-semibold text-white">{message.name}</p>
									<p class="shrink-0 text-xs text-stone-500">{message.when}</p>
								</div>
							{/if}
							<p
								class="text-[15px] leading-relaxed break-words whitespace-pre-wrap text-stone-200 select-text"
							>
								{message.body || '(no content)'}
							</p>
							{#if message.attachments.length > 0}
								<ul class="mt-4 flex flex-wrap gap-2">
									{#each message.attachments as file (file.id)}
										<li
											class="max-w-full truncate rounded-full border border-stone-800 px-3 py-1.5 text-xs text-stone-400"
										>
											{file.filename ?? 'attachment'}
										</li>
									{/each}
								</ul>
							{/if}
						</article>
					{/each}
				</div>
			{:else if thread.error}
				<div
					class="flex flex-col items-center gap-3 px-5 py-10 text-center"
					in:fade|global={{ duration: thread.duration }}
				>
					<p class="text-sm text-stone-400">{thread.error}</p>
					<button
						type="button"
						onclick={thread.load}
						class="rounded-full border border-stone-700 bg-stone-900 px-5 py-2.5 text-sm font-semibold text-stone-200"
					>
						Retry
					</button>
				</div>
			{:else if thread.loading}
				<p
					class="px-5 py-10 text-center text-sm text-stone-500"
					in:fade|global={{ duration: thread.duration }}
				>
					Loading…
				</p>
			{/if}
		{/if}
	</main>
</div>
