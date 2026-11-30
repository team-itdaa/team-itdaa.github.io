import { useRef, useState } from 'react'
import { asset } from '../mocks/data'
import type { Place } from '../mocks/data'
import { postPhotos } from '../mocks/post-photos'
import Icon from './Icon'
import PlaceCategoryBadge from './PlaceCategoryBadge'

export default function PlacePhotoGallery({ place }: { place: Place }) {
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const photos = [
    { image: place.image, alt: `${place.name} 사진` },
    ...(postPhotos[place.id] ?? []).filter(photo => photo.image !== place.image),
  ]
  const photo = photos[index]
  const move = (offset: number) => setIndex(current => (current + offset + photos.length) % photos.length)
  const controls = photos.length > 1 && <>
    <button type="button" className="gallery-control gallery-prev" aria-label="이전 사진" onClick={() => move(-1)}>
      <Icon name="chevron" size={20} />
    </button>
    <button type="button" className="gallery-control gallery-next" aria-label="다음 사진" onClick={() => move(1)}>
      <Icon name="chevron" size={20} />
    </button>
    <span className="gallery-position" aria-live="polite">{index + 1} / {photos.length}</span>
  </>

  return <div className="photo-gallery">
    <div className="share-photo">
      <button type="button" className="gallery-photo-trigger" aria-label={`사진 크게 보기: ${photo.alt}`} aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <img src={asset(photo.image)} alt={photo.alt} />
      </button>
      <PlaceCategoryBadge category={place.category} />
      {controls}
    </div>
    <dialog ref={dialog} className="gallery-dialog" aria-label={`${place.name} 사진 보기`}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
      onKeyDown={event => {
        if (photos.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }}>
      <div className="gallery-dialog-content">
        <img src={asset(photo.image)} alt={photo.alt} />
        <button type="button" className="gallery-control gallery-close" aria-label="사진 닫기" autoFocus
          onClick={() => dialog.current?.close()}><Icon name="close" size={22} /></button>
        {controls}
      </div>
    </dialog>
  </div>
}
