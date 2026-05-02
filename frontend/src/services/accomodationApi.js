export async function createStayBooking(payload) {
  const r = await fetch('/api/stays/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await r.json()
  if (!r.ok || data.error) throw new Error(data.error || '숙소 예약 처리 중 오류가 발생했습니다')
  return data
}
