import type { Attachment } from 'svelte/attachments';
import type { HandoffClones } from '#lib/transitions/threadHandoff.ts';
import type { ThreadState } from '../state.svelte.ts';

const EASE_OUT = 'cubic-bezier(0.2, 0, 0, 1)';

/**
 * Attachment for the thread header. When the page was opened from an inbox row, it flies the
 * row's copy from its old place onto this header while the inbox copy fades out, then swaps in
 * the real header and lets the body enter.
 */
export function createHero(
	state: ThreadState,
	clones: HandoffClones | undefined,
	duration: () => number
): Attachment<HTMLElement> {
	return (node) => {
		if (!clones) return;
		const from = clones.row.getBoundingClientRect();
		const to = node.getBoundingClientRect();
		node.style.visibility = 'hidden';

		const fly = clones.row.animate(
			[
				{ top: `${from.top}px`, left: `${from.left}px`, width: `${from.width}px` },
				{ top: `${to.top}px`, left: `${to.left}px`, width: `${to.width}px` }
			],
			{ duration: duration() * 2, easing: EASE_OUT, fill: 'forwards' }
		);
		const fade = clones.backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
			duration: duration() * 1.25,
			easing: 'ease-out',
			fill: 'forwards'
		});

		let done = false;
		const finish = () => {
			if (done) return;
			done = true;
			clones.remove();
			node.style.visibility = '';
			state.entered = true;
		};
		Promise.all([fly.finished, fade.finished]).then(finish, finish);

		return () => {
			fly.cancel();
			fade.cancel();
			finish();
		};
	};
}
