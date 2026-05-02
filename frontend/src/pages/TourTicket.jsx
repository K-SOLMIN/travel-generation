import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import { searchTours } from '../services/tourApi'

const POPULAR_DESTS = [
  { label: '오사카', query: 'Osaka tourist attractions', icon: '🏯' },
  { label: '후쿠오카', query: 'Fukuoka tourist attractions', icon: '⛩️' },
  { label: '파리', query: 'Paris tourist attractions', icon: '🗼' },
  { label: '로마', query: 'Rome tourist attractions', icon: '🏛️' },
  { label: '싱가포르', query: 'Singapore attractions', icon: '🌆' },
  { label: '하와이', query: 'Hawaii attractions', icon: '🌴' },
  { label: '뉴욕', query: 'New York tourist attractions', icon: '🗽' },
]

const HEROES = [
  {
    title: '하와이 인기투어',
    sub: '해변, 전망대, 가족 여행지까지',
    query: 'Hawaii attractions',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80',
  },
  {
    title: '파리 랜드마크',
    sub: '예약 권장 명소를 한 번에',
    query: 'Paris museums landmarks',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&q=80',
  },
  {
    title: '오사카 BEST',
    sub: '테마파크와 야경 명소',
    query: 'Osaka tourist attractions',
    image: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?w=900&q=80',
  },
]

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=700&q=80',
  'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=700&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700&q=80',
]

function getStored(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}

function storeUnique(key, item, getId, limit = 6) {
  const current = getStored(key)
  const next = [item, ...current.filter(v => getId(v) !== getId(item))].slice(0, limit)
  localStorage.setItem(key, JSON.stringify(next))
  return next
}

export default function TourTicket() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('Osaka tourist attractions')
  const [input, setInput] = useState('')
  const [tours, setTours] = useState([])
  const [recentSearches, setRecentSearches] = useState(() => getStored('tour_recent_searches'))
  const [recentTours, setRecentTours] = useState(() => getStored('tour_recent_viewed'))
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [nextPageToken, setNextPageToken] = useState('')
  const [error, setError] = useState('')
  const [loadMoreError, setLoadMoreError] = useState('')
  const loadMoreRef = useRef(null)

  useEffect(() => {
    setLoading(true)
    setLoadingMore(false)
    setNextPageToken('')
    setError('')
    setLoadMoreError('')
    searchTours(query)
      .then(data => {
        setTours(data.tours || [])
        setNextPageToken(data.nextPageToken || '')
        setLoading(false)
      })
      .catch(err => {
        setError(err.message || '투어 정보를 불러오지 못했습니다')
        setNextPageToken('')
        setLoading(false)
      })
  }, [query])

  const loadMoreTours = useCallback(() => {
    if (!nextPageToken || loading || loadingMore) return

    setLoadingMore(true)
    setLoadMoreError('')
    searchTours(query, nextPageToken)
      .then(data => {
        setTours(prev => {
          const currentIds = new Set(prev.map(tour => tour.id))
          const nextTours = (data.tours || []).filter(tour => tour.id && !currentIds.has(tour.id))
          return [...prev, ...nextTours]
        })
        setNextPageToken(data.nextPageToken || '')
      })
      .catch(err => {
        setLoadMoreError(err.message || '투어 정보를 더 불러오지 못했습니다')
        setNextPageToken('')
      })
      .finally(() => setLoadingMore(false))
  }, [loading, loadingMore, nextPageToken, query])

  useEffect(() => {
    const target = loadMoreRef.current
    if (!target || !nextPageToken || loading || error) return undefined

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) loadMoreTours()
      },
      { rootMargin: '260px 0px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [error, loadMoreTours, loading, nextPageToken])

  const handleSearch = (value = input) => {
    const next = value.trim()
    if (!next) return
    setQuery(next)
    setInput('')
    setRecentSearches(storeUnique('tour_recent_searches', next, v => v, 8))
  }

  const handleTourClick = (tour) => {
    setRecentTours(storeUnique('tour_recent_viewed', tour, v => v.id, 6))
    navigate(`/tour-ticket/${tour.id}`, { state: { tour } })
  }

  const rankedSearches = useMemo(() => recentSearches.length ? recentSearches : ['오사카', '후쿠오카', '파리', '로마'], [recentSearches])

  return (
    <div className="tour-page">
      <header className="mp-header">
        <button className="ac-back-btn" onClick={() => navigate('/')}>‹</button>
        <span className="mp-logo">투어·티켓</span>
        <div style={{ flex: 1 }} />
        <button className="mp-login-btn">로그인</button>
      </header>

      <main className="tour-wrap">
        <section className="tour-hero-grid">
          {HEROES.map(hero => (
            <button key={hero.title} className="tour-hero-card" onClick={() => handleSearch(hero.query)}>
              <img src={hero.image} alt={hero.title} />
              <span>{hero.sub}</span>
              <strong>{hero.title}</strong>
            </button>
          ))}
        </section>

        <form className="tour-search" onSubmit={e => { e.preventDefault(); handleSearch() }}>
          <span>🔍</span>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder='도시나 명소 검색 예: "Paris museum"' />
          <button>검색</button>
        </form>

        <section className="tour-dashboard">
          <aside className="tour-side">
            <div className="tour-side-panel">
              <div className="tour-side-title">최근검색어</div>
              {rankedSearches.map((item, i) => (
                <button key={`${item}-${i}`} onClick={() => handleSearch(item)}>
                  <b>{i + 1}</b>
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="tour-main">
            <section className="tour-region">
              <h2>어디로 떠나시나요?</h2>
              <div className="tour-dest-list">
                {POPULAR_DESTS.map(dest => (
                  <button key={dest.label} onClick={() => handleSearch(dest.query)}>
                    <span>{dest.icon}</span>
                    {dest.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="tour-recent-viewed">
              <div className="tour-section-head">
                <h2>최근 본 투어</h2>
              </div>
              {recentTours.length ? (
                <div className="tour-mini-list">
                  {recentTours.map(tour => (
                    <button key={tour.id} onClick={() => handleTourClick(tour)}>
                      <img src={tour.photoUrl || FALLBACK_IMAGES[0]} alt={tour.name} />
                      <span>{tour.name}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="tour-empty-mini">최근 본 투어가 없습니다.</div>
              )}
            </section>

            <section>
              <div className="tour-section-head">
                <h2>추천 명소</h2>
                <span>{query}</span>
              </div>

              {loading ? (
                <div className="tour-grid">
                  {Array.from({ length: 8 }).map((_, i) => <div key={i} className="tour-card tour-card--skeleton" />)}
                </div>
              ) : error ? (
                <div className="tour-error">{error}</div>
              ) : (
                <>
                  <div className="tour-grid">
                    {tours.map((tour, i) => (
                      <button key={tour.id} className="tour-card" onClick={() => handleTourClick(tour)}>
                        <img src={tour.photoUrl || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]} alt={tour.name} />
                        <div className="tour-badges">
                          <span className="tour-badge tour-badge-blue">{tour.reservationLevel}</span>
                          <span className="tour-badge tour-badge-green">{tour.costLevel}</span>
                        </div>
                        <div className="tour-card-body">
                          <strong>{tour.name}</strong>
                          <span>{tour.address}</span>
                          <em>{tour.rating ? `★ ${tour.rating} (${Number(tour.reviewCount || 0).toLocaleString()})` : '평점 정보 없음'}</em>
                        </div>
                      </button>
                    ))}
                  </div>
                  {nextPageToken ? (
                    <div ref={loadMoreRef} className="tour-load-more">
                      {loadingMore ? '명소를 더 불러오는 중...' : '아래로 스크롤하면 더 불러와요'}
                    </div>
                  ) : loadMoreError ? (
                    <div className="tour-load-more tour-load-more--end">{loadMoreError}</div>
                  ) : tours.length ? (
                    <div className="tour-load-more tour-load-more--end">더 불러올 명소가 없습니다.</div>
                  ) : null}
                </>
              )}
            </section>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
