/** What an email row shows; the thread page renders the same row as its header. */
export type EmailHeading = {
	name: string;
	initials: string;
	date: Date;
	time: string;
	subject: string;
};

/** DOM copies of the inbox, laid over the page while the thread opens. */
export type HandoffClones = {
	/** Copy of the whole inbox screen (minus the tapped row); fades out. */
	backdrop: HTMLElement;
	/** Copy of the tapped row at its old place; flies to the thread header. */
	row: HTMLElement;
	remove(): void;
};

/** Passed from the inbox to the thread page it opens. */
export type ThreadHandoff = {
	threadId: string;
	heading: EmailHeading;
	/** Absent when motion is reduced: the thread then opens without the flight. */
	clones?: HandoffClones;
};

let pending: ThreadHandoff | null = null;

export function setHandoff(handoff: ThreadHandoff): void {
	pending?.clones?.remove();
	pending = handoff;
}

/** Hands over the pending hand-off if it is for this thread. Each hand-off is taken once. */
export function takeHandoff(threadId: string): ThreadHandoff | null {
	const handoff = pending?.threadId === threadId ? pending : null;
	pending = null;
	return handoff;
}

/** Drops a hand-off nobody took (navigation failed or went elsewhere) and its overlay. */
export function dropHandoff(threadId: string): void {
	if (pending?.threadId !== threadId) return;
	pending.clones?.remove();
	pending = null;
}

/**
 * Copies `row` and its `screen` into fixed overlays on top of everything and hides the original
 * row, so the real page can be swapped underneath while the copies animate.
 */
export function cloneForHandoff(screen: HTMLElement, row: HTMLElement): HandoffClones {
	const rect = row.getBoundingClientRect();
	const rowCopy = row.cloneNode(true) as HTMLElement;
	Object.assign(rowCopy.style, {
		position: 'fixed',
		top: `${rect.top}px`,
		left: `${rect.left}px`,
		width: `${rect.width}px`,
		height: `${rect.height}px`,
		margin: '0',
		zIndex: '51',
		pointerEvents: 'none'
	});
	row.style.visibility = 'hidden';

	const backdrop = screen.cloneNode(true) as HTMLElement;
	Object.assign(backdrop.style, {
		position: 'fixed',
		inset: '0',
		zIndex: '50',
		pointerEvents: 'none'
	});
	backdrop.inert = true;
	rowCopy.inert = true;
	document.body.append(backdrop, rowCopy);

	// Clones start scrolled to the top; restore the scroll positions of the copy.
	const scrollers = screen.querySelectorAll<HTMLElement>('[data-scroll]');
	backdrop.querySelectorAll<HTMLElement>('[data-scroll]').forEach((copy, i) => {
		copy.scrollTop = scrollers[i]?.scrollTop ?? 0;
	});

	return {
		backdrop,
		row: rowCopy,
		remove() {
			backdrop.remove();
			rowCopy.remove();
		}
	};
}
