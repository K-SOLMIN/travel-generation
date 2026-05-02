import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'

const POPULAR_HOTELS = [
  {
    id: 1,
    name: 'Park Hyatt Tokyo',
    location: '일본 · 도쿄',
    rating: 4.9,
    reviews: 2418,
    price: 320000,
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&q=80',
    tag: '인기',
  },
  {
    id: 2,
    name: 'Hotel Monterey Osaka',
    location: '일본 · 오사카',
    rating: 4.6,
    reviews: 1853,
    price: 125000,
    image: 'https://images.unsplash.com/photo-1590341328520-63256eb32bc3?w=600&q=80',
    tag: null,
  },
  {
    id: 3,
    name: 'Anantara Siam Bangkok',
    location: '태국 · 방콕',
    rating: 4.8,
    reviews: 3102,
    price: 198000,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80',
    tag: '특가',
  },
  {
    id: 4,
    name: 'Hôtel du Collectionneur',
    location: '프랑스 · 파리',
    rating: 4.7,
    reviews: 2234,
    price: 285000,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&q=80',
    tag: null,
  },
  {
    id: 5,
    name: 'Four Seasons Bali at Sayan',
    location: '인도네시아 · 발리',
    rating: 4.9,
    reviews: 1742,
    price: 540000,
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80',
    tag: '인기',
  },
  {
    id: 6,
    name: 'Marina Bay Sands',
    location: '싱가포르',
    rating: 4.7,
    reviews: 5621,
    price: 460000,
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600&q=80',
    tag: '인기',
  },
  {
    id: 7,
    name: 'The Mark Hotel New York',
    location: '미국 · 뉴욕',
    rating: 4.8,
    reviews: 1398,
    price: 520000,
    image: 'https://images.unsplash.com/photo-1455587734955-081b22074882?w=600&q=80',
    tag: null,
  },
  {
    id: 8,
    name: 'The Langham London',
    location: '영국 · 런던',
    rating: 4.8,
    reviews: 2087,
    price: 410000,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&q=80',
    tag: '특가',
  },
]

export default function Accomodation() {
  const navigate = useNavigate()
  const [destination, setDestination] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)

  return (
    <div className="ac-page">

      {/* ── Header ── */}
      <header className="mp-header">
        <button className="ac-back-btn" onClick={() => navigate('/')}>‹</button>
        <span className="mp-logo">숙소</span>
        <div style={{ flex: 1 }} />
        <button className="mp-login-btn">로그인 및 회원가입</button>
      </header>

      {/* ── Search Section ── */}
      <div className="ac-search-section">
        <div className="ac-search-grid">
          <div className="ac-search-field ac-field-dest">
            <span className="ac-field-label">여행지</span>
            <input
              className="ac-field-input"
              type="text"
              placeholder="도시 또는 숙소 이름"
              value={destination}
              onChange={e => setDestination(e.target.value)}
            />
          </div>
          <div className="ac-search-field">
            <span className="ac-field-label">체크인</span>
            <input
              className="ac-field-input"
              type="date"
              value={checkIn}
              onChange={e => setCheckIn(e.target.value)}
            />
          </div>
          <div className="ac-search-field">
            <span className="ac-field-label">체크아웃</span>
            <input
              className="ac-field-input"
              type="date"
              value={checkOut}
              onChange={e => setCheckOut(e.target.value)}
            />
          </div>
          <div className="ac-search-field ac-field-guests">
            <span className="ac-field-label">인원</span>
            <div className="ac-guests-ctrl">
              <button className="ac-guest-btn" onClick={() => setGuests(g => Math.max(1, g - 1))}>−</button>
              <span className="ac-guests-num">{guests}명</span>
              <button className="ac-guest-btn" onClick={() => setGuests(g => g + 1)}>+</button>
            </div>
          </div>
        </div>
        <button className="ac-search-btn">🔍 숙소 검색</button>
      </div>

      {/* ── Hotel Grid ── */}
      <section className="ac-hotels-section">
        <h2 className="mp-section-title">인기 해외 숙소</h2>
        <p className="ac-hotels-subtitle">한국인이 가장 많이 찾는 해외 숙소를 모아봤어요</p>
        <div className="ac-hotels-grid">
          {POPULAR_HOTELS.map(hotel => (
            <div key={hotel.id} className="ac-hotel-card">
              <div className="ac-hotel-img-wrap">
                <img src={hotel.image} alt={hotel.name} className="ac-hotel-img" />
                {hotel.tag && <span className="ac-hotel-tag">{hotel.tag}</span>}
              </div>
              <div className="ac-hotel-body">
                <div className="ac-hotel-location">{hotel.location}</div>
                <div className="ac-hotel-name">{hotel.name}</div>
                <div className="ac-hotel-rating">
                  <span className="ac-stars">{'★'.repeat(Math.floor(hotel.rating))}</span>
                  <span className="ac-rating-num">{hotel.rating}</span>
                  <span className="ac-review-cnt">({hotel.reviews.toLocaleString()})</span>
                </div>
                <div className="ac-hotel-price">
                  <span className="ac-price-amt">₩{hotel.price.toLocaleString()}</span>
                  <span className="ac-price-unit"> / 1박</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <BottomNav />
    </div>
  )
}
