/** Lets a name such as Broberg/Söderhamn break there, and not in the middle of a word. */
export const breakAfterSlash = (name: string) => name.replace('/', '/\u200b')
