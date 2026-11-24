import type { EmailSummary } from '#lib/api/emails.ts';

/** All mutable state of the inbox page. Actions receive this object and mutate it. */
export type InboxState = {
	emails: EmailSummary[];
	hasMore: boolean;
	loading: boolean;
	error: string;
	/** Index of the first email of the latest loaded page; rows stagger in from here. */
	batchStart: number;
};

export function createInboxState(initial: Partial<InboxState> = {}): InboxState {
	const state = $state<InboxState>({
		emails: [],
		hasMore: true,
		loading: false,
		error: '',
		batchStart: 0,
		...initial
	});
	return state;
}
