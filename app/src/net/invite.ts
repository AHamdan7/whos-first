export type Invite = { code: string; key: string };

/** Finds an invite in an address, or in anything pasted or scanned: `…/play/#123456.<43 letters>`. */
export function readInvite(text: string): Invite | null {
  const m = /#(\d{6})\.([\w-]{43})(?![\w-])/.exec(text);
  return m ? { code: m[1], key: m[2] } : null;
}
