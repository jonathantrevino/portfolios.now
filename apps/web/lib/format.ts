/**
 * Capitalizes each word: "maya okafor" → "Maya Okafor".
 * Words someone already capitalized on purpose ("McDonald", "IBM", "iOS")
 * are left as they are.
 */
export function capitalizeWords(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) =>
      word === word.toLowerCase()
        ? word.replace(
            /(^|[-'’])(\p{L})/gu,
            (_, sep, letter) => sep + letter.toUpperCase(),
          )
        : word,
    )
    .join(" ");
}
