const { Router } = require('express');

const router = Router();

const PAID_TYPES = new Set([
  'amusement_park',
  'aquarium',
  'art_gallery',
  'museum',
  'stadium',
  'tourist_attraction',
  'zoo',
  'performing_arts_theater',
]);

const FREE_TYPES = new Set([
  'park',
  'natural_feature',
  'church',
  'hindu_temple',
  'mosque',
  'synagogue',
  'place_of_worship',
]);

function requireGoogleKey() {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) {
    const err = new Error('GOOGLE_MAPS_API_KEY가 설정되어 있지 않습니다.');
    err.status = 500;
    throw err;
  }
  return key;
}

function inferTourHints(place) {
  const types = place.types || [];
  const hasPaidType = types.some(type => PAID_TYPES.has(type));
  const hasFreeType = types.some(type => FREE_TYPES.has(type));
  const reviewCount = Number(place.userRatingCount || 0);

  return {
    reservationLevel: hasPaidType || place.websiteUri || reviewCount > 3000 ? '예약 권장' : '예약 불필요 가능',
    costLevel: hasPaidType && !hasFreeType ? '입장료 가능성 있음' : '무료 가능성 높음',
  };
}

function normalizeReviews(reviews) {
  return (reviews || [])
    .map(review => ({
      authorName: review.authorAttribution?.displayName || 'Google 사용자',
      authorUri: review.authorAttribution?.uri || '',
      authorPhotoUri: review.authorAttribution?.photoUri || '',
      rating: review.rating || null,
      text: review.text?.text || review.originalText?.text || '',
      relativeTime: review.relativePublishTimeDescription || '',
      publishTime: review.publishTime || '',
      googleMapsUri: review.googleMapsUri || '',
    }))
    .filter(review => review.text || review.rating)
    .slice(0, 10);
}

function normalizePlace(place) {
  const hints = inferTourHints(place);
  const photoNames = (place.photos || []).map(photo => photo.name).filter(Boolean).slice(0, 5);
  return {
    id: place.id,
    name: place.displayName?.text || '',
    address: place.formattedAddress || '',
    rating: place.rating || null,
    reviewCount: place.userRatingCount || 0,
    types: place.types || [],
    openNow: place.regularOpeningHours?.openNow ?? null,
    openingHours: place.regularOpeningHours?.weekdayDescriptions || [],
    editorialSummary: place.editorialSummary?.text || '',
    phoneNumber: place.internationalPhoneNumber || place.nationalPhoneNumber || '',
    websiteUri: place.websiteUri || '',
    googleMapsUri: place.googleMapsUri || '',
    coordinates: place.location ? { latitude: place.location.latitude, longitude: place.location.longitude } : null,
    photoUrl: photoNames[0] ? `/api/tours/photo?name=${encodeURIComponent(photoNames[0])}` : '',
    photos: photoNames.map(name => `/api/tours/photo?name=${encodeURIComponent(name)}`),
    reservationLevel: hints.reservationLevel,
    costLevel: hints.costLevel,
    reviews: normalizeReviews(place.reviews),
  };
}

/**
 * @swagger
 * /api/tours/search:
 *   get:
 *     tags: [투어티켓]
 *     summary: 해외 관광명소 검색
 *     description: Google Places API (New)의 Text Search로 관광명소를 조회하고 예약 권장/입장료 가능성 힌트를 반환합니다.
 *     parameters:
 *       - in: query
 *         name: query
 *         schema: { type: string }
 *         example: Osaka attractions
 *       - in: query
 *         name: pageToken
 *         schema: { type: string }
 *         description: 다음 페이지 조회용 토큰입니다. 이전 응답의 nextPageToken 값을 전달합니다.
 *     responses:
 *       200:
 *         description: 관광명소 목록과 다음 페이지 토큰
 *       500:
 *         $ref: '#/components/responses/Error'
 */
router.get('/tours/search', async (req, res, next) => {
  try {
    const key = requireGoogleKey();
    const query = String(req.query.query || 'Tokyo tourist attractions').trim();
    const pageToken = String(req.query.pageToken || '').trim();
    const textQuery = /tour|attraction|landmark|museum|aquarium/i.test(query)
      ? query
      : `${query} tourist attractions`;

    const body = {
      textQuery,
      languageCode: 'ko',
      pageSize: 12,
    };

    if (pageToken) body.pageToken = pageToken;

    const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': [
          'nextPageToken',
          'places.id',
          'places.displayName',
          'places.formattedAddress',
          'places.rating',
          'places.userRatingCount',
          'places.types',
          'places.photos',
          'places.websiteUri',
          'places.googleMapsUri',
          'places.location',
          'places.regularOpeningHours',
          'places.editorialSummary',
          'places.internationalPhoneNumber',
          'places.nationalPhoneNumber',
        ].join(','),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Google Places ${response.status}: ${text}`);
    }

    const json = await response.json();
    const tours = (json.places || []).map(normalizePlace);
    res.json({ query, tours, nextPageToken: json.nextPageToken || null });
  } catch (err) {
    next(err);
  }
});

router.get('/tours/photo', async (req, res, next) => {
  try {
    const key = requireGoogleKey();
    const name = String(req.query.name || '').trim();
    if (!name.startsWith('places/')) {
      const err = new Error('사진 리소스 이름이 필요합니다.');
      err.status = 400;
      throw err;
    }

    const url = `https://places.googleapis.com/v1/${encodeURI(name)}/media?maxWidthPx=800&skipHttpRedirect=true&key=${encodeURIComponent(key)}`;
    const response = await fetch(url);
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Google Place Photo ${response.status}: ${text}`);
    }

    const json = await response.json();
    res.redirect(json.photoUri);
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/tours/{placeId}:
 *   get:
 *     tags: [투어티켓]
 *     summary: 관광명소 상세 조회
 *     description: Google Places API (New)의 Place Details로 명소 상세 정보를 조회합니다.
 *     parameters:
 *       - in: path
 *         name: placeId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: 관광명소 상세 정보
 *       500:
 *         $ref: '#/components/responses/Error'
 */
router.get('/tours/:placeId', async (req, res, next) => {
  try {
    const key = requireGoogleKey();
    const placeId = String(req.params.placeId || '').trim();
    if (!placeId) {
      const err = new Error('placeId가 필요합니다.');
      err.status = 400;
      throw err;
    }

    const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=ko`, {
      headers: {
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': [
          'id',
          'displayName',
          'formattedAddress',
          'rating',
          'userRatingCount',
          'types',
          'photos',
          'websiteUri',
          'googleMapsUri',
          'location',
          'regularOpeningHours',
          'editorialSummary',
          'reviews',
          'internationalPhoneNumber',
          'nationalPhoneNumber',
        ].join(','),
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Google Place Details ${response.status}: ${text}`);
    }

    const place = await response.json();
    res.json(normalizePlace(place));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
