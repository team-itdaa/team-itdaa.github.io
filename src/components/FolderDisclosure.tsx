import { places } from '../mocks/data'
import type { Collection, Place } from '../mocks/data'
import Icon from './Icon'

type Props = { folder: Collection; onOpenPlace: (place: Place) => void; compact?: boolean }

export default function FolderDisclosure({ folder, onOpenPlace, compact = false }: Props) {
  const savedPlaces = folder.placeIds.flatMap(id => {
    const place = places.find(item => item.id === id)
    return place ? [place] : []
  })

  return <details className={compact ? 'folder-disclosure compact' : 'folder-disclosure panel'}>
    <summary>
      <span className="folder-disclosure-icon"><Icon name="folder" size={compact ? 16 : 22} /></span>
      <strong>{folder.name}</strong>
      <span className="folder-disclosure-chevron"><Icon name="chevron" size={16} /></span>
    </summary>
    {savedPlaces.length ? <ul>{savedPlaces.map(place => <li key={place.id}>
      <button type="button" onClick={() => onOpenPlace(place)}>{place.name}<Icon name="arrow" size={14} /></button>
    </li>)}</ul> : <p>저장한 장소가 없어요.</p>}
  </details>
}
