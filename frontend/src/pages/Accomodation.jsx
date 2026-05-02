import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'

/* ── 여행지 메타 ── */
const DESTINATIONS = [
  { key: null,         flag: null,  label: '전체보기',   city: '',          photo: null },
  { key: '일본',       flag: 'jp',  label: '일본',       city: '도쿄 · 오사카', photo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=300&q=80' },
  { key: '태국',       flag: 'th',  label: '태국',       city: '방콕',         photo: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=300&q=80' },
  { key: '프랑스',     flag: 'fr',  label: '프랑스',     city: '파리',         photo: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=300&q=80' },
  { key: '인도네시아', flag: 'id',  label: '인도네시아', city: '발리',         photo: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=300&q=80' },
  { key: '싱가포르',   flag: 'sg',  label: '싱가포르',   city: '마리나베이',   photo: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=300&q=80' },
  { key: '미국',       flag: 'us',  label: '미국',       city: '뉴욕',         photo: 'https://images.unsplash.com/photo-1490644658840-3f2e3f8c5625?w=300&q=80' },
  { key: '영국',       flag: 'gb',  label: '영국',       city: '런던',         photo: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=300&q=80' },
]

const COUNTRIES_ORDER = ['일본', '태국', '프랑스', '인도네시아', '싱가포르', '미국', '영국']

const API_BASE = 'http://localhost:3001/api'

function getDefaultDates() {
  const ci = new Date()
  ci.setDate(ci.getDate() + 30)
  const co = new Date(ci)
  co.setDate(co.getDate() + 1)
  const fmt = (d) => d.toISOString().slice(0, 10)
  return { checkIn: fmt(ci), checkOut: fmt(co) }
}

/* ── 달력 날짜 유틸 ── */
const toStr = (y, m, d) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

const formatKo = (str) => {
  if (!str) return '날짜 선택'
  const d = new Date(str + 'T00:00:00')
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}

/* ── 달력 컴포넌트 ── */
function CalendarPicker({ checkIn, checkOut, onSelect, onClose }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = toStr(today.getFullYear(), today.getMonth(), today.getDate())

  const [year, setYear] = useState(checkIn ? +checkIn.slice(0, 4) : today.getFullYear())
  const [month, setMonth] = useState(checkIn ? +checkIn.slice(5, 7) - 1 : today.getMonth())
  const [tempIn, setTempIn] = useState(checkIn || '')
  const [tempOut, setTempOut] = useState(checkOut || '')
  const [phase, setPhase] = useState('in')
  const [hover, setHover] = useState('')

  const MONTHS = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월']
  const DAYS = ['일','월','화','수','목','금','토']

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const prevMonth = () => month === 0 ? (setYear(y => y - 1), setMonth(11)) : setMonth(m => m - 1)
  const nextMonth = () => month === 11 ? (setYear(y => y + 1), setMonth(0)) : setMonth(m => m + 1)

  const handleDay = (dateStr) => {
    if (phase === 'in' || dateStr <= tempIn) {
      setTempIn(dateStr)
      setTempOut('')
      setPhase('out')
    } else {
      setTempOut(dateStr)
      setPhase('in')
    }
  }

  const effectiveEnd = tempOut || hover
  const nights = tempIn && tempOut
    ? Math.round((new Date(tempOut) - new Date(tempIn)) / 86400000)
    : 0

  const getDayClass = (dateStr) => {
    if (dateStr < todayStr) return 'ac-cal-day ac-cal-day--past'
    let cls = 'ac-cal-day'
    if (dateStr === tempIn)  cls += ' ac-cal-day--start'
    if (dateStr === tempOut) cls += ' ac-cal-day--end'
    if (tempIn && effectiveEnd && dateStr > tempIn && dateStr < effectiveEnd) cls += ' ac-cal-day--range'
    return cls
  }

  return (
    <div className="ac-cal-overlay" onClick={onClose}>
      <div className="ac-cal-panel" onClick={e => e.stopPropagation()}>

        {/* 체크인/아웃 탭 */}
        <div className="ac-cal-tabs">
          <button className={`ac-cal-tab${phase === 'in' ? ' active' : ''}`} onClick={() => setPhase('in')}>
            <span className="ac-cal-tab-label">체크인</span>
            <span className="ac-cal-tab-date">{formatKo(tempIn)}</span>
          </button>
          <div className="ac-cal-tab-sep">
            {nights > 0 ? <span className="ac-cal-nights">{nights}박</span> : '→'}
          </div>
          <button className={`ac-cal-tab${phase === 'out' ? ' active' : ''}`} onClick={() => tempIn && setPhase('out')}>
            <span className="ac-cal-tab-label">체크아웃</span>
            <span className="ac-cal-tab-date">{formatKo(tempOut)}</span>
          </button>
        </div>

        {/* 월 네비 */}
        <div className="ac-cal-nav">
          <button className="ac-cal-nav-btn" onClick={prevMonth}>‹</button>
          <span className="ac-cal-month-label">{year}년 {MONTHS[month]}</span>
          <button className="ac-cal-nav-btn" onClick={nextMonth}>›</button>
        </div>

        {/* 요일 헤더 */}
        <div className="ac-cal-weekdays">
          {DAYS.map((d, i) => (
            <span key={d} className={i === 0 ? 'red' : i === 6 ? 'blue' : ''}>{d}</span>
          ))}
        </div>

        {/* 날짜 그리드 */}
        <div className="ac-cal-grid">
          {Array.from({ length: firstDay }).map((_, i) => <span key={`e${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dateStr = toStr(year, month, day)
            const past = dateStr < todayStr
            return (
              <button
                key={day}
                className={getDayClass(dateStr)}
                disabled={past}
                onClick={() => !past && handleDay(dateStr)}
                onMouseEnter={() => phase === 'out' && tempIn && setHover(dateStr)}
                onMouseLeave={() => setHover('')}
              >
                {day}
              </button>
            )
          })}
        </div>

        {/* 하단 버튼 */}
        <div className="ac-cal-footer">
          <button className="ac-cal-reset" onClick={() => { setTempIn(''); setTempOut(''); setPhase('in') }}>
            초기화
          </button>
          <button
            className="ac-cal-confirm"
            disabled={!tempIn || !tempOut}
            onClick={() => { onSelect(tempIn, tempOut); onClose() }}
          >
            완료
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── 국가별 숙소 섹션 ── */
function HotelSection({ country, hotels, liked, onLike }) {
  const scrollRef = useRef(null)
  const dest = DESTINATIONS.find(d => d.key === country)

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * scrollRef.current.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="ac-hsection">
      <div className="ac-hsection-hd">
        <div className="ac-hsection-title-row">
          {dest?.flag && (
            <img src={`https://flagcdn.com/w20/${dest.flag}.png`} alt={country} className="ac-hsection-flag" />
          )}
          <span className="ac-hsection-title">{country} 인기 숙소</span>
        </div>
        <div className="ac-arrow-group">
          <button className="ac-arrow-btn" onClick={() => scroll(-1)}>‹</button>
          <button className="ac-arrow-btn" onClick={() => scroll(1)}>›</button>
        </div>
      </div>

      <div className="ac-hotel-scroll" ref={scrollRef}>
        {hotels.map(hotel => (
          <div key={hotel.id} className="ac-hotel-card">
            <div className="ac-hotel-img-wrap">
              <img src={hotel.image} alt={hotel.name} className="ac-hotel-img" />
              {hotel.tag && <span className="ac-hotel-tag">{hotel.tag}</span>}
              <button className="ac-like-btn" onClick={e => onLike(e, hotel.id)}>
                {liked[hotel.id] ? '❤️' : '🤍'}
              </button>
            </div>
            <div className="ac-hotel-body">
              <p className="ac-hotel-location">{hotel.location}</p>
              <p className="ac-hotel-name">{hotel.name}</p>
              <div className="ac-hotel-rating">
                <span className="ac-stars">{'★'.repeat(Math.floor(hotel.rating))}</span>
                <span className="ac-rating-num">{hotel.rating}</span>
              </div>
              <div className="ac-hotel-price">
                <span className="ac-price-amt">₩{hotel.price.toLocaleString()}</span>
                <span className="ac-price-unit">/1박</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── 메인 페이지 ── */
export default function Accomodation() {
  const navigate = useNavigate()
  const [destination, setDestination] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [calOpen, setCalOpen] = useState(false)
  const [liked, setLiked] = useState({})

  const toggleLike = (e, id) => { e.stopPropagation(); setLiked(p => ({ ...p, [id]: !p[id] })) }

  const getHotels = (country) => POPULAR_HOTELS.filter(h => h.location.startsWith(country))

  const dateLabel = (() => {
    if (!checkIn) return '날짜 선택'
    const nights = checkOut
      ? Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000)
      : null
    return nights ? `${formatKo(checkIn)} - ${formatKo(checkOut)} (${nights}박)` : formatKo(checkIn)
  })()

  return (
    <div className="ac-page">

      {/* ── Header ── */}
      <header className="mp-header">
        <button className="ac-back-btn" onClick={() => navigate('/')}>‹</button>
        <span className="mp-logo">숙소</span>
        <div style={{ flex: 1 }} />
        <button className="mp-login-btn">로그인</button>
      </header>

      {/* ── 검색 폼 ── */}
      <div className="ac-search-section">
        <div className="ac-search-inner">
          {/* 여행지 */}
          <div className="ac-search-field ac-field-full">
            <span className="ac-field-icon">📍</span>
            <div className="ac-field-texts">
              <span className="ac-field-label">여행지</span>
              <input
                className="ac-field-input"
                type="text"
                placeholder="도시 또는 숙소 이름"
                value={destination}
                onChange={e => setDestination(e.target.value)}
              />
            </div>
          </div>

          {/* 날짜 + 인원 */}
          <div className="ac-search-row2">
            <button className="ac-search-field ac-field-date" onClick={() => setCalOpen(true)}>
              <span className="ac-field-icon">📅</span>
              <div className="ac-field-texts">
                <span className="ac-field-label">입실 · 퇴실</span>
                <span className={`ac-field-value${!checkIn ? ' placeholder' : ''}`}>{dateLabel}</span>
              </div>
            </button>
            <div className="ac-search-divider" />
            <div className="ac-search-field">
              <span className="ac-field-icon">👤</span>
              <div className="ac-field-texts" style={{ flex: 1 }}>
                <span className="ac-field-label">인원</span>
                <span className="ac-field-value">성인 {guests}명</span>
              </div>
              <div className="ac-guests-ctrl">
                <button className="ac-guest-btn" onClick={() => setGuests(g => Math.max(1, g - 1))}>−</button>
                <span className="ac-guests-num">{guests}</span>
                <button className="ac-guest-btn" onClick={() => setGuests(g => g + 1)}>+</button>
              </div>
            </div>
          </div>

          <button className="ac-search-btn">숙소 검색</button>
        </div>
      </div>

      {/* ── 달력 팝업 ── */}
      {calOpen && (
        <CalendarPicker
          checkIn={checkIn}
          checkOut={checkOut}
          onSelect={(ci, co) => { setCheckIn(ci); setCheckOut(co) }}
          onClose={() => setCalOpen(false)}
        />
      )}

      {/* ── 여행지 사진 카드 ── */}
      <div className="ac-dest-section">
        <h2 className="ac-dest-title">인기 해외 여행지</h2>
        <div className="ac-dest-scroll">
          {DESTINATIONS.map(dest => (
            <button
              key={dest.label}
              className={`ac-dest-card${selectedCountry === dest.key ? ' ac-dest-card--active' : ''}`}
              onClick={() => setSelectedCountry(dest.key)}
            >
              {dest.photo ? (
                <>
                  <img src={dest.photo} alt={dest.label} className="ac-dest-photo" />
                  <div className="ac-dest-overlay" />
                  <div className="ac-dest-info">
                    <div className="ac-dest-flag-wrap">
                      <img src={`https://flagcdn.com/w40/${dest.flag}.png`} alt={dest.label} className="ac-dest-flag-img" />
                    </div>
                    <span className="ac-dest-name">{dest.label}</span>
                    <span className="ac-dest-city">{dest.city}</span>
                  </div>
                </>
              ) : (
                <div className="ac-dest-all-card">
                  <span className="ac-dest-all-icon">🌏</span>
                  <span className="ac-dest-all-text">전체보기</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── 국가별 숙소 섹션 ── */}
      <div className="ac-hotels-wrap">
        {COUNTRIES_ORDER
          .filter(c => !selectedCountry || c === selectedCountry)
          .filter(c => getHotels(c).length > 0)
          .map(country => (
            <HotelSection
              key={country}
              country={country}
              hotels={getHotels(country)}
              liked={liked}
              onLike={toggleLike}
            />
          ))}
      </div>

      <BottomNav />
    </div>
  )
}
