'use client';

import { useEffect, useRef, useState } from 'react';
import Breadcrumbs from '@/components/UI/breadcrumbs';
import styled from 'styled-components';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { CalendarOutlined, ClockCircleOutlined, PushpinOutlined } from '@ant-design/icons';
import AnimateSection from '@/components/blocks/animate-section';
import Container from '@/components/container';
import H1 from '@/components/UI/h1';
import { customTheme } from '@/styles/theme';
import { getImageObjectPosition } from '@/utils/imageFocal';
import { CMS_URL } from '@/constants';
const PUBLIC_CMS_URL = process.env.NEXT_PUBLIC_URL_CMS || CMS_URL || '';
import CmsService from '@/services/cms.service';

dayjs.locale('ru');

const BlogHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  margin-bottom: clamp(2rem, 3.5vw, 3rem);
`;

const TabsBar = styled.div`
  display: flex;
  flex-wrap: nowrap;
  gap: 1rem;
  overflow-x: auto;
  padding-inline: 1.5rem;
  margin-inline: -1.5rem;
  scroll-padding-inline: 1.5rem;
  padding-bottom: 0.6rem;
  margin-bottom: clamp(2.4rem, 4vw, 3.6rem);
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-wrap: wrap;
    overflow-x: visible;
    padding-inline: 0;
    margin-inline: 0;
  }
`;

const TabButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 4.2rem;
  padding: 0.9rem 2rem;
  border-radius: ${customTheme.radius.r20};
  border: 1px solid ${({ $active }) => ($active ? customTheme.color.primary : 'rgba(24, 34, 50, 0.12)')};
  background-color: ${({ $active }) => ($active ? customTheme.color.primary : customTheme.color.lightBlue)};
  color: ${({ $active }) => ($active ? customTheme.color.white : customTheme.color.primaryDark)};
  font-size: 1.4rem;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: background-color ${customTheme.transition.small}, color ${customTheme.transition.small}, border-color ${customTheme.transition.small};

  @media (hover: hover) {
    &:hover {
      background-color: ${customTheme.color.primary};
      border-color: ${customTheme.color.primary};
      color: ${customTheme.color.white};
    }
  }
`;

const PostsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    grid-template-columns: repeat(2, 1fr);
    gap: 2.4rem;
  }

  @media (min-width: ${customTheme.breakpoint.desktop}) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const PostCard = styled(Link)`
  display: flex;
  flex-direction: column;
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r20};
  overflow: hidden;
  border: 1px solid rgba(24, 34, 50, 0.08);
  transition: transform ${customTheme.transition.small}, box-shadow ${customTheme.transition.small};

  @media (hover: hover) {
    &:hover {
      transform: translateY(-0.4rem);
      box-shadow: 0 1.4rem 3.4rem rgba(24, 34, 50, 0.09);
    }
  }
`;

const CardCover = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  background-color: ${customTheme.color.lightBlue};
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const CoverFallback = styled.div`
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, ${customTheme.color.primaryDark} 0%, ${customTheme.color.primary} 100%);
  display: flex;
  align-items: flex-end;
  padding: 2rem;
  color: rgba(255, 255, 255, 0.85);
  font-family: ${customTheme.font.primary};
  font-size: 1.4rem;
`;

const BadgesOverlay = styled.div`
  position: absolute;
  top: 1.2rem;
  left: 1.2rem;
  right: 1.2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

const CategoryPill = styled.span`
  padding: 0.45rem 1.2rem;
  border-radius: ${customTheme.radius.r20};
  background-color: rgba(255, 255, 255, 0.94);
  color: ${customTheme.color.primaryDark};
  font-size: 1.2rem;
  font-weight: 600;
`;

const PinnedPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 1rem;
  border-radius: ${customTheme.radius.r20};
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  font-size: 1.15rem;
  font-weight: 600;
`;

const CardBody = styled.div`
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
`;

const CardMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1.2rem;
  font-size: 1.2rem;
  color: ${customTheme.color.grey};

  span {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
`;

const CardTitle = styled.h2`
  font-family: ${customTheme.font.primary};
  font-size: 1.75rem;
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
  line-height: 1.35;
  margin: 0;
`;

const CardExcerpt = styled.p`
  font-size: 1.4rem;
  color: ${customTheme.color.grey};
  line-height: 1.55;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ReadMore = styled.span`
  margin-top: auto;
  padding-top: 0.8rem;
  font-size: 1.35rem;
  font-weight: 600;
  color: ${customTheme.color.primary};
`;

const EmptyBox = styled.div`
  padding: clamp(3.2rem, 6vw, 5.6rem) 2rem;
  text-align: center;
  background-color: ${customTheme.color.lightBlue};
  border-radius: ${customTheme.radius.r25};
  border: 1px solid rgba(24, 34, 50, 0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;

  h2,
  h3 {
    font-family: ${customTheme.font.primary};
    font-size: clamp(1.8rem, 3vw, 2.6rem);
    font-weight: 600;
    color: ${customTheme.color.primaryDark};
    margin: 0;
  }

  p {
    font-size: 1.4rem;
    color: ${customTheme.color.grey};
    margin: 0;
  }
`;

const EmptyIllustration = styled.img`
  width: 100%;
  max-width: 44rem;
  height: auto;
  border-radius: ${customTheme.radius.r20};
  display: block;
`;

const LoadMoreWrap = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 3.2rem;
`;

const LoadMoreBtn = styled.button`
  min-height: 4.8rem;
  padding: 1.2rem 3rem;
  border-radius: ${customTheme.radius.r20};
  border: 1px solid ${customTheme.color.primary};
  background-color: ${customTheme.color.white};
  color: ${customTheme.color.primary};
  font-size: 1.45rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color ${customTheme.transition.small}, color ${customTheme.transition.small};

  &:hover:not(:disabled) {
    background-color: ${customTheme.color.primary};
    color: ${customTheme.color.white};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

function getMediaSrc(media) {
  if (!media?.url) return '';
  if (media.url.startsWith('http://') || media.url.startsWith('https://')) return media.url;
  return `${PUBLIC_CMS_URL}${media.url}`;
}

export default function Blog({ initialCategories = [], initialPosts = {}, initialCategory = 'all', breadcrumbs = [] }) {
  const router = useRouter();
  const tabsRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState(initialCategory || 'all');
  const [posts, setPosts] = useState(initialPosts?.docs || []);
  const [page, setPage] = useState(initialPosts?.page || 1);
  const [hasNextPage, setHasNextPage] = useState(Boolean(initialPosts?.hasNextPage));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const container = tabsRef.current;
    if (!container) return;
    const activeBtn = container.querySelector('[aria-selected="true"]');
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeCategory]);

  const handleCategoryChange = async (slug) => {
    if (slug === activeCategory) return;
    setActiveCategory(slug);
    setLoading(true);
    const nextUrl = slug === 'all' ? '/blog' : `/blog?category=${encodeURIComponent(slug)}`;
    router.replace(nextUrl, { scroll: false });

    try {
      const { data } = await CmsService.fetchBlogPosts({
        category: slug === 'all' ? undefined : slug,
        page: 1,
        limit: 12,
      });
      setPosts(data?.docs || []);
      setPage(data?.page || 1);
      setHasNextPage(Boolean(data?.hasNextPage));
    } catch {
      setPosts([]);
      setHasNextPage(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (!hasNextPage || loading) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const { data } = await CmsService.fetchBlogPosts({
        category: activeCategory === 'all' ? undefined : activeCategory,
        page: nextPage,
        limit: 12,
      });
      setPosts((prev) => [...prev, ...(data?.docs || [])]);
      setPage(data?.page || nextPage);
      setHasNextPage(Boolean(data?.hasNextPage));
    } finally {
      setLoading(false);
    }
  };

  const isCompletelyEmpty =
    (initialPosts?.totalDocs ?? 0) === 0 && activeCategory === 'all' && posts.length === 0;

  return (
    <AnimateSection className="blog ppt ppb">
      <Container>
        <Breadcrumbs items={breadcrumbs} />
        <BlogHeader>
          <H1>Блог клуба</H1>
        </BlogHeader>

        <TabsBar ref={tabsRef} role="tablist" aria-label="Тематики блога" data-lenis-prevent>
          <TabButton
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            $active={activeCategory === 'all'}
            onClick={() => handleCategoryChange('all')}
          >
            Все
          </TabButton>
          {initialCategories.map((cat) => (
            <TabButton
              key={cat.id || cat.slug}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.slug}
              $active={activeCategory === cat.slug}
              onClick={() => handleCategoryChange(cat.slug)}
            >
              {cat.title}
            </TabButton>
          ))}
        </TabsBar>

        {loading && posts.length === 0 ? (
          <EmptyBox>
            <h2>Загружаем статьи...</h2>
          </EmptyBox>
        ) : posts.length === 0 ? (
          <EmptyBox>
            <EmptyIllustration
              src="/images/blog-empty.svg"
              alt="Скоро наполним клубный блог"
              width={640}
              height={380}
            />
            <h2>{isCompletelyEmpty || (initialPosts?.totalDocs ?? 0) === 0 ? 'Скоро наполним клубный блог' : 'В этой тематике пока нет публикаций'}</h2>
            {!isCompletelyEmpty && (initialPosts?.totalDocs ?? 0) > 0 && (
              <p>Выберите другую тематику выше или загляните чуть позже.</p>
            )}
          </EmptyBox>
        ) : (
          <>
            <PostsGrid>
              {posts.map((post) => {
                const coverSrc = getMediaSrc(post.coverImage);
                const categoryTitle = typeof post.category === 'object' ? post.category?.title : '';
                const dateStr = dayjs(post.publishedAt || post.createdAt).format('D MMMM YYYY');

                return (
                  <PostCard key={post.id} href={`/blog/${post.slug}`}>
                    <CardCover>
                      {coverSrc ? (
                        <img
                          src={coverSrc}
                          alt={post.coverImage?.alt || post.title}
                          loading="lazy"
                          style={{ objectPosition: getImageObjectPosition(post.coverImage) }}
                        />
                      ) : (
                        <CoverFallback>VAGCLUB21 · БЛОГ</CoverFallback>
                      )}
                      <BadgesOverlay>
                        {categoryTitle ? <CategoryPill>{categoryTitle}</CategoryPill> : null}
                        {post.pinned ? (
                          <PinnedPill>
                            <PushpinOutlined /> Закреплено
                          </PinnedPill>
                        ) : null}
                      </BadgesOverlay>
                    </CardCover>

                    <CardBody>
                      <CardMeta>
                        <span>
                          <CalendarOutlined /> {dateStr}
                        </span>
                        {post.readingTime ? (
                          <span>
                            <ClockCircleOutlined /> {post.readingTime} мин
                          </span>
                        ) : null}
                      </CardMeta>
                      <CardTitle>{post.title}</CardTitle>
                      {post.excerpt ? <CardExcerpt>{post.excerpt}</CardExcerpt> : null}
                      <ReadMore>Читать полностью →</ReadMore>
                    </CardBody>
                  </PostCard>
                );
              })}
            </PostsGrid>

            {hasNextPage && (
              <LoadMoreWrap>
                <LoadMoreBtn type="button" onClick={handleLoadMore} disabled={loading}>
                  {loading ? 'Загружаем...' : 'Показать ещё'}
                </LoadMoreBtn>
              </LoadMoreWrap>
            )}
          </>
        )}
      </Container>
    </AnimateSection>
  );
}
