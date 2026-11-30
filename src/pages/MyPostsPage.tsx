import Icon from '../components/Icon'
import TextPreview from '../components/TextPreview'
import type { CommunityPost } from '../mocks/data'

export default function MyPostsPage({ posts }: { posts: CommunityPost[] }) {
  const sortedPosts = [...posts].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))

  return <div>
    <div className="page-heading"><div><h1>작성한 글</h1><p>내 큐레이션 글 {posts.length}개</p></div></div>
    {sortedPosts.length ? <div className="search-post-list">
      {sortedPosts.map(post => <a className="search-post-card panel" key={post.id} href={`#/post/${post.id}`}>
        <div className="search-post-meta"><time dateTime={post.publishedAt}>{post.publishedAt.slice(0, 10).replaceAll('-', '.')}</time><Icon name="chevron" size={18} /></div>
        <h3>{post.title}</h3>
        <TextPreview className="search-post-snippet" text={post.body[0] ?? ''} hasMore={post.body.length > 1} />
      </a>)}
    </div> : <section className="panel empty-state">
      <Icon name="edit" size={36} /><h3>아직 작성한 큐레이션 글이 없어요</h3>
    </section>}
  </div>
}
