import type { Place } from '../mocks/data'
import Icon from './Icon'

const categoryIcons: Record<Place['category'], string> = {
  음식점: 'utensils',
  카페: 'coffee',
  공원: 'tree',
  '전시 공간': 'image',
}

export default function PlaceCategoryBadge({ category }: { category: Place['category'] }) {
  return <span className="photo-label"><Icon name={categoryIcons[category]} size={14} />{category}</span>
}
