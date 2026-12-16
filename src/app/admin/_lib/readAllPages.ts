/**
 * Reads a whole list that a service hands out in pages: asks for the items after the last one seen
 * until a page comes back short. All or nothing: a failed page fails the whole read.
 */
export async function readAllPages<Item extends { id: string }>(
  readPage: (startingAfter?: string) => Promise<Item[]>,
  pageSize: number,
): Promise<Item[]> {
  const items: Item[] = [];
  let lastId: string | undefined;
  while (true) {
    const page = await readPage(lastId);
    items.push(...page);
    if (page.length < pageSize) return items;
    const nextId = page[page.length - 1].id;
    if (nextId === lastId) throw new Error('The service returned the same page twice');
    lastId = nextId;
  }
}
