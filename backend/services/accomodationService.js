const { BASE_URL, getHeaders } = require('../config/hotelbeds');
const { genStayBookingRef } = require('./emailService');
const { sendStayBookingEmail } = require('./accomodationEmailService');

const COORDS = {
  /* 기존 7개국 */
  '일본':       { latitude: 35.6762,  longitude: 139.6503, radius: 30 },
  '태국':       { latitude: 13.7563,  longitude: 100.5018, radius: 30 },
  '프랑스':     { latitude: 48.8566,  longitude: 2.3522,   radius: 30 },
  '인도네시아': { latitude: -8.4095,  longitude: 115.1889, radius: 25 },
  '싱가포르':   { latitude: 1.3521,   longitude: 103.8198, radius: 15 },
  '미국':       { latitude: 40.7128,  longitude: -74.0060, radius: 30 },
  '영국':       { latitude: 51.5074,  longitude: -0.1278,  radius: 25 },
  /* 아시아 */
  '중국':       { latitude: 39.9042,  longitude: 116.4074, radius: 50 }, // 베이징
  '홍콩':       { latitude: 22.3193,  longitude: 114.1694, radius: 15 },
  '대만':       { latitude: 25.0330,  longitude: 121.5654, radius: 20 },
  '베트남':     { latitude: 21.0278,  longitude: 105.8342, radius: 30 },
  '말레이시아': { latitude: 3.1390,   longitude: 101.6869, radius: 25 },
  '필리핀':     { latitude: 14.5995,  longitude: 120.9842, radius: 30 },
  '인도':       { latitude: 19.0760,  longitude: 72.8777,  radius: 30 },
  '캄보디아':   { latitude: 13.3671,  longitude: 103.8448, radius: 20 },
  '네팔':       { latitude: 27.7172,  longitude: 85.3240,  radius: 20 },
  '스리랑카':   { latitude: 6.9271,   longitude: 79.8612,  radius: 20 },
  '미얀마':     { latitude: 16.8661,  longitude: 96.1951,  radius: 25 },
  '라오스':     { latitude: 19.8845,  longitude: 102.1348, radius: 20 },
  '몽골':       { latitude: 47.8864,  longitude: 106.9057, radius: 25 },
  /* 중동 */
  '아랍에미리트': { latitude: 25.2048, longitude: 55.2708, radius: 25 },
  '카타르':     { latitude: 25.2854,  longitude: 51.5310,  radius: 20 },
  '터키':       { latitude: 41.0082,  longitude: 28.9784,  radius: 30 },
  '이스라엘':   { latitude: 32.0853,  longitude: 34.7818,  radius: 20 },
  '요르단':     { latitude: 30.3285,  longitude: 35.4444,  radius: 20 },
  /* 유럽 */
  '이탈리아':   { latitude: 41.9028,  longitude: 12.4964,  radius: 30 },
  '스페인':     { latitude: 41.3851,  longitude: 2.1734,   radius: 30 },
  '독일':       { latitude: 52.5200,  longitude: 13.4050,  radius: 30 },
  '네덜란드':   { latitude: 52.3676,  longitude: 4.9041,   radius: 20 },
  '스위스':     { latitude: 47.3769,  longitude: 8.5417,   radius: 25 },
  '오스트리아': { latitude: 48.2082,  longitude: 16.3738,  radius: 25 },
  '포르투갈':   { latitude: 38.7223,  longitude: -9.1393,  radius: 25 },
  '그리스':     { latitude: 37.9838,  longitude: 23.7275,  radius: 25 },
  '체코':       { latitude: 50.0755,  longitude: 14.4378,  radius: 20 },
  '헝가리':     { latitude: 47.4979,  longitude: 19.0402,  radius: 20 },
  '폴란드':     { latitude: 52.2297,  longitude: 21.0122,  radius: 25 },
  '크로아티아': { latitude: 42.6507,  longitude: 18.0944,  radius: 20 },
  '노르웨이':   { latitude: 59.9139,  longitude: 10.7522,  radius: 25 },
  '스웨덴':     { latitude: 59.3293,  longitude: 18.0686,  radius: 25 },
  '덴마크':     { latitude: 55.6761,  longitude: 12.5683,  radius: 20 },
  '핀란드':     { latitude: 60.1699,  longitude: 24.9384,  radius: 20 },
  '아이슬란드': { latitude: 64.1265,  longitude: -21.8174, radius: 20 },
  '아일랜드':   { latitude: 53.3498,  longitude: -6.2603,  radius: 20 },
  '벨기에':     { latitude: 50.8503,  longitude: 4.3517,   radius: 20 },
  '러시아':     { latitude: 55.7558,  longitude: 37.6173,  radius: 30 },
  /* 아메리카 */
  '캐나다':     { latitude: 49.2827,  longitude: -123.1207, radius: 30 },
  '멕시코':     { latitude: 21.1619,  longitude: -86.8515, radius: 25 },
  '쿠바':       { latitude: 23.1136,  longitude: -82.3666, radius: 20 },
  '페루':       { latitude: -12.0464, longitude: -77.0428, radius: 25 },
  '브라질':     { latitude: -22.9068, longitude: -43.1729, radius: 30 },
  '아르헨티나': { latitude: -34.6037, longitude: -58.3816, radius: 30 },
  /* 오세아니아 */
  '호주':       { latitude: -33.8688, longitude: 151.2093, radius: 30 },
  '뉴질랜드':   { latitude: -36.8509, longitude: 174.7645, radius: 25 },
  /* 아프리카 */
  '이집트':     { latitude: 30.0444,  longitude: 31.2357,  radius: 30 },
  '모로코':     { latitude: 31.6295,  longitude: -7.9811,  radius: 25 },
  '남아프리카공화국': { latitude: -33.9249, longitude: 18.4241, radius: 25 },
  '케냐':       { latitude: -1.2921,  longitude: 36.8219,  radius: 25 },
  '탄자니아':   { latitude: -6.7924,  longitude: 39.2083,  radius: 20 },
};

const IMAGE_POOL = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400&q=80',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&q=80',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=400&q=80',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&q=80',
  'https://images.unsplash.com/photo-1615460549969-36fa19521a4f?w=400&q=80',
  'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=400&q=80',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&q=80',
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400&q=80',
];

function pickImage(code) {
  const n = String(code).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) & 0xffff, 0);
  return IMAGE_POOL[n % IMAGE_POOL.length];
}

function getDefaultDates() {
  const ci = new Date();
  ci.setDate(ci.getDate() + 30);
  const co = new Date(ci);
  co.setDate(co.getDate() + 1);
  const fmt = (d) => d.toISOString().slice(0, 10);
  return { checkIn: fmt(ci), checkOut: fmt(co) };
}

/* Content API에서 호텔 코드 목록의 이미지 URL을 가져옴 */
async function fetchHotelImages(codes) {
  if (!codes.length) return {};
  try {
    const qs = new URLSearchParams({
      codes:    codes.join(','),
      language: 'ENG',
      fields:   'images',
      from:     '1',
      to:       String(codes.length),
    });
    const res = await fetch(
      `${BASE_URL}/hotel-content-api/1.0/hotels?${qs}`,
      { method: 'GET', headers: getHeaders() }
    );
    if (!res.ok) return {};

    const json = await res.json();
    const hotels = json.hotels || [];
    const map = {};

    for (const h of hotels) {
      const imgs = h.images || [];
      /* GEN(외관) 우선, 없으면 첫 번째 이미지 */
      const best =
        imgs.find(i => i.imageTypeCode === 'GEN') ||
        imgs.find(i => i.imageTypeCode === 'HAB') ||
        imgs[0];
      if (best?.path) {
        map[String(h.code)] = `https://photos.hotelbeds.com/giata/bigger/${best.path}`;
      }
    }
    return map;
  } catch {
    return {};
  }
}

async function searchStays({ checkIn, checkOut, guests = 2, country }) {
  const coords = COORDS[country];
  if (!coords) throw new Error(`지원하지 않는 여행지: ${country}`);

  const defaults = getDefaultDates();
  const ci = checkIn || defaults.checkIn;
  const co = checkOut || defaults.checkOut;

  const body = JSON.stringify({
    stay: { checkIn: ci, checkOut: co },
    occupancies: [{ rooms: 1, adults: Number(guests), children: 0 }],
    geolocation: {
      latitude:  coords.latitude,
      longitude: coords.longitude,
      radius:    coords.radius,
      unit:      'km',
    },
    filter: { maxHotels: 20 },
  });

  const res = await fetch(`${BASE_URL}/hotel-api/1.0/hotels`, {
    method:  'POST',
    headers: getHeaders(),
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Hotelbeds ${res.status}: ${text}`);
  }

  const json = await res.json();
  const hotels = (json.hotels?.hotels || []).slice(0, 20);

  if (!hotels.length) return [];

  /* 실제 호텔 이미지 가져오기 */
  const codes = hotels.map(h => String(h.code));
  const imageMap = await fetchHotelImages(codes);

  return hotels.map((hotel) => ({
    id:       String(hotel.code),
    name:     hotel.name,
    location: [hotel.zoneName, hotel.destinationName].filter(Boolean).join(' · '),
    rating:   hotel.categoryCode ? parseInt(hotel.categoryCode) : null,
    price:    parseFloat(hotel.minRate || 0),
    currency: hotel.currency || 'USD',
    image:    imageMap[String(hotel.code)] || pickImage(hotel.code),
    tag:      null,
  }));
}

function buildAvailabilityBody({ checkIn, checkOut, guests = 2, country, hotelCode }) {
  const defaults = getDefaultDates();
  const ci = checkIn || defaults.checkIn;
  const co = checkOut || defaults.checkOut;
  const body = {
    stay: { checkIn: ci, checkOut: co },
    occupancies: [{ rooms: 1, adults: Number(guests), children: 0 }],
    filter: { maxHotels: 20 },
  };

  if (hotelCode) {
    body.hotels = { hotel: [Number(hotelCode)] };
    body.filter.maxHotels = 1;
    return body;
  }

  const coords = COORDS[country];
  if (!coords) throw new Error(`지원하지 않는 여행지: ${country}`);
  body.geolocation = {
    latitude: coords.latitude,
    longitude: coords.longitude,
    radius: coords.radius,
    unit: 'km',
  };
  return body;
}

async function fetchAvailableHotels({ checkIn, checkOut, guests = 2, country, hotelCode }) {
  const res = await fetch(`${BASE_URL}/hotel-api/1.0/hotels`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(buildAvailabilityBody({ checkIn, checkOut, guests, country, hotelCode })),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Hotelbeds ${res.status}: ${text}`);
  }

  const json = await res.json();
  return json.hotels?.hotels || [];
}

async function createMockStayBooking({ hotelCode, checkIn, checkOut, guests = 1, country, guestName, email, hotelName, location, image }) {
  if (!hotelCode || !checkIn || !checkOut || !email || !guestName) {
    const err = new Error('숙소 예약에 필요한 값이 누락되었습니다.');
    err.status = 400;
    throw err;
  }

  const hotels = await fetchAvailableHotels({ checkIn, checkOut, guests, country, hotelCode });
  const availableHotel = hotels.find(h => String(h.code) === String(hotelCode));

  if (!availableHotel) {
    const err = new Error('선택한 일정에는 예약 가능한 객실이 없습니다.');
    err.status = 409;
    throw err;
  }

  const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000));
  const bookingRef = genStayBookingRef();
  const price = parseFloat(availableHotel.minRate || 0);
  const currency = availableHotel.currency || 'USD';
  const resolvedHotelName = availableHotel.name || hotelName || '';
  const resolvedLocation = [availableHotel.zoneName, availableHotel.destinationName].filter(Boolean).join(' · ') || location || '';

  const booking = {
    id: `stay_demo_${Math.random().toString(36).slice(2, 14)}`,
    booking_reference: bookingRef,
    status: 'confirmed',
    test_mode: true,
    guest_name: guestName,
    email,
    hotel: {
      id: String(availableHotel.code || hotelCode),
      name: resolvedHotelName,
      location: resolvedLocation,
      image,
    },
    check_in: checkIn,
    check_out: checkOut,
    nights,
    guests: Number(guests),
    total_amount: price,
    total_currency: currency,
    created_at: new Date().toISOString(),
  };

  try {
    booking.email_sent = await sendStayBookingEmail({
      to: email,
      guestName,
      bookingRef,
      hotelName: resolvedHotelName,
      location: resolvedLocation,
      checkIn,
      checkOut,
      nights,
      guests,
      totalPrice: price,
      currency,
      image,
    });
  } catch (err) {
    console.error('Stay email error:', err.message);
    booking.email_sent = false;
  }

  return booking;
}

async function getStayDetail(hotelCode) {
  const code = String(hotelCode || '').trim();
  if (!code) throw new Error('호텔 코드가 필요합니다.');

  const qs = new URLSearchParams({
    language: 'ENG',
    useSecondaryLanguage: 'false',
  });

  let res = await fetch(
    `${BASE_URL}/hotel-content-api/1.0/hotels/${encodeURIComponent(code)}/details?${qs}`,
    { method: 'GET', headers: getHeaders() }
  );

  if (!res.ok) {
    const listQs = new URLSearchParams({
      codes: code,
      language: 'ENG',
      from: '1',
      to: '1',
    });
    res = await fetch(
      `${BASE_URL}/hotel-content-api/1.0/hotels?${listQs}`,
      { method: 'GET', headers: getHeaders() }
    );
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Hotelbeds ${res.status}: ${text}`);
    }
  }

  const json = await res.json();
  const hotel = json.hotel || json.hotels?.[0] || json;
  const images = (hotel.images || [])
    .filter(img => img.path)
    .slice(0, 12)
    .map(img => ({
      type: img.imageTypeCode,
      url: `https://photos.hotelbeds.com/giata/bigger/${img.path}`,
    }));

  const facilities = (hotel.facilities || [])
    .map(f => f.description?.content || f.facilityName || f.facilityCode)
    .filter(Boolean)
    .slice(0, 18);

  return {
    id: String(hotel.code || code),
    name: hotel.name?.content || hotel.name || '',
    description: hotel.description?.content || '',
    address: hotel.address?.content || '',
    city: hotel.city?.content || hotel.city || '',
    destination: hotel.destinationName || hotel.destination?.name?.content || '',
    zone: hotel.zoneName || '',
    rating: hotel.categoryCode ? parseInt(hotel.categoryCode) : null,
    category: hotel.categoryName || hotel.categoryCode || '',
    coordinates: hotel.coordinates || null,
    phones: (hotel.phones || []).map(p => p.phoneNumber).filter(Boolean),
    emails: (hotel.emails || []).map(e => e.email).filter(Boolean),
    images: images.length ? images : [{ type: 'fallback', url: pickImage(code) }],
    facilities,
  };
}

module.exports = { searchStays, getStayDetail, createMockStayBooking };
