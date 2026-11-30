import PlaceCategoryBadge from './PlaceCategoryBadge'
import TextPreview from './TextPreview'
import { asset, getPlaceCommunity } from '../mocks/data'
import type { CommunityPost, Place } from '../mocks/data'
import Icon from './Icon'

type Props = { place: Place; curationPosts: CommunityPost[]; saved: boolean; sponsored?: boolean; onOpen: (place: Place) => void }
export default function PlaceCard({ place, curationPosts, saved, sponsored = false, onOpen }: Props) {
  const community = getPlaceCommunity(place.id, curationPosts)
  const featured = community.representative
  return <a className="place-card card" href={`#/place/${place.id}`} aria-label={`${sponsored ? '광고, ' : ''}${place.name} 장소 페이지 보기, 큐레이션 글 ${community.posts.length}개`} onClick={event => { if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onOpen(place) }}>
    <div className="place-photo">
      <div className="photo-open m-zoom"><img src={asset(place.image)} alt={`${place.name} 공간과 분위기`} loading="lazy" width="600" height="400" /></div>
      <PlaceCategoryBadge category={place.category} />
      {saved && <span className="saved-place-badge"><Icon name="bookmark" size={15} filled />저장됨</span>}
    </div>
    <div className="place-content">
      <div className="place-meta"><span>{place.neighborhood}</span><span><Icon name="star" size={13} filled /> {community.reviewCount ? community.rating : '평점 미제공'}</span></div>
      <h3 className="place-title">{place.name}<Icon name="chevron" size={16} /></h3>
      <p>{place.description.split('.')[0]}.</p>
      {featured && (<div className="card-community-preview">
        <span className="community-preview-label">공감이 많은 이야기</span>
        <TextPreview text={`“${featured.text}”`} hasMore />
        <span className="community-preview-footer"><span>{featured.author}</span><span><Icon name="heart" size={14} /> {featured.likes}</span></span>
      </div>)}
      <div className="place-bottom">
        <span className="place-tag">{place.tags[0]}</span>
        <span className="place-card-meta">
          <span><Icon name="pin" size={12} /> {place.distance}</span>
          <span className="place-story-count" title="큐레이션 글">
            <Icon name="message" size={16} />{community.posts.length}
          </span>
        </span>
      </div>
    </div>
  </a>
}
