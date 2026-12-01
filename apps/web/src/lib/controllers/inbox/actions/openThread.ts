import { tick } from 'svelte';
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import {
	cloneForHandoff,
	dropHandoff,
	setHandoff,
	type EmailHeading
} from '#lib/transitions/threadHandoff.ts';

/**
 * Opens a thread from a tapped row. With motion on, the row and the inbox screen are copied into
 * overlays first; the thread page animates them away (see the thread controller's `hero`).
 */
export function createOpenThread(duration: () => number) {
	return async function openThread(threadId: string, heading: EmailHeading, event: Event) {
		const row = event.currentTarget as HTMLElement;
		const screen = row.closest<HTMLElement>('[data-inbox-screen]');
		const clones = duration() && screen ? cloneForHandoff(screen, row) : undefined;
		setHandoff({ threadId, heading, clones });
		try {
			await goto(resolve('/inbox/[id]', { id: threadId }));
			await tick();
		} finally {
			// Still pending means the thread page never mounted: don't leave the overlay behind.
			dropHandoff(threadId);
		}
	};
}
