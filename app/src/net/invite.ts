export type Invite = { code: string; key: string };

/** The family key in a family link, `…#family-<32 letters>`, the same as version 1's. */
export const readFamily = (text: string) => /#family-([0-9a-f]{32})(?![0-9a-z])/i.exec(text)?.[1].toLowerCase() ?? null;
/** A link to write a quiz (`#write`) or votes (`#votes`). */
export const readWrite = (text: string) => { const m = /#(write|votes)$/i.exec(text); return m ? { fun: m[1].toLowerCase() === 'votes' } : null; };
/** A whole quiz inside a link, `#quiz-…` or `#votes-…`, in an address or in anything pasted. Both the same as version 1's. */
export const readQuiz = (text: string) => { const m = /#(quiz|votes)-([zj][\w-]{20,})/.exec(text); return m ? { fun: m[1] === 'votes', data: m[2] } : null; };
/** Digits from any keyboard, Arabic ones too. */
export const digits = (s: string) => s.replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 1776)).replace(/\D/g, '').slice(0, 6);
/** Only the six digits, as in version 1's links: `#123456`. The way in is then the same as typing them. */
export const readCode = (text: string) => { let s = text.split('#')[1] ?? ''; try { s = decodeURIComponent(s); } catch { /* a damaged link */ } return /^[\d٠-٩۰-۹]{3}[ -]?[\d٠-٩۰-۹]{3}$/.test(s) ? digits(s) : null; };
/** Finds an invite in an address, or in anything pasted or scanned: `…/play/#123456.<43 letters>`. */
export function readInvite(text: string): Invite | null {
  const m = /#(\d{6})\.([\w-]{43})(?![\w-])/.exec(text);
  return m ? { code: m[1], key: m[2] } : null;
}
