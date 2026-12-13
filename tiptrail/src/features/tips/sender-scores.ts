export const minimumTips = 5

export function groupSenders<T extends { nickname: string }>(tips: readonly T[]) {
  const groups = new Map<string, T[]>()
  for (const tip of tips) {
    if (!tip.nickname) continue
    const group = groups.get(tip.nickname)
    if (group) group.push(tip)
    else groups.set(tip.nickname, [tip])
  }
  return groups
}

export function median(values: readonly (number | undefined)[]) {
  const sorted = values
    .filter((value): value is number => value !== undefined && Number.isFinite(value))
    .sort((a, b) => a - b)
  if (!sorted.length) return undefined
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export function summarizeQuotes(quotes: readonly ('sellable' | 'no_route' | 'unknown')[]) {
  return {
    sellable: quotes.filter((quote) => quote === 'sellable').length,
    checked: quotes.filter((quote) => quote !== 'unknown').length,
    unknown: quotes.filter((quote) => quote === 'unknown').length,
  }
}
