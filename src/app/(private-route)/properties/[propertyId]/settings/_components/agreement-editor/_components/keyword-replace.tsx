


export default function KeywordReplacer(html: string, replacements: Record<string, string>): string {
  let result = html

  for (const [key, value] of Object.entries(replacements)) {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') // escape special chars
    const regex = new RegExp(escapedKey, 'g')
    result = result.replace(regex, value)
  }

  return result
}
