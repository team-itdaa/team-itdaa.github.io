import PlacePhotoGallery from '../components/PlacePhotoGallery'
import TextPreview from '../components/TextPreview'
import { useState } from 'react'
import SavePlaceDialog from '../components/SavePlaceDialog'
import MemoEditDialog from '../components/MemoEditDialog'
import { asset, mapApps, places, getPlaceCommunity } from '../mocks/data'
import type { Collection, CommunityPost, MapApp, Place } from '../mocks/data'
import Icon from '../components/Icon'
import MockMap from '../components/MockMap'
import MapBrand from '../components/MapBrand'

type Props = { curationPosts: CommunityPost[]; memos: Record<string, string>; publicMemos: Record<string, boolean>; onMemo: (id: string, text: string) => void; onVisibility: (id: string, visible: boolean) => void; place?: Place; collection?: Collection; isShared?: boolean; collections: Collection[]; mapApp: MapApp; onMap: (app: MapApp) => void; onSave: (id: string, folderIds: string[], newFolderName?: string, coverImage?: string) => void; onCopy: (place: Place) => void; onOpenMap: (place: Place) => void; onBack: () => void }
export default function SharePage({ curationPosts, place, collection, isShared = true, collections, mapApp, onMap, onSave, onCopy, onOpenMap, onBack, memos, publicMemos, onMemo, onVisibility }: Props) {
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const savedFolders = collections.filter(folder => place && folder.placeIds.includes(place.id))
  const folderNames = savedFolders.map(folder => folder.name).join(' · ')
  const saved = savedFolders.length > 0
  if (!place) return <div className="panel empty-state"><Icon name="link" size={40} /><h1>장소를 찾을 수 없어요</h1><p>링크를 확인하거나 장소를 다시 검색해 주세요.</p><button className="btn button primary" onClick={onBack}>{isShared ? '통합 링크 만들기' : '장소 둘러보기'}</button></div>
  const community = getPlaceCommunity(place.id, curationPosts)
  return (
    <div className="share-page"><div className="page-heading hero" data-enter><div><button className="back-link" onClick={onBack}><Icon name="chevron" size={16} />{isShared ? '통합 링크' : '장소 둘러보기'}</button><h1>{collection ? collection.name : place.name}</h1><p>{collection ? `함께 가고 싶은 ${collection.placeIds.length}개의 장소` : `${place.neighborhood} · ${place.category}`}</p></div><span className="shared-label"><Icon name="link" size={15} />{isShared ? '공유받은 장소' : '장소 통합페이지'}</span></div>
      <section className="panel share-card">
        <PlacePhotoGallery key={place.id} place={place} />
        <div className="share-details">
          <div className="place-meta"><span>{place.neighborhood}</span>{community.reviewCount > 0 && <span>★ {community.rating}</span>}</div>
          <h2>{place.name}</h2>
          <p className="share-description">{place.description}</p>
          <div className="address-row"><Icon name="pin" size={16} />{place.address}</div>
          <div className="address-row"><Icon name="clock" size={16} />{place.hours}</div>
          <div className="saved-tags">{place.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <div className="map-picker">
            <h3>어떤 지도로 열까요?</h3>
            <p>가장 익숙한 지도 앱에서 확인하세요.</p>
            <div className="map-choice-row">{mapApps.map(app => (
              <button key={app.id} onClick={() => onMap(app.id)} className={app.id === mapApp ? 'selected' : ''} aria-pressed={app.id === mapApp}>
                <MapBrand app={app.id} /><span>{app.name}</span>{app.id === mapApp && <Icon name="check" size={13} />}
              </button>
            ))}</div>
            <button className="btn button primary full" onClick={() => onOpenMap(place)}>
              {mapApps.find(app => app.id === mapApp)!.name}에서 열기<Icon name="arrow" size={16} />
            </button>
          </div>
          <div className="share-actions">
            <button onClick={() => setSaving(true)} aria-haspopup="dialog"
              aria-label={saved ? `저장 폴더 변경: ${folderNames}` : undefined}>
              <Icon name="bookmark" size={16} filled={saved} />
              <span>{saved ? folderNames : '내 리스트에 저장'}</span>
              {saved && <Icon name="down" size={14} />}
            </button>
            <button onClick={() => onCopy(place)}><Icon name="copy" size={16} />링크 복사</button>
          </div>
        </div>
      </section>
      {collection ? <section className="panel shared-list"><h2>함께 담긴 장소</h2>{collection.placeIds.map(id => { const p = places.find(p => p.id === id)!; return <div className="recent-row" key={id}><img src={asset(p.image)} alt="" /><div className="recent-title"><strong>{p.name}</strong><span>{p.neighborhood} · {p.category}</span></div><button className="btn button secondary" onClick={() => onOpenMap(p)}>지도로 보기<Icon name="arrow" size={15} /></button></div> })}</section> : <section className="panel location-panel"><div className="section-heading"><h2>찾아가는 길</h2><span className="muted small">{place.address}</span></div><MockMap name={place.name} area={place.neighborhood} /></section>}
      <section className="panel memo-panel"><div className="section-heading"><h2>나의 메모</h2><button className="btn button secondary" onClick={() => setEditing(true)} aria-haspopup="dialog"><Icon name="edit" size={16} />편집</button></div><span className="saved-memo-label"><Icon name={publicMemos[place.id] ? 'eye' : 'eye-off'} size={16} />{publicMemos[place.id] ? '공개 메모' : '나만 보는 메모'}</span><p className="memo-display">{memos[place.id] || '다음에 방문할 때 기억하고 싶은 내용을 남겨보세요.'}</p></section>
      <section className="panel community-panel"><div className="section-heading"><h2>커뮤니티 이야기 <span className="count">{community.reviewCount + (publicMemos[place.id] && memos[place.id]?.trim() ? 1 : 0)}</span></h2><span className="muted small">공감순</span></div>{community.posts.length === 0 && !(publicMemos[place.id] && memos[place.id]?.trim()) && <p className="muted small">아직 남겨진 이야기가 없어요.</p>}{[...community.posts].sort((a, b) => b.likes - a.likes).map((post, index) => <a className="community-comment community-post-link" key={post.id} href={`#/post/${post.id}`}><div className="community-comment-heading"><strong>{post.author}</strong><span className="comment-rating">★ {post.rating.toFixed(1)}</span></div>{index === 0 && <span className="top-comment-label">공감이 가장 많은 이야기</span>}<h3>{post.title}</h3><TextPreview text={post.body[0]} hasMore={post.body.length > 1} /><div className="community-post-footer"><span className="comment-likes"><Icon name="heart" size={15} />{post.likes}명이 공감</span></div></a>)}
      {publicMemos[place.id] === true && memos[place.id]?.trim() && <article className="community-comment own-comment"><strong>나의 공개 메모</strong><p className="memo-display">{memos[place.id]}</p><div className="community-post-footer"><button className="text-button" onClick={() => setEditing(true)}>메모 편집</button><a className="text-button" href={`#/post/memo-${place.id}`}>게시글 읽기<Icon name="chevron" size={16} /></a></div></article>}</section>
      {editing && <MemoEditDialog placeName={place.name} memo={memos[place.id] || ''} isPublic={publicMemos[place.id] || false} onClose={() => setEditing(false)} onSave={(memo, visible) => { onMemo(place.id, memo); onVisibility(place.id, visible); setEditing(false) }} />}
      {saving && <SavePlaceDialog place={place} collections={collections} onClose={() => setSaving(false)} onConfirm={(folderIds, newFolderName, coverImage) => { onSave(place.id, folderIds, newFolderName, coverImage); setSaving(false) }} />}
    </div>
  )
}
