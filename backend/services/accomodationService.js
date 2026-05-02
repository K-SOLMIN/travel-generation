const duffel = require('../config/duffelStay');

const COORDS = {
  '일본':       { latitude: 35.6762,  longitude: 139.6503, radius: 30000 },
  '태국':       { latitude: 13.7563,  longitude: 100.5018, radius: 30000 },
  '프랑스':     { latitude: 48.8566,  longitude: 2.3522,   radius: 30000 },
  '인도네시아': { latitude: -8.4095,  longitude: 115.1889, radius: 25000 },
  '싱가포르':   { latitude: 1.3521,   longitude: 103.8198, radius: 15000 },
  '미국':       { latitude: 40.7128,  longitude: -74.0060, radius: 30000 },
  '영국':       { latitude: 51.5074,  longitude: -0.1278,  radius: 25000 },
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

  const guestList = Array.from({ length: Number(guests) }, () => ({ type: 'adult' }));

  const { data } = await duffel.stays.search({
    check_in_date: ci,
    check_out_date: co,
    rooms: 1,
    guests: guestList,
    location: {
      geographic_coordinates: {
        latitude: coords.latitude,
        longitude: coords.longitude,
        radius: coords.radius,
      },
    },
  });

  return (data || []).slice(0, 10).map((item) => {
    const acc = item.accommodation || {};
    return {
      id: acc.id || item.id,
      name: acc.name || '이름 없음',
      location: [acc.location?.address?.city_name, acc.location?.address?.line_one]
        .filter(Boolean)
        .join(' · ') || country,
      rating: acc.rating?.value ?? null,
      price: Number(item.cheapest_rate_total_amount || 0),
      currency: item.cheapest_rate_currency || 'USD',
      image: acc.photos?.[0]?.url || null,
      tag: null,
    };
  });
}

module.exports = { searchStays };
