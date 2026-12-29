export function toMs(text: string): number;
export function settled(el: Element): Promise<unknown>;
export function flip(list: Element, change: () => void): void;
export function leave(row: Element): Promise<void>;
export function expandDetails(root?: Document | HTMLElement): () => void;
export function leaveRemoved(selector: string, root?: HTMLElement): () => void;
export function revealLoaded(skeleton: string, root?: HTMLElement): () => void;
