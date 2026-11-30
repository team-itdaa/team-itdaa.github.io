import { getPlaceCommunity } from '../mocks/data'
import type { CommunityPost, Place } from '../mocks/data'
import { areaCoordinates, placeCoordinates } from '../mocks/place-coordinates'
import type { Coordinates } from '../mocks/place-coordinates'

export type PlaceSort = 'default' | 'rating' | 'stories' | 'nearby'

function distanceScore(place: Place, origin: Coordinates) {
  const coordinates = placeCoordinates[place.id] ?? areaCoordinates[place.neighborhood.replace(/^서울 /, '')]
  if (!coordinates) return -Infinity
  // Scale longitude at the origin latitude for comparisons within Seoul.
  const latitude = coordinates[0] - origin[0]
  const longitude = (coordinates[1] - origin[1]) * Math.cos(origin[0] * Math.PI / 180)
  return -(latitude ** 2 + longitude ** 2)
}

export function sortPlaces(places: Place[], sort: PlaceSort, posts: CommunityPost[], area: string) {
  const origin = areaCoordinates[area]
  if (sort === 'default' || (sort === 'nearby' && !origin)) return places
  return places.map(place => {
    if (sort === 'nearby' && origin) return { place, score: distanceScore(place, origin) }
    const community = getPlaceCommunity(place.id, posts)
    return { place, score: sort === 'stories' ? community.reviewCount : Number(community.rating) || 0 }
  })
    .sort((first, second) => first.score === second.score ? 0 : second.score - first.score)
    .map(({ place }) => place)
}
