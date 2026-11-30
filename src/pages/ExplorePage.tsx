import { useEffect, useRef, useState } from 'react'
import SearchLocationDialog from '../components/SearchLocationDialog'
import { asset, findPlaces, places, resolveSearchArea, isLaptopQuery, isGroupDinnerQuery, laptopDemoPrompt, groupDinnerDemoPrompt, sponsoredPlaceIds } from '../mocks/data'
import type { Collection, CommunityPost, Place } from '../mocks/data'
import Icon from '../components/Icon'
import PlaceCard from '../components/PlaceCard'
import FolderDisclosure from '../components/FolderDisclosure'
import { sortPlaces } from '../lib/placeSort'
import type { PlaceSort } from '../lib/placeSort'

const categories = [
  { label: '전체', icon: 'grid' },
  { label: '카페', icon: 'coffee' },
  { label: '음식점', icon: 'utensils' },
  { label: '공원', icon: 'tree' },
  { label: '베이커리', icon: 'bread' },
  { label: '전시 공간', icon: 'image' },
]
const sponsoredLimit = 3
const placesPerPage = 9
const suggestedPrompts = [groupDinnerDemoPrompt, laptopDemoPrompt, '서울숲에서 가볍게 산책하기 좋은 곳']

type Props = {
  curationPosts: CommunityPost[]
  query: string; onQuery: (value: string) => void; savedIds: string[]
  onOpen: (place: Place) => void
  collections: Collection[]
}
export default function ExplorePage({ curationPosts, query, onQuery, savedIds, onOpen, collections }: Props) {
  const [category, setCategory] = useState('전체')
  const [area, setArea] = useState('전체 지역')
  const [sort, setSort] = useState<PlaceSort>('default')
  const [nearbyArea, setNearbyArea] = useState('')
  const [searched, setSearched] = useState(false)
  const [areaDialog, setAreaDialog] = useState<'search' | 'nearby' | null>(null)
  const [showAdInfo, setShowAdInfo] = useState(false)
  const searchArea = resolveSearchArea(query, area)
  const [submitted, setSubmitted] = useState({ query: '', area: '전체 지역' })
  const [loading, setLoading] = useState(false)
  const [visibleCount, setVisibleCount] = useState(placesPerPage)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const loadMoreRef = useRef<HTMLButtonElement>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const appliedArea = resolveSearchArea(submitted.query, submitted.area)
  const results = findPlaces(submitted.query, category, submitted.area)
  const sponsoredResults = sponsoredPlaceIds.flatMap(id => results.filter(place => place.id === id)).slice(0, sponsoredLimit)
  const regularResults = sortPlaces(results.filter(place => !sponsoredResults.includes(place)), sort, curationPosts, nearbyArea)
  const inlineAd = sponsoredResults.length === 1 && regularResults.length > 0
  // Six cards complete rows in both the two- and three-column layouts.
  const adPosition = inlineAd
    ? Math.floor(regularResults.length / 12) * 6 + 1
    : sponsoredResults.length ? Math.ceil(regularResults.length / 2) : regularResults.length
  const visibleSponsored = sponsoredResults.slice(0, Math.max(0, visibleCount - adPosition))
  const visibleRegular = regularResults.slice(0, visibleCount - visibleSponsored.length)
  const hasMore = visibleCount < results.length
  useEffect(() => {
    const trigger = loadMoreRef.current
    if (loading || !hasMore || !trigger || typeof IntersectionObserver === 'undefined') return
    let active = true
    const observer = new IntersectionObserver(([entry]) => {
      if (!active || !entry?.isIntersecting) return
      active = false
      observer.disconnect()
      setVisibleCount(current => current === visibleCount ? current + placesPerPage : current)
    }, { rootMargin: '0px 0px 240px' })
    observer.observe(trigger)
    return () => { active = false; observer.disconnect() }
  }, [category, submitted, sort, nearbyArea, loading, hasMore, visibleCount])

  const selectSort = (next: PlaceSort) => {
    if (next === 'nearby' && !nearbyArea) {
      const referenceArea = appliedArea === '전체 지역' ? area : appliedArea
      if (referenceArea === '전체 지역') {
        setAreaDialog('nearby')
        return
      }
      setNearbyArea(referenceArea)
    }
    setSort(next)
    setVisibleCount(placesPerPage)
  }

  const selectArea = (nextArea: string) => {
    if (areaDialog === 'nearby') {
      setNearbyArea(nextArea)
      setSort('nearby')
      setVisibleCount(placesPerPage)
    } else {
      setArea(nextArea)
    }
    setAreaDialog(null)
  }

  const submitSearch = () => {
    if (timer.current) clearTimeout(timer.current)
    const next = { query: query.trim(), area }
    setLoading(true)
    timer.current = setTimeout(() => { setSubmitted(next); setSearched(true); setVisibleCount(placesPerPage); setLoading(false) }, 1000)
  }
  const text = submitted.query.toLowerCase()
  const laptopCriteria = ['노트북 작업 공간', ...['콘센트', '좌석'].filter(word => text.includes(word))].join(' · ')
  const condition = isGroupDinnerQuery(text) ? '회식 · 단체 · 주차 안내 후보' : isLaptopQuery(text) ? laptopCriteria : text.includes('피크닉') || text.includes('산책') ? '피크닉·산책 태그 중 하나' : text.includes('전시') ? '전시 공간' : text.includes('베이커리') ? '베이커리' : text.includes('카페') ? '카페' : text.includes('공원') ? '공원' : /음식점|맛집|식당/.test(text) ? '음식점' : resolveSearchArea(text) !== '전체 지역' ? '지역 일치' : text ? '입력 문구 일치' : '전체 장소'
  const renderPlaceCard = (place: Place, sponsored = false) => <PlaceCard key={place.id} place={place} curationPosts={curationPosts} saved={savedIds.includes(place.id)} sponsored={sponsored} onOpen={onOpen} />
  return (
    <div className="explore-page">
      <section className="discovery-hero hero" data-enter aria-label="장소 검색">
        <div className="hero-copy"><span className="ai-label"><Icon name="spark" size={16} /> 장소 검색</span><h1>취향에 맞는 <br />장소 찾기</h1><p>원하는 분위기나 함께 갈 사람을 입력해 보세요.</p>
          <div className="suggestions discovery-suggestions" role="group" aria-label="추천 검색어">
            {suggestedPrompts.map(prompt => <button type="button" key={prompt} onClick={() => onQuery(prompt)}>{prompt}<Icon name="arrow" size={14} /></button>)}
          </div>
          <form onSubmit={e => { e.preventDefault(); submitSearch() }}><label className="search-field-label" htmlFor="discovery-query">찾고 싶은 장소</label><div className="hero-search"><Icon name="search" size={21} /><input id="discovery-query" placeholder="지역과 원하는 분위기를 입력해 보세요" value={query} onChange={e => onQuery(e.target.value)} /><button className="btn" aria-label={loading ? "장소 검색 중" : "장소 검색"} disabled={loading} type="submit"><kbd aria-hidden="true">↵</kbd></button></div></form>
          <div className="search-location-context"><button onClick={() => setAreaDialog('search')} aria-haspopup="dialog" aria-label="검색 지역 변경"><Icon name="pin" size={15} />{searchArea === '전체 지역' ? '지역 지정' : searchArea}<Icon name="down" size={14} /></button><span>{searchArea === '전체 지역' ? '지역을 입력하거나 전체 지역에서 찾아보세요.' : `검색 기준 · ${searchArea} 주변`}</span></div>
        </div>
        <button className="featured-place m-zoom" onClick={() => onOpen(places[0])} aria-label={`${places[0].name} 통합페이지 열기`}><img src={asset(places[0].image)} alt={places[0].name} width="600" height="400" fetchPriority="high" /><span className="featured-place-info"><span><span className="featured-kicker">잠시 집중하고 싶은 날</span><strong>{places[0].name}</strong><span><Icon name="pin" size={14} />{places[0].neighborhood}</span></span><span className="featured-arrow"><Icon name="arrow" size={22} /></span></span></button>
      </section>
      <section className="discovery-results" aria-labelledby="results-title">
        <div className="section-heading"><div><h2 id="results-title">{searched ? '검색한 장소' : '발견하기 좋은 장소'}</h2><p>{searched ? '마음에 드는 장소를 눌러 자세히 살펴보세요.' : '카페부터 전시 공간까지, 가보고 싶은 곳을 찾아보세요.'}</p></div><span className="sort-label">{appliedArea}<Icon name="pin" size={15} /></span></div>
        {searched && !loading && <section className="search-criteria" aria-label="추천 기준"><h3>추천 기준</h3><ol><li><span>지역 조건</span><strong>{appliedArea}</strong></li><li><span>일치 태그·키워드</span><strong>{condition}{category !== '전체' ? ' · ' + category : ''}</strong></li></ol><p>{isGroupDinnerQuery(text) ? '강남역 주변에서 룸·단체석이나 주차 안내가 소개된 곳을 모았어요. 소개 기준이라 방문 전 매장에 다시 확인해 주세요.' : isLaptopQuery(text) ? '지역과 커뮤니티에 남긴 작업 공간 이야기를 함께 살펴봤어요.' : '등록된 장소의 지역과 태그·키워드를 기준으로 찾았어요.'}</p></section>}
        <div className="discovery-controls">
          <div className="category-row" role="group" aria-label="장소 카테고리">
            {categories.map(({ label, icon }) => <button type="button" key={label} className={category === label ? 'active' : ''} onClick={() => { if (label !== category) { setCategory(label); setVisibleCount(placesPerPage) } }} aria-pressed={category === label}><Icon name={icon} size={16} />{label}</button>)}
          </div>
          <div className="discovery-sort">
            {sort === 'nearby' && <button type="button" className="text-button" aria-haspopup="dialog" onClick={() => setAreaDialog('nearby')}><Icon name="pin" size={15} />{nearbyArea} 기준<Icon name="down" size={14} /></button>}
            <label className="visually-hidden" htmlFor="place-sort">장소 정렬</label>
            <select id="place-sort" value={sort} onChange={event => selectSort(event.target.value as PlaceSort)}>
              <option value="default">기본순</option>
              <option value="rating">평점순</option>
              <option value="stories">이야기순</option>
              <option value="nearby">가까운순</option>
            </select>
          </div>
        </div>
        {loading ? <div className="empty-state" role="status"><Icon name="search" size={36} /><h3>장소를 찾고 있어요</h3><p>지역과 키워드를 확인하고 있어요.</p></div> : results.length ? <div className="place-grid">
          {visibleRegular.slice(0, adPosition).map(place => renderPlaceCard(place))}
          {visibleSponsored.length > 0 && (
            <section className={inlineAd ? 'sponsored-places sponsored-places-inline' : 'sponsored-places'} aria-labelledby="sponsored-places-title">
              <header className="sponsored-heading">
                <h3 id="sponsored-places-title">광고</h3>
                <button type="button" className="sponsored-info-button" aria-label="광고 영역 안내" aria-expanded={showAdInfo} aria-controls="sponsored-places-info" onClick={() => setShowAdInfo(open => !open)}><Icon name="info" size={16} /></button>
              </header>
              <p className="sponsored-info" id="sponsored-places-info" hidden={!showAdInfo}>이 영역에는 광고 서비스를 구매한 매장 중 현재 검색 조건에 맞는 곳을 최대 {sponsoredLimit}곳까지 보여드려요.</p>
              <div className="sponsored-list">{visibleSponsored.map(place => renderPlaceCard(place, true))}</div>
            </section>
          )}
          {visibleRegular.slice(adPosition).map(place => renderPlaceCard(place))}
        </div> : <div className="empty-state"><Icon name="search" size={36} /><h3>조건에 맞는 장소가 없어요</h3><p>다른 키워드나 지역으로 다시 찾아보세요.</p><button className="btn button secondary" onClick={() => { onQuery(''); setArea('전체 지역'); setCategory('전체'); setSearched(false); setSubmitted({ query: '', area: '전체 지역' }); setVisibleCount(placesPerPage) }}>전체 장소 보기</button></div>}
        {!loading && hasMore && <button type="button" ref={loadMoreRef} className="btn button secondary load-more-places" onClick={() => setVisibleCount(current => current === visibleCount ? current + placesPerPage : current)}>장소 더 보기</button>}
      </section>
      <section className="collection-section"><div className="section-heading"><div><h2>내가 모아둔 장소</h2><p>폴더별로 저장한 장소를 확인하세요.</p></div><a className="text-button m-link" href="#/lists">내 리스트 <Icon name="arrow" size={15} /></a></div><div className="collection-grid folder-disclosure-grid">{collections.slice(0, 3).map(folder => <FolderDisclosure key={folder.id} folder={folder} onOpenPlace={onOpen} />)}</div></section>
      {areaDialog && <SearchLocationDialog forDistance={areaDialog === 'nearby'} selectedArea={areaDialog === 'nearby' ? nearbyArea : searchArea} onSelect={selectArea} onClose={() => setAreaDialog(null)} />}
    </div>
  )
}
