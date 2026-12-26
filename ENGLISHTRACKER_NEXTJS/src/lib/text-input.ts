/**
 * The Enter that only confirms a Chinese or Japanese IME choice must not submit. Safari sends it after the
 * composition has ended, recognisable by key code 229 alone.
 */
export const isComposing = (e: { nativeEvent: { isComposing?: boolean }; keyCode?: number }) =>
  Boolean(e.nativeEvent.isComposing) || e.keyCode === 229;

/** A teacher's comma list, also typed with the Chinese and Japanese marks ，、； */
export const splitList = (text: string) => text.split(/[,，、；]/).map((s) => s.trim()).filter(Boolean);
