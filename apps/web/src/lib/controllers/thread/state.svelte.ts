import type { Thread } from '#lib/api/emails.ts';

/** All mutable state of the thread page. Actions receive this object and mutate it. */
export type ThreadState = {
	thread: Thread | null;
	loading: boolean;
	error: string;
	/** False while the tapped inbox row is still flying in; the body waits for it. */
	entered: boolean;
};

export function createThreadState(initial: Partial<ThreadState> = {}): ThreadState {
	const state = $state<ThreadState>({
		thread: null,
		loading: false,
		error: '',
		entered: true,
		...initial
	});
	return state;
}
