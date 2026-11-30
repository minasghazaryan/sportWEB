/**
 * Video for a match. Add ONLY content you have the rights to show:
 * your own channel's stream, an official embed from a rights holder,
 * or official highlights (e.g. a league's or club's YouTube video).
 *
 * Key: match id (as in the URL /match/<id>).
 */
export interface Broadcast {
  kind: "youtube" | "iframe";
  /** YouTube video id, or the full embed URL for "iframe" */
  src: string;
  title: string;
}

export const BROADCASTS: Record<string, Broadcast> = {
  // "1234567": { kind: "youtube", src: "VIDEO_ID", title: "Обзор матча" },
};

export function broadcastFor(matchId: string): Broadcast | undefined {
  return BROADCASTS[matchId];
}
