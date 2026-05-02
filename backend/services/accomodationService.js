const { BASE_URL, getHeaders } = require('../config/hotelbeds');

const COORDS = {
  '일본':       { latitude: 35.6762,  longitude: 139.6503, radius: 30 },
  '태국':       { latitude: 13.7563,  longitude: 100.5018, radius: 30 },
  '프랑스':     { latitude: 48.8566,  longitude: 2.3522,   radius: 30 },
  '인도네시아': { latitude: -8.4095,  longitude: 115.1889, radius: 25 },
  '싱가포르':   { latitude: 1.3521,   longitude: 103.8198, radius: 15 },
  '미국':       { latitude: 40.7128,  longitude: -74.0060, radius: 30 },
  '영국':       { latitude: 51.5074,  longitude: -0.1278,  radius: 25 },
};

const FALLBACK_IMAGES = {
  '일본':       'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=300&q=80',
  '태국':       'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=300&q=80',
  '프랑스':     'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=300&q=80',
  '인도네시아': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=300&q=80',
  '싱가포르':   'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=300&q=80',
  '미국':       'https://images.unsplash.com/photo-1490644658840-3f2e3f8c5625?w=300&q=80',
  '영국':       'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=300&q=80',
};

function getDefaultDates() {
  const ci = new Date();
  ci.setDate(ci.getDate() + 30);
  const co = new Date(ci);
  co.setDate(co.getDate() + 1);
  const fmt = (d) => d.toISOString().slice(0, 10);
  return { checkIn: fmt(ci), checkOut: fmt(co) };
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
      latitude: coords.latitude,
      longitude: coords.longitude,
      radius: coords.radius,
      unit: 'km',
    },
    filter: { maxHotels: 10 },
  });

  const res = await fetch(`${BASE_URL}/hotel-api/1.0/hotels`, {
    method: 'POST',
    headers: getHeaders(),
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Hotelbeds ${res.status}: ${text}`);
  }

  const json = await res.json();
  const hotels = json.hotels?.hotels || [];

  return hotels.slice(0, 10).map((hotel) => ({
    id: String(hotel.code),
    name: hotel.name,
    location: [hotel.zoneName, hotel.destinationName].filter(Boolean).join(' · '),
    rating: hotel.categoryCode ? parseInt(hotel.categoryCode) : null,
    price: parseFloat(hotel.minRate || 0),
    currency: hotel.currency || 'USD',
    image: FALLBACK_IMAGES[country] || null,
    tag: null,
  }));
}

module.exports = { searchStays };
