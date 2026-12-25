import { api } from './client'

/** Recorre todas las páginas de una lista paginada del contrato. */
export async function everyPage<T>(path: string): Promise<T[]> {
  const items: T[] = []
  for (let page = 0; page < 20; page++) {
    const data = await api<{ items: T[]; totalPages: number }>(`${path}${path.includes('?') ? '&' : '?'}size=100&page=${page}`)
    items.push(...data.items); if (page + 1 >= data.totalPages) break
  }
  return items
}
