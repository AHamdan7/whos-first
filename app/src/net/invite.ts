export type Invite = { code: string; key: string };

/** The family key in a family link, `…#family-<32 letters>`, the same as version 1's. */
export const readFamily = (text: string) => /#family-([0-9a-f]{32})(?![0-9a-z])/i.exec(text)?.[1].toLowerCase() ?? null;
/** A link to write a quiz (`#write`) or votes (`#votes`). */
export const readWrite = (text: string) => { const m = /#(write|votes)$/i.exec(text); return m ? { fun: m[1].toLowerCase() === 'votes' } : null; };
/** A whole quiz inside a link, `#quiz-…` or `#votes-…`, in an address or in anything pasted. Both the same as version 1's. */
export const readQuiz = (text: string) => { const m = /#(quiz|votes)-([zj][\w-]{20,})/.exec(text); return m ? { fun: m[1] === 'votes', data: m[2] } : null; };
/** Finds an invite in an address, or in anything pasted or scanned: `…/play/#123456.<43 letters>`. */
export function readInvite(text: string): Invite | null {
  const m = /#(\d{6})\.([\w-]{43})(?![\w-])/.exec(text);
  return m ? { code: m[1], key: m[2] } : null;
}
