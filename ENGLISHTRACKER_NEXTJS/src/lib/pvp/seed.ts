/** A stable number for a room code: every player of the room derives the same map and choreography from it. */
export function seedFor(code: string): number {
  let h = 7;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) | 0;
  return h;
}
