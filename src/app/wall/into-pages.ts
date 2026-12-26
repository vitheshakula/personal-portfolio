/**
 * Fills one page after another. `fresh` items start a page of their own; `leads` are headings,
 * which go over to the next page rather than stay behind without what they introduce.
 */
export function intoPages<T>(
  items: T[],
  fits: (page: T[]) => boolean,
  fresh: (item: T) => boolean,
  leads: (item: T) => boolean,
): T[][] {
  const pages: T[][] = [[]];
  for (const item of items) {
    const page = pages[pages.length - 1];
    if (page.length && (fresh(item) || !fits([...page, item]))) {
      const next = [item];
      while (page.length > 1 && leads(page[page.length - 1])) next.unshift(page.pop()!);
      pages.push(next);
    } else page.push(item);
  }
  return pages;
}
