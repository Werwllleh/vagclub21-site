'use client';

import { useEffect, useState } from 'react';
import Breadcrumbs from '@/components/UI/breadcrumbs';
import styled from 'styled-components';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { RichText } from '@payloadcms/richtext-lexical/react';
import { LightboxGroup, LightboxImage } from '@/components/UI/lightbox';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  ExpandOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import toast from 'react-hot-toast';
import AnimateSection from '@/components/blocks/animate-section';
import Container from '@/components/container';
import BackButton from '@/components/back-button';
import { customTheme } from '@/styles/theme';
import { getImageObjectPosition } from '@/utils/imageFocal';
import { CMS_URL } from '@/constants';
const PUBLIC_CMS_URL = process.env.NEXT_PUBLIC_URL_CMS || CMS_URL || '';
import AdminCmsService from '@/services/admin-cms.service';
import { instance } from '@/api/axios';
import { blogRichTextConverters } from './blog-inline-media';
import BlogShareButton from './blog-share-button';

dayjs.locale('ru');

const PreviewBanner = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: 1.6rem 2rem;
  margin-bottom: 2.4rem;
  border-radius: ${customTheme.radius.r15};
  background-color: #fff6e6;
  border: 1px solid rgba(235, 105, 0, 0.35);
  color: ${customTheme.color.primaryDark};

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const PreviewInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
  min-width: 0;
  font-size: 1.4rem;
  font-weight: 500;
  line-height: 1.4;

  .anticon {
    font-size: 2rem;
    color: ${customTheme.color.orange};
    flex-shrink: 0;
  }
`;

const PreviewActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
  flex-shrink: 0;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    flex-wrap: nowrap;
  }
`;

const BannerLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-height: 4rem;
  padding: 0.7rem 1.4rem;
  border-radius: ${customTheme.radius.r10};
  background-color: ${customTheme.color.white};
  border: 1px solid rgba(24, 34, 50, 0.16);
  color: ${customTheme.color.primaryDark};
  font-size: 1.3rem;
  font-weight: 500;
  white-space: nowrap;
`;

const PublishButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-height: 4rem;
  padding: 0.7rem 1.6rem;
  border-radius: ${customTheme.radius.r10};
  border: none;
  background-color: ${customTheme.color.primary};
  color: ${customTheme.color.white};
  font-size: 1.3rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ArticleWrap = styled.article`
  max-width: 92rem;
  margin: 0 auto;
`;

const TopMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem 1.1rem;
  margin-top: 2rem;
  margin-bottom: 1.6rem;
  font-size: 1.25rem;
  color: ${customTheme.color.grey};

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    gap: 1rem 1.6rem;
    font-size: 1.3rem;
  }
`;

const CategoryTag = styled(Link)`
  padding: 0.5rem 1.4rem;
  border-radius: ${customTheme.radius.r20};
  background-color: ${customTheme.color.lightBlue};
  color: ${customTheme.color.primary};
  font-weight: 600;
`;

const ArticleTitle = styled.h1`
  font-family: ${customTheme.font.primary};
  font-size: clamp(2.4rem, 4.5vw, 4rem);
  font-weight: 600;
  color: ${customTheme.color.primaryDark};
  line-height: 1.25;
  margin: 0 0 1.6rem;
`;

const ArticleExcerpt = styled.p`
  font-size: clamp(1.5rem, 2.2vw, 1.85rem);
  color: ${customTheme.color.grey};
  line-height: 1.6;
  margin: 0 0 2.4rem;
`;

const CoverWrap = styled.div`
  width: 100%;
  border-radius: ${customTheme.radius.r20};
  overflow: hidden;
  margin-bottom: 3rem;
  background-color: ${customTheme.color.lightBlue};
  cursor: zoom-in;

  img {
    width: 100%;
    max-height: 56rem;
    object-fit: cover;
    display: block;
  }
`;

const ContentCard = styled.div`
  background-color: ${customTheme.color.white};
  border-radius: ${customTheme.radius.r15};
  padding: 1.8rem 1.4rem;
  border: 1px solid rgba(24, 34, 50, 0.06);
  color: rgba(24, 34, 50, 0.9);

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    border-radius: ${customTheme.radius.r20};
    padding: clamp(2.6rem, 4vw, 4.4rem);
  }

  &.payload-richtext {
    h1 {
      font-size: clamp(2.2rem, 2.8vw, 2.8rem);
      font-weight: 700;
      line-height: 1.28;
      letter-spacing: -0.02em;
      margin: 2.8rem 0 1.2rem;
    }

    h2 {
      font-size: clamp(2rem, 2.4vw, 2.5rem);
      font-weight: 700;
      line-height: 1.3;
      letter-spacing: -0.015em;
      margin: 3.2rem 0 1.2rem;
    }

    h3 {
      font-size: clamp(1.75rem, 2vw, 2.05rem);
      font-weight: 600;
      line-height: 1.35;
      letter-spacing: -0.01em;
      margin: 2.4rem 0 1rem;
    }

    h4 {
      font-size: clamp(1.6rem, 1.7vw, 1.8rem);
      font-weight: 600;
      line-height: 1.4;
      margin: 2rem 0 0.8rem;
    }

    h5,
    h6 {
      font-size: clamp(1.5rem, 1.6vw, 1.65rem);
      font-weight: 600;
      line-height: 1.45;
      margin: 1.8rem 0 0.8rem;
    }

    p,
    li,
    ol,
    ul,
    a {
      font-size: clamp(1.5rem, 1.5vw, 1.7rem);
      line-height: 1.75;
    }

    p {
      margin: 0 0 1.4rem;
    }

    ul,
    ol {
      margin: 1.4rem 0 1.8rem;
    }

    .list-bullet li {
      padding-left: 1.8rem;

      &::before {
        top: 1.15rem;
      }
    }

    li + li {
      margin-top: 0.7rem;
    }

    blockquote {
      margin: 2.2rem 0;
      font-size: clamp(1.45rem, 1.6vw, 1.65rem);
      line-height: 1.65;
    }

    hr {
      margin: 2.8rem 0;
    }

    > :first-child,
    > div > :first-child {
      margin-top: 0;
    }

    > :last-child,
    > div > :last-child {
      margin-bottom: 0;
    }
  }
`;

const GallerySection = styled.section`
  width: 100%;
  max-width: 100%;
  margin: 4rem auto 0;

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    margin-top: 5.2rem;
  }
`;

const GalleryHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1.2rem;
  margin-bottom: 1.8rem;
  padding-bottom: 1.2rem;
  border-bottom: 1px solid rgba(24, 34, 50, 0.08);

  @media (min-width: ${customTheme.breakpoint.tablet}) {
    margin-bottom: 2.2rem;
  }

  h2 {
    font-family: ${customTheme.font.primary};
    font-size: clamp(2rem, 2.6vw, 2.6rem);
    font-weight: 600;
    color: ${customTheme.color.primaryDark};
    margin: 0;
  }
`;

const GalleryCount = styled.span`
  font-size: 1.35rem;
  font-weight: 500;
  color: ${customTheme.color.grey};
  white-space: nowrap;
`;

const GalleryMasonry = styled.div`
  column-count: ${({ $count }) => ($count >= 2 ? 2 : 1)};
  column-gap: 0;
  font-size: 0;
  line-height: 0;

  @media (min-width: 640px) {
    column-count: ${({ $count }) => Math.min($count, 2)};
  }

  @media (min-width: 1024px) {
    column-count: ${({ $count }) => Math.min($count, 3)};
  }

  @media (min-width: 1400px) {
    column-count: ${({ $count }) => ($count >= 6 ? 4 : Math.min($count, 3))};
  }
`;

const ZoomBadge = styled.span`
  position: absolute;
  right: 1.2rem;
  bottom: 1.2rem;
  z-index: 2;
  width: 3.6rem;
  height: 3.6rem;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(24, 34, 50, 0.72);
  color: ${customTheme.color.white};
  font-size: 1.5rem;
  pointer-events: none;
  opacity: 0;
  transform: translateY(6px) scale(0.92);
  transition:
    opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const GalleryItem = styled.div`
  position: relative;
  display: inline-block;
  vertical-align: top;
  width: 100%;
  break-inside: avoid;
  page-break-inside: avoid;
  margin-bottom: 0;
  border-radius: 0;
  border: 1px solid ${customTheme.color.white};
  overflow: hidden;
  background-color: ${customTheme.color.lightBlue};
  transform: translateZ(0);

  img {
    width: 100%;
    height: auto;
    display: block;
    object-fit: cover;
    transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @media (hover: hover) {
    &:hover {
      img {
        transform: scale(1.035);
      }

      ${ZoomBadge} {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    img {
      transition: none;
    }
  }
`;

function getMediaSrc(media) {
  if (!media?.url) return '';
  if (media.url.startsWith('http://') || media.url.startsWith('https://')) return media.url;
  return `${PUBLIC_CMS_URL}${media.url}`;
}

export default function BlogDetail({ post, isPreview = false, breadcrumbs = [] }) {
  const router = useRouter();
  const [publishing, setPublishing] = useState(false);
  const [status, setStatus] = useState(post?.status || 'published');
  const [publishedAt, setPublishedAt] = useState(post?.publishedAt || null);

  const isScheduled = Boolean(
    status === 'published' && publishedAt && new Date(publishedAt).getTime() > Date.now(),
  );

  // Скрытый учёт уникальных просмотров (24ч) для опубликованных статей
  useEffect(() => {
    if (isPreview || status !== 'published' || isScheduled || !post?.slug) return;
    const timer = setTimeout(() => {
      instance.post(`/blog/${encodeURIComponent(post.slug)}/view`).catch(() => {});
    }, 2000);
    return () => clearTimeout(timer);
  }, [isPreview, status, isScheduled, post?.slug]);

  if (!post) return null;

  const coverSrc = getMediaSrc(post.coverImage);
  const category = typeof post.category === 'object' ? post.category : null;
  const dateStr = dayjs(post.publishedAt || post.createdAt).format('D MMMM YYYY');
  const gallery = Array.isArray(post.gallery) ? post.gallery.filter((img) => img?.url) : [];

  const handlePublishNow = async () => {
    setPublishing(true);
    try {
      const nowIso = new Date().toISOString();
      await AdminCmsService.update('blog_posts', post.id, {
        status: 'published',
        publishedAt: nowIso,
      });
      setStatus('published');
      setPublishedAt(nowIso);
      toast.success('Статья опубликована!');
      router.replace(`/blog/${post.slug}`);
      router.refresh();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Не удалось опубликовать статью');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <AnimateSection className="blog-detail ppt ppb">
      <Container>
        <Breadcrumbs items={breadcrumbs} />
        <ArticleWrap>
          {(isPreview || status === 'draft' || isScheduled) && (
            <PreviewBanner>
              <PreviewInfo>
                <EyeOutlined />
                <span>
                  {status === 'draft'
                    ? 'Режим предпросмотра черновика — статья скрыта от обычных посетителей'
                    : isScheduled
                      ? `Отложенная публикация: статья появится на сайте ${dayjs(publishedAt).format('DD.MM.YYYY в HH:mm')}`
                      : 'Режим предпросмотра администратора'}
                </span>
              </PreviewInfo>
              <PreviewActions>
                <BannerLink href={`/admin/blog?edit=${post.id}`}>
                  <EditOutlined /> Редактировать
                </BannerLink>
                {(status === 'draft' || isScheduled) && (
                  <PublishButton type="button" onClick={handlePublishNow} disabled={publishing}>
                    <CheckCircleOutlined /> {publishing ? 'Публикуем...' : 'Опубликовать сейчас'}
                  </PublishButton>
                )}
              </PreviewActions>
            </PreviewBanner>
          )}

          <BackButton href="/blog" />

          <TopMeta>
            {category?.title && (
              <CategoryTag href={`/blog?category=${encodeURIComponent(category.slug)}`}>
                {category.title}
              </CategoryTag>
            )}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <CalendarOutlined /> {dateStr}
            </span>
            {post.readingTime ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <ClockCircleOutlined /> {post.readingTime} мин чтения
              </span>
            ) : null}
            <BlogShareButton slug={post.slug} title={post.title} />
          </TopMeta>

          <ArticleTitle>{post.title}</ArticleTitle>
          {post.excerpt ? <ArticleExcerpt>{post.excerpt}</ArticleExcerpt> : null}

          {coverSrc ? (
            <CoverWrap>
              <LightboxImage
                src={coverSrc}
                alt={post.coverImage?.alt || post.title}
                width={post.coverImage?.width}
                height={post.coverImage?.height}
                loading="eager"
                style={{
                  width: '100%',
                  maxHeight: '56rem',
                  objectFit: 'cover',
                  objectPosition: getImageObjectPosition(post.coverImage),
                  display: 'block',
                }}
              />
            </CoverWrap>
          ) : null}

          <ContentCard className="payload-richtext">
            {post.content?.root ? (
              <RichText data={post.content} converters={blogRichTextConverters} />
            ) : (
              <p>Текст статьи пока пуст.</p>
            )}
          </ContentCard>
        </ArticleWrap>

        {gallery.length > 0 && (
          <GallerySection data-blog-gallery="masonry">
            <GalleryHeader>
              <h2>Фотографии</h2>
              <GalleryCount>{gallery.length} фото</GalleryCount>
            </GalleryHeader>
            <LightboxGroup
              items={gallery.map((img) => ({
                src: getMediaSrc(img),
                width: img.width,
                height: img.height,
                alt: img.alt || post.title,
              }))}
            >
              <GalleryMasonry $count={gallery.length}>
                {gallery.map((img, idx) => {
                  const hasDims = Number(img.width) > 0 && Number(img.height) > 0;
                  return (
                    <GalleryItem key={img.id}>
                      <LightboxImage
                        src={getMediaSrc(img)}
                        alt={img.alt || post.title}
                        width={img.width}
                        height={img.height}
                        index={idx}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: 'auto',
                          display: 'block',
                          ...(hasDims ? { aspectRatio: `${img.width} / ${img.height}` } : {}),
                        }}
                      />
                      <ZoomBadge aria-hidden="true">
                        <ExpandOutlined />
                      </ZoomBadge>
                    </GalleryItem>
                  );
                })}
              </GalleryMasonry>
            </LightboxGroup>
          </GallerySection>
        )}
      </Container>
    </AnimateSection>
  );
}
