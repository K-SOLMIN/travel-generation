export async function searchTours(query) {
  const r = await fetch(`/api/tours/search?query=${encodeURIComponent(query || 'Tokyo tourist attractions')}`)
  const data = await r.json()
  if (!r.ok || data.error) throw new Error(data.error || '투어 정보를 불러오지 못했습니다')
  return data
}
