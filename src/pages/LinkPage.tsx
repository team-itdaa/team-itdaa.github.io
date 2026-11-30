import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { mapApps, places } from '../mocks/data'
import type { MapApp, Place } from '../mocks/data'
import Icon from '../components/Icon'
import MapBrand from '../components/MapBrand'
import { resolvePlaceInput, webMapUrl } from '../lib/mapLinks'

type Props = {
  recent: string[]
  defaultMap: MapApp
  shareUrl: (id: string) => string
  onGenerate: (place: Place) => void
  onOpenPlace: (place: Place) => void
  onPreview: (place: Place) => void
  onCopy: (place: Place) => void
}

export default function LinkPage({ recent, defaultMap, shareUrl, onGenerate, onOpenPlace, onPreview, onCopy }: Props) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<Place | null>(null)
  const [error, setError] = useState('')
  const [mapOverride, setMapOverride] = useState<MapApp>()
  const [mapQuery, setMapQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const map = mapOverride ?? defaultMap

  const edit = (value: string) => {
    setInput(value)
    setResult(null)
    setError('')
  }

  const paste = async () => {
    try {
      const value = (await navigator.clipboard.readText()).trim()
      if (value) edit(value)
      else setError('클립보드가 비어 있어요. 지도에서 장소 링크를 복사해 주세요.')
    } catch {
      setError('클립보드를 읽을 수 없어요. 입력란에 직접 붙여넣어 주세요.')
    } finally {
      inputRef.current?.focus()
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const resolution = resolvePlaceInput(input, places)
    if ('error' in resolution) {
      setError(resolution.error)
      return
    }
    setError('')
    setResult(resolution.place)
    onGenerate(resolution.place)
  }

  const searchMap = (event: FormEvent) => {
    event.preventDefault()
    const query = mapQuery.trim()
    if (query) window.open(webMapUrl(map, query), '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="link-page">
      <div className="page-heading hero" data-enter>
        <div><h1>통합 링크 만들기</h1><p>지도에서 복사한 장소 링크를 하나의 스내핀 링크로 공유하세요.</p></div>
        <span className="page-symbol"><Icon name="link" size={28} /></span>
      </div>
      <section className="panel link-form">
        <form onSubmit={submit}>
          <label htmlFor="place-link">지도 링크</label>
          <div className="link-input-row">
            <div className={`field-with-icon ${error ? 'invalid' : ''}`}>
              <Icon name="link" size={18} />
              <input ref={inputRef} id="place-link" value={input} onChange={event => edit(event.target.value)}
                placeholder="지도에서 복사한 장소 링크" aria-invalid={!!error} aria-describedby={error ? 'link-error' : undefined} />
            </div>
            <button type="button" className="btn button secondary" onClick={paste}><Icon name="copy" size={16} />붙여넣기</button>
          </div>
          {error && <p className="error" id="link-error" role="alert">{error}</p>}
          <button className="btn button primary" type="submit"><Icon name="link" size={17} />통합 링크 만들기</button>
        </form>
        {result && <div className="link-result">
          <p role="status"><Icon name="check" size={17} /> 통합 링크가 준비됐어요.</p>
          <h3>{result.name}</h3>
          <input aria-label="통합 링크" readOnly value={shareUrl(result.id)} onFocus={event => event.target.select()} />
          <div className="button-row">
            <button className="btn button primary" onClick={() => onCopy(result)}><Icon name="copy" size={16} />링크 복사</button>
            <button className="btn button secondary" onClick={() => onPreview(result)}>받는 사람 화면 보기</button>
            <button className="btn button secondary" onClick={() => onOpenPlace(result)}>통합페이지 열기</button>
          </div>
        </div>}
        <form className="link-map-search" onSubmit={searchMap}>
          <label htmlFor="link-map-query">지도에서 장소 찾기</label>
          <div className="link-map-row">
            <div className="link-map-options" role="group" aria-label="검색할 지도">
              {mapApps.map(app => (
                <button key={app.id} type="button" aria-label={app.name} title={app.name}
                  aria-pressed={map === app.id} onClick={() => setMapOverride(app.id)}>
                  <MapBrand app={app.id} />
                </button>
              ))}
            </div>
            <input id="link-map-query" type="search" placeholder="장소 이름 또는 주소" value={mapQuery} onChange={event => setMapQuery(event.target.value)} required />
            <button className="btn button secondary" type="submit" disabled={!mapQuery.trim()}><Icon name="search" size={16} />지도에서 검색</button>
          </div>
          <p className="field-help">지도가 새 탭에서 열려요. 장소를 찾은 뒤 공유 링크를 복사해 주세요.</p>
        </form>
      </section>
      <section className="panel recent-links">
        <div className="section-heading"><h2>최근 만든 링크 <span className="count">{recent.length}</span></h2></div>
        {recent.map(id => {
          const place = places.find(item => item.id === id)
          if (!place) return null
          const url = shareUrl(id)
          return <div className="recent-row recent-link-row" key={id}>
            <a className="recent-link-place" href={`#/place/${place.id}`} aria-label={`${place.name} 통합페이지 열기`}
                onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  onOpenPlace(place)
                }}>
              <span><strong>{place.name}</strong><span className="recent-link-address">{url}</span></span>
              <Icon name="chevron" size={16} />
            </a>
            <button className="icon-button" aria-label={`${place.name} 링크 복사`} onClick={() => onCopy(place)}><Icon name="copy" size={17} /></button>
          </div>
        })}
      </section>
    </div>
  )
}
