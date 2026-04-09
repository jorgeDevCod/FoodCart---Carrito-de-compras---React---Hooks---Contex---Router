import type { RawProduct, Product } from '../types/index'

export function getSimulatedPrice(code: string): number {
  const num = parseInt(code.slice(-4)) || 1000
  return parseFloat(((num % 800) / 100 + 1.99).toFixed(2))
}

export function normalizeProduct(raw: RawProduct): Product {
  return {
    id: raw.code,
    name: raw.product_name || 'Producto',
    brand: raw.brands?.split(',')[0]?.trim() ?? '',
    price: getSimulatedPrice(raw.code),
    image:
      raw.image_small_url ??
      raw.image_url ??
      raw.image_front_small_url ??
      '',
    category: raw.categories?.split(',')[0]?.trim() ?? 'Alimento',
    nutriscore: raw.nutriscore_grade,
  }
}


export function formatCardNumber(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

export function formatExpiry(value: string): string {
  const clean = value.replace(/\D/g, '').slice(0, 4)
  return clean.length >= 3
    ? `${clean.slice(0, 2)}/${clean.slice(2)}`
    : clean
}

export function buildSearchUrl(query: string): string {
  const fields = [
    'code', 'product_name', 'brands', 'categories',
    'image_small_url', 'image_url', 'nutriscore_grade', 'ingredients_text',
  ].join(',')

  return (
    `/api/cgi/search.pl` +
    `?search_terms=${encodeURIComponent(query)}` +
    `&search_simple=1&action=process&json=1&page_size=40&fields=${fields}`
  )
}

export function buildDetailUrl(code: string): string {
  return `/api/api/v0/product/${code}.json`
}

export function generateOrderId(): string {
  return `FC-${Date.now().toString(36).toUpperCase()}`
}
