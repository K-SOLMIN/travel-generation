import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import { getTourDetail } from '../services/tourApi'

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1000&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000&q=80',
  'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1000&q=80',
]

function typeLabel(type) {
  return String(type || '')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
}

export default function TourTicketDetail() {
  const navigate = useNavigate()
  const location = useLocation()
  const { placeId } = useParams()
  const stateTour = location.state?.tour || null
  const [detail, setDetail] = useState(stateTour)
  const [loading, setLoading] = useState(!stateTour)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!placeId) return
    setLoading(!stateTour)
    getTourDetail(placeId)
      .then(data => {
        setDetail(prev => ({ ...(prev || {}), ...data }))
        setLoading(false)
      })
      .catch(err => {
        setError(err.message || '상세 정보를 불러오지 못했습니다')
        setLoading(false)
      })
  }, [placeId, stateTour])

  const tour = useMemo(() => detail || stateTour || {}, [detail, stateTour])
  const photos = (tour.photos?.length ? tour.photos : [tour.photoUrl, ...FALLBACK_IMAGES]).filter(Boolean).slice(0, 4)
  const openLabel = tour.openNow === true ? '현재 운영 중' : tour.openNow === false ? '현재 운영 종료' : '운영시간 확인 필요'
  const types = (tour.types || []).filter(type => !['point_of_interest', 'establishment'].includes(type)).slice(0, 5)

  if (loading) {
    return (
      <div className="tour-detail-page">
        <div className="tour-detail-loading">투어 상세 정보를 불러오는 중...</div>
      </div>
    )
  }

  if (error && !tour.name) {
    return (
      <div className="tour-detail-page">
        <div className="tour-detail-loading">
          <strong>{error}</strong>
          <button onClick={() => navigate('/tour-ticket')}>목록으로 돌아가기</button>
        </div>
      </div>
    )
  }

  return (
    <div className="tour-detail-page">
      <header className="tour-detail-top">
        <button onClick={() => navigate(-1)}>‹</button>
        <span>투어·티켓</span>
        <div />
      </header>

      <main className="tour-detail-wrap">
        <section className="tour-detail-title">
          <div>
            <span>{tour.address || '해외 인기 명소'}</span>
            <h1>{tour.name}</h1>
            <p>{tour.rating ? `★ ${tour.rating} · 리뷰 ${Number(tour.reviewCount || 0).toLocaleString()}개` : '평점 정보 없음'}</p>
          </div>
          <button onClick={() => navigator.share?.({ title: tour.name, url: window.location.href })}>공유</button>
        </section>

        <section className={`tour-detail-gallery tour-detail-gallery--${photos.length}`}>
          {photos.map((src, i) => (
            <img key={`${src}-${i}`} src={src} alt={`${tour.name} ${i + 1}`} className={i === 0 ? 'main' : ''} />
          ))}
        </section>

        <section className="tour-detail-chip-grid">
          <div><strong>{tour.reservationLevel || '예약 권장'}</strong><span>방문 전 예약 상태 확인</span></div>
          <div><strong>{tour.costLevel || '입장료 가능성 있음'}</strong><span>금액은 공식 사이트 확인</span></div>
          <div><strong>{openLabel}</strong><span>Google Places 기준</span></div>
          <div><strong>{tour.reviewCount ? `${Number(tour.reviewCount).toLocaleString()}개 리뷰` : '리뷰 정보 없음'}</strong><span>방문자 반응 참고</span></div>
        </section>

        <section className="tour-detail-layout">
          <div className="tour-detail-main">
            <div className="tour-detail-card">
              <h2>상품 소개</h2>
              <p>
                {tour.editorialSummary ||
                  `${tour.name}은(는) 여행자가 많이 찾는 명소입니다. 방문 전 운영시간과 예약 필요 여부를 확인하면 더 안정적으로 일정을 잡을 수 있습니다.`}
              </p>
              <div className="tour-detail-tags">
                {types.map(type => <span key={type}>{typeLabel(type)}</span>)}
              </div>
            </div>

            <div className="tour-detail-card">
              <h2>방문 전 확인</h2>
              <div className="tour-detail-info-list">
                <div><span>주소</span><strong>{tour.address || '-'}</strong></div>
                <div><span>전화</span><strong>{tour.phoneNumber || '정보 없음'}</strong></div>
                <div><span>운영</span><strong>{openLabel}</strong></div>
                <div><span>티켓</span><strong>{tour.costLevel || '입장료 가능성 있음'}</strong></div>
              </div>
            </div>

            {!!tour.openingHours?.length && (
              <div className="tour-detail-card">
                <h2>운영시간</h2>
                <div className="tour-detail-hours">
                  {tour.openingHours.map(row => <span key={row}>{row}</span>)}
                </div>
              </div>
            )}
          </div>

          <aside className="tour-detail-side">
            <div className="tour-detail-book">
              <span>예약/비용 안내</span>
              <strong>{tour.reservationLevel || '예약 권장'}</strong>
              <p>{tour.costLevel || '입장료 가능성 있음'} · 정확한 금액은 공식 사이트에서 확인해주세요.</p>
              {tour.websiteUri && <button onClick={() => window.open(tour.websiteUri, '_blank', 'noopener,noreferrer')}>공식 사이트 보기</button>}
              {tour.googleMapsUri && <button className="ghost" onClick={() => window.open(tour.googleMapsUri, '_blank', 'noopener,noreferrer')}>Google Maps에서 보기</button>}
            </div>
          </aside>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
