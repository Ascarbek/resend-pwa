import { prefersReducedMotion } from 'svelte/motion';
import type { ThreadMessage } from '#lib/api/emails.ts';
import { takeHandoff } from '#lib/transitions/threadHandoff.ts';
import { dayLabel } from '#lib/utils/dayLabel.ts';
import { htmlToText } from '#lib/utils/htmlToText.ts';
import { parseDate } from '#lib/utils/parseDate.ts';
import { senderName } from '#lib/utils/senderName.ts';
import { threadHeading } from '#lib/utils/threadHeading.ts';
import { time } from '#lib/utils/time.ts';
import { createBack } from './actions/back.ts';
import { createHero } from './actions/hero.ts';
import { createLoadThread } from './actions/loadThread.ts';
import { createThreadState } from './state.svelte.ts';

export type MessageView = ThreadMessage & { name: string; when: string; body: string };

/**
 * Thread page controller. Picks up the hand-off from the inbox (if the thread was opened from a
 * row) to animate the transition. Read members through the returned object, never destructure it.
 */
export function createThreadController(threadId: string) {
	const handoff = takeHandoff(threadId);
	const state = createThreadState({ entered: !handoff?.clones });

	const duration = $derived(prefersReducedMotion.current ? 0 : 200);

	// The tapped row's content while the thread loads (or for good, so the header doesn't jump).
	const heading = $derived(handoff?.heading ?? (state.thread ? threadHeading(state.thread) : null));

	const messages = $derived(
		(state.thread?.messages ?? []).map<MessageView>((message) => {
			const date = parseDate(message.received_at);
			return {
				...message,
				name: senderName(message.from),
				when: `${dayLabel(date)}, ${time(date)}`,
				body: message.text?.trim() || htmlToText(message.html ?? '')
			};
		})
	);

	return {
		get heading() {
			return heading;
		},
		get messages() {
			return messages;
		},
		get loading() {
			return state.loading;
		},
		get error() {
			return state.error;
		},
		get entered() {
			return state.entered;
		},
		get duration() {
			return duration;
		},
		load: createLoadThread(state, threadId),
		hero: createHero(state, handoff?.clones, () => duration),
		back: createBack(handoff !== null)
	};
}
