'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dayjs from 'dayjs';
import styled from 'styled-components';
import { Drawer, Modal, Popconfirm, Spin } from 'antd';
import {
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  PlusOutlined,
  TagOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { customTheme } from '@/styles/theme';
import AdminCmsService from '@/services/admin-cms.service';
import { ensureLexical, estimateReadingTime, markdownToLexical } from '@/lib/lexical-converter';
import RichTextEditor from './rich-text-editor';
import MediaPicker, { resolveMediaUrl } from './media-picker';
import {
  ActionButton,
  CheckboxRow,
  DrawerFooterBar,
  EmptyState,
  FieldHint,
  FieldLabel,
  FilterPill,
  FilterRow,
  FormField,
  FormGrid,
  HeaderActions,
  ItemActions,
  ItemCard,
  ItemList,
  ItemMain,
  ItemMeta,
  ItemSub,
  ItemThumb,
  ItemThumbPlaceholder,
  ItemTitle,
  PageHeader,
  PageSubtitle,
  PageTitle,
  PageTitleGroup,
  PaginationRow,
  SearchInput,
  SelectInput,
  StatusBadge,
  TextArea,
  TextInput,
  Toolbar,
} from './admin-ui';

const AiPanel = styled.div`
  border: 1px solid rgba(0, 76, 157, 0.16);
  border-radius: ${customTheme.radius.r15};
  background: linear-gradient(135deg, rgba(0, 76, 157, 0.04) 0%, rgba(240, 246, 255, 0.85) 100%);
  padding: 1.4rem 1.6rem;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  transition: border-color 0.35s cubic-bezier(0.16, 1, 0.3, 1);
`;

const AiPanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

const AiPanelTitle = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  font-size: 1.45rem;
  font-weight: 700;
  color: ${customTheme.color.primaryDark};

  svg {
    color: ${customTheme.color.primary};
  }
`;

const AiToggleBtn = styled.button`
  background: transparent;
  border: none;
  padding: 0.3rem 0.6rem;
  font-size: 1.3rem;
  font-weight: 600;
  color: ${customTheme.color.primary};
  cursor: pointer;
  border-radius: ${customTheme.radius.r7};
  transition: background-color 0.25s ease;

  &:hover {
    background-color: rgba(0, 76, 157, 0.08);
  }
`;

const AiActionsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

const EMPTY_POST_FORM = {
  id: null,
  title: '',
  slug: '',
  status: 'draft',
  category: '',
  pinned: false,
  readingTime: 3,
  publishedAt: '',
  excerpt: '',
  coverImage: null,
  gallery: [],
  contentMarkdown: '',
  seoTitle: '',
  seoDescription: '',
};

const EMPTY_CAT_FORM = {
  id: null,
  title: '',
  slug: '',
  sort: 100,
  active: true,
};

export default function AdminBlog() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('posts'); // 'posts' | 'categories'
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [postDrawerOpen, setPostDrawerOpen] = useState(false);
  const [postForm, setPostForm] = useState(EMPTY_POST_FORM);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiBrief, setAiBrief] = useState('');
  const [aiTone, setAiTone] = useState('club');
  const [aiLength, setAiLength] = useState('medium');

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catForm, setCatForm] = useState(EMPTY_CAT_FORM);

  const { data: categoriesData, isLoading: catsLoading } = useQuery({
    queryKey: ['admin-cms-blog-categories'],
    queryFn: () => AdminCmsService.list('blog_categories', { limit: 100, sort: 'sort' }),
  });

  const categories = categoriesData?.docs || [];

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['admin-cms-blog-posts', statusFilter, categoryFilter, search, page],
    queryFn: () =>
      AdminCmsService.list('blog_posts', {
        page,
        limit: 15,
        depth: 2,
        sort: '-updatedAt',
        status: statusFilter !== 'all' ? statusFilter : undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        search: search.trim() || undefined,
      }),
  });

  const posts = postsData?.docs || [];

  // Если пришли по ссылке /admin/blog?edit=<id> из баннера предпросмотра
  const editIdParam = searchParams.get('edit');
  useEffect(() => {
    if (!editIdParam) return;
    let active = true;
    AdminCmsService.getById('blog_posts', editIdParam, { depth: 2 })
      .then((doc) => {
        if (!active || !doc) return;
        openEditPost(doc);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editIdParam]);

  const openCreatePost = (withAi = false) => {
    setPostForm({
      ...EMPTY_POST_FORM,
      category: categories[0]?.id ? String(categories[0].id) : '',
    });
    setAiBrief('');
    setAiOpen(Boolean(withAi));
    setPostDrawerOpen(true);
  };

  const openEditPost = (doc) => {
    setAiOpen(false);
    setAiBrief('');
    setPostForm({
      id: doc.id,
      title: doc.title || '',
      slug: doc.slug || '',
      status: doc.status || 'draft',
      category: typeof doc.category === 'object' ? String(doc.category?.id || '') : String(doc.category || ''),
      pinned: Boolean(doc.pinned),
      readingTime: doc.readingTime || 3,
      publishedAt: doc.publishedAt ? dayjs(doc.publishedAt).format('YYYY-MM-DDTHH:mm') : '',
      excerpt: doc.excerpt || '',
      coverImage: doc.coverImage || null,
      gallery: Array.isArray(doc.gallery) ? doc.gallery : [],
      contentMarkdown: ensureLexical(doc.content),
      seoTitle: doc.seo?.title || '',
      seoDescription: doc.seo?.description || '',
    });
    setPostDrawerOpen(true);
  };

  const generateDraftMutation = useMutation({
    mutationFn: async () => {
      if (aiBrief.trim().length < 10) {
        throw new Error('Опишите тезисы подробнее (минимум 10 символов)');
      }
      const selectedCat = categories.find((c) => String(c.id) === String(postForm.category));
      return AdminCmsService.generateBlogDraft({
        brief: aiBrief.trim(),
        categoryTitle: selectedCat?.title || '',
        tone: aiTone,
        length: aiLength,
        existingTitle: postForm.title.trim(),
      });
    },
    onSuccess: (draft) => {
      const lexicalContent = markdownToLexical(draft.contentMarkdown || '');
      setPostForm((prev) => ({
        ...prev,
        title: draft.title || prev.title,
        excerpt: draft.excerpt || prev.excerpt,
        contentMarkdown: lexicalContent,
        readingTime: draft.readingTime || estimateReadingTime(lexicalContent),
        seoTitle: draft.seoTitle || prev.seoTitle,
        seoDescription: draft.seoDescription || prev.seoDescription,
      }));
      setAiOpen(false);
      toast.success('Черновик сгенерирован — проверьте текст и добавьте фото');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || err?.message || 'Не удалось сгенерировать статью');
    },
  });

  const savePostMutation = useMutation({
    mutationFn: async ({ overrideStatus, openPreviewAfter }) => {
      if (!postForm.title.trim()) throw new Error('Укажите заголовок статьи');
      if (!postForm.category) throw new Error('Выберите тематику');

      const finalStatus = overrideStatus || postForm.status;
      const payload = {
        title: postForm.title.trim(),
        slug: postForm.slug.trim() || undefined,
        status: finalStatus,
        category: Number(postForm.category),
        pinned: Boolean(postForm.pinned),
        readingTime: Number(postForm.readingTime) || estimateReadingTime(postForm.contentMarkdown),
        publishedAt: postForm.publishedAt ? new Date(postForm.publishedAt).toISOString() : undefined,
        excerpt: postForm.excerpt.trim(),
        coverImage: postForm.coverImage ? (typeof postForm.coverImage === 'object' ? postForm.coverImage.id : postForm.coverImage) : null,
        gallery: (postForm.gallery || []).map((g) => (typeof g === 'object' ? g.id : g)),
        content: ensureLexical(postForm.contentMarkdown),
        seo: {
          title: postForm.seoTitle.trim(),
          description: postForm.seoDescription.trim(),
        },
      };

      const saved = postForm.id
        ? await AdminCmsService.update('blog_posts', postForm.id, payload)
        : await AdminCmsService.create('blog_posts', payload);

      return { saved, openPreviewAfter };
    },
    onSuccess: ({ saved, openPreviewAfter }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-blog-posts'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success(saved.status === 'published' ? 'Статья опубликована' : 'Черновик сохранён');
      setPostForm((prev) => ({ ...prev, id: saved.id, slug: saved.slug, status: saved.status }));
      if (openPreviewAfter && saved.slug) {
        window.open(`/blog/${encodeURIComponent(saved.slug)}?preview=1`, '_blank', 'noopener,noreferrer');
      } else {
        setPostDrawerOpen(false);
      }
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || 'Ошибка сохранения статьи');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, nextStatus }) =>
      AdminCmsService.update('blog_posts', id, {
        status: nextStatus,
        ...(nextStatus === 'published' ? { publishedAt: new Date().toISOString() } : {}),
      }),
    onSuccess: (doc) => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-blog-posts'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success(doc.status === 'published' ? 'Статья опубликована' : 'Переведена в черновик');
    },
    onError: () => toast.error('Не удалось изменить статус'),
  });

  const deletePostMutation = useMutation({
    mutationFn: (id) => AdminCmsService.remove('blog_posts', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-blog-posts'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success('Статья удалена');
    },
    onError: () => toast.error('Ошибка удаления статьи'),
  });

  const saveCategoryMutation = useMutation({
    mutationFn: async () => {
      if (!catForm.title.trim()) throw new Error('Укажите название тематики');
      const payload = {
        title: catForm.title.trim(),
        slug: catForm.slug.trim() || undefined,
        sort: Number(catForm.sort) || 100,
        active: Boolean(catForm.active),
      };
      return catForm.id
        ? AdminCmsService.update('blog_categories', catForm.id, payload)
        : AdminCmsService.create('blog_categories', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-blog-categories'] });
      toast.success('Тематика сохранена');
      setCatModalOpen(false);
    },
    onError: (err) => toast.error(err?.response?.data?.message || err?.message || 'Ошибка сохранения тематики'),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id) => AdminCmsService.remove('blog_categories', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cms-blog-categories'] });
      toast.success('Тематика удалена');
    },
    onError: () => toast.error('Нельзя удалить тематику, к которой привязаны статьи'),
  });

  return (
    <div>
      <PageHeader>
        <PageTitleGroup>
          <PageTitle>Блог и тематики</PageTitle>
          <PageSubtitle>Управление статьями, черновиками с предпросмотром и рубриками блога</PageSubtitle>
        </PageTitleGroup>

        <HeaderActions>
          {tab === 'posts' ? (
            <>
              <ActionButton type="button" onClick={() => openCreatePost(true)}>
                <ThunderboltOutlined /> Сгенерировать с ИИ
              </ActionButton>
              <ActionButton type="button" $variant="primary" onClick={() => openCreatePost(false)}>
                <PlusOutlined /> Новая статья
              </ActionButton>
            </>
          ) : (
            <ActionButton
              type="button"
              $variant="primary"
              onClick={() => {
                setCatForm(EMPTY_CAT_FORM);
                setCatModalOpen(true);
              }}
            >
              <PlusOutlined /> Новая тематика
            </ActionButton>
          )}
        </HeaderActions>
      </PageHeader>

      <FilterRow style={{ marginBottom: '2rem' }}>
        <FilterPill type="button" $active={tab === 'posts'} onClick={() => setTab('posts')}>
          <FileTextOutlined /> Статьи ({postsData?.totalDocs ?? '…'})
        </FilterPill>
        <FilterPill type="button" $active={tab === 'categories'} onClick={() => setTab('categories')}>
          <TagOutlined /> Тематики ({categories.length})
        </FilterPill>
      </FilterRow>

      {tab === 'posts' ? (
        <>
          <Toolbar>
            <FilterRow>
              <FilterPill type="button" $active={statusFilter === 'all'} onClick={() => { setStatusFilter('all'); setPage(1); }}>
                Все
              </FilterPill>
              <FilterPill type="button" $active={statusFilter === 'published'} onClick={() => { setStatusFilter('published'); setPage(1); }}>
                Опубликовано
              </FilterPill>
              <FilterPill type="button" $active={statusFilter === 'draft'} onClick={() => { setStatusFilter('draft'); setPage(1); }}>
                Черновики
              </FilterPill>
              <SelectInput
                aria-label="Фильтр по тематике"
                value={categoryFilter}
                onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                style={{ width: 'auto', minWidth: '17rem', minHeight: '3.8rem' }}
              >
                <option value="all">Все тематики</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.title}
                  </option>
                ))}
              </SelectInput>
            </FilterRow>

            <SearchInput
              placeholder="Поиск по заголовку..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </Toolbar>

          {postsLoading ? (
            <EmptyState><Spin /></EmptyState>
          ) : posts.length === 0 ? (
            <EmptyState>
              Статей пока нет. Нажмите «Новая статья», чтобы создать первый черновик или публикацию.
            </EmptyState>
          ) : (
            <>
              <ItemList>
                {posts.map((post) => {
                  const thumb = resolveMediaUrl(post.coverImage);
                  const catTitle = typeof post.category === 'object' ? post.category?.title : '';
                  const isDraft = post.status === 'draft';

                  return (
                    <ItemCard key={post.id}>
                      <ItemMain>
                        {thumb ? (
                          <ItemThumb src={thumb} alt={post.title} />
                        ) : (
                          <ItemThumbPlaceholder><FileTextOutlined /></ItemThumbPlaceholder>
                        )}
                        <ItemMeta>
                          <ItemTitle>{post.title}</ItemTitle>
                          <ItemSub>
                            <StatusBadge $tone={isDraft ? 'warning' : 'success'}>
                              {isDraft ? 'Черновик' : 'Опубликовано'}
                            </StatusBadge>
                            {catTitle && <StatusBadge $tone="info">{catTitle}</StatusBadge>}
                            {post.pinned && <StatusBadge $tone="neutral">Закреплено</StatusBadge>}
                            <span>{dayjs(post.publishedAt || post.updatedAt).format('DD.MM.YYYY HH:mm')}</span>
                          </ItemSub>
                        </ItemMeta>
                      </ItemMain>

                      <ItemActions>
                        <ActionButton
                          type="button"
                          $size="sm"
                          onClick={() =>
                            window.open(`/blog/${encodeURIComponent(post.slug)}?preview=1`, '_blank', 'noopener,noreferrer')
                          }
                        >
                          <EyeOutlined /> Превью
                        </ActionButton>
                        <ActionButton
                          type="button"
                          $size="sm"
                          $variant={isDraft ? 'success' : 'default'}
                          onClick={() =>
                            toggleStatusMutation.mutate({
                              id: post.id,
                              nextStatus: isDraft ? 'published' : 'draft',
                            })
                          }
                        >
                          <CheckCircleOutlined /> {isDraft ? 'Опубликовать' : 'В черновик'}
                        </ActionButton>
                        <ActionButton type="button" $size="sm" onClick={() => openEditPost(post)}>
                          <EditOutlined /> Изменить
                        </ActionButton>
                        <Popconfirm
                          title="Удалить статью?"
                          okText="Удалить"
                          cancelText="Отмена"
                          onConfirm={() => deletePostMutation.mutate(post.id)}
                        >
                          <ActionButton type="button" $size="sm" $variant="danger" aria-label="Удалить">
                            <DeleteOutlined />
                          </ActionButton>
                        </Popconfirm>
                      </ItemActions>
                    </ItemCard>
                  );
                })}
              </ItemList>

              {postsData?.totalPages > 1 && (
                <PaginationRow>
                  <ActionButton type="button" $size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    Назад
                  </ActionButton>
                  <span style={{ fontSize: '1.3rem' }}>
                    Стр. {page} из {postsData.totalPages}
                  </span>
                  <ActionButton
                    type="button"
                    $size="sm"
                    disabled={!postsData.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Вперёд
                  </ActionButton>
                </PaginationRow>
              )}
            </>
          )}
        </>
      ) : catsLoading ? (
        <EmptyState><Spin /></EmptyState>
      ) : categories.length === 0 ? (
        <EmptyState>Тематик пока нет</EmptyState>
      ) : (
        <ItemList>
          {categories.map((cat) => (
            <ItemCard key={cat.id}>
              <ItemMain>
                <ItemMeta>
                  <ItemTitle>{cat.title}</ItemTitle>
                  <ItemSub>
                    <StatusBadge $tone={cat.active ? 'success' : 'neutral'}>
                      {cat.active ? 'Активна' : 'Скрыта'}
                    </StatusBadge>
                    <span>slug: {cat.slug}</span>
                    <span>сортировка: {cat.sort}</span>
                  </ItemSub>
                </ItemMeta>
              </ItemMain>
              <ItemActions>
                <ActionButton
                  type="button"
                  $size="sm"
                  onClick={() => {
                    setCatForm({
                      id: cat.id,
                      title: cat.title || '',
                      slug: cat.slug || '',
                      sort: cat.sort ?? 100,
                      active: Boolean(cat.active),
                    });
                    setCatModalOpen(true);
                  }}
                >
                  <EditOutlined /> Изменить
                </ActionButton>
                <Popconfirm
                  title="Удалить тематику?"
                  okText="Удалить"
                  cancelText="Отмена"
                  onConfirm={() => deleteCategoryMutation.mutate(cat.id)}
                >
                  <ActionButton type="button" $size="sm" $variant="danger" aria-label="Удалить">
                    <DeleteOutlined />
                  </ActionButton>
                </Popconfirm>
              </ItemActions>
            </ItemCard>
          ))}
        </ItemList>
      )}

      {/* Редактор статьи */}
      <Drawer
        title={postForm.id ? 'Редактирование статьи' : 'Новая статья'}
        open={postDrawerOpen}
        onClose={() => setPostDrawerOpen(false)}
        width={760}
        styles={{ body: { paddingBottom: '2.4rem' } }}
        footer={
          <DrawerFooterBar>
            <ActionButton
              type="button"
              $size="sm"
              disabled={savePostMutation.isPending}
              onClick={() => savePostMutation.mutate({ overrideStatus: 'draft', openPreviewAfter: false })}
            >
              Сохранить черновик
            </ActionButton>
            <ActionButton
              type="button"
              $size="sm"
              disabled={savePostMutation.isPending}
              onClick={() => savePostMutation.mutate({ overrideStatus: postForm.status, openPreviewAfter: true })}
            >
              <EyeOutlined /> Сохранить и превью
            </ActionButton>
            <ActionButton
              type="button"
              $size="sm"
              $variant="primary"
              disabled={savePostMutation.isPending}
              onClick={() => savePostMutation.mutate({ overrideStatus: 'published', openPreviewAfter: false })}
            >
              <CheckCircleOutlined /> Опубликовать
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        <FormGrid>
          <AiPanel>
            <AiPanelHeader>
              <AiPanelTitle>
                <ThunderboltOutlined /> Генерация черновика по тезисам (ИИ)
              </AiPanelTitle>
              <AiToggleBtn type="button" onClick={() => setAiOpen((v) => !v)}>
                {aiOpen ? 'Свернуть' : 'Открыть генератор'}
              </AiToggleBtn>
            </AiPanelHeader>

            {aiOpen && (
              <>
                <FormField>
                  <FieldLabel>Тезисы, пересказ или заметки *</FieldLabel>
                  <TextArea
                    value={aiBrief}
                    onChange={(e) => setAiBrief(e.target.value)}
                    placeholder="Например: Провели весеннюю встречу VAGClub21 на набережной в Чебоксарах, приехало около 40 машин — Golf GTI, Octavia RS, Audi A4. Пообщались, сделали общие фото, обсудили планы на открытие сезона и выезд на трек..."
                    style={{ minHeight: '9.5rem' }}
                    disabled={generateDraftMutation.isPending}
                  />
                </FormField>

                <FormGrid $cols={2}>
                  <FormField>
                    <FieldLabel>Стиль текста</FieldLabel>
                    <SelectInput
                      value={aiTone}
                      onChange={(e) => setAiTone(e.target.value)}
                      disabled={generateDraftMutation.isPending}
                    >
                      <option value="club">Клубный дружеский</option>
                      <option value="story">Живой репортаж</option>
                      <option value="expert">Экспертный / технический</option>
                    </SelectInput>
                  </FormField>

                  <FormField>
                    <FieldLabel>Объём статьи</FieldLabel>
                    <SelectInput
                      value={aiLength}
                      onChange={(e) => setAiLength(e.target.value)}
                      disabled={generateDraftMutation.isPending}
                    >
                      <option value="short">Короткая заметка (~300 слов)</option>
                      <option value="medium">Стандартная статья (~600 слов)</option>
                      <option value="long">Подробный материал (~1000 слов)</option>
                    </SelectInput>
                  </FormField>
                </FormGrid>

                <AiActionsRow>
                  <FieldHint style={{ margin: 0 }}>
                    Заполнит заголовок, анонс, текст статьи и SEO-поля. Существующий текст будет заменён.
                  </FieldHint>
                  <ActionButton
                    type="button"
                    $size="sm"
                    $variant="primary"
                    disabled={generateDraftMutation.isPending || aiBrief.trim().length < 10}
                    onClick={() => generateDraftMutation.mutate()}
                  >
                    {generateDraftMutation.isPending ? (
                      <>
                        <Spin size="small" /> Генерируем…
                      </>
                    ) : (
                      <>
                        <ThunderboltOutlined /> Сгенерировать черновик
                      </>
                    )}
                  </ActionButton>
                </AiActionsRow>
              </>
            )}
          </AiPanel>

          <FormField>
            <FieldLabel>Заголовок *</FieldLabel>
            <TextInput
              value={postForm.title}
              onChange={(e) => setPostForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Например: Открытие сезона VAGCLUB21 2026"
            />
          </FormField>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Тематика *</FieldLabel>
              <SelectInput
                value={postForm.category}
                onChange={(e) => setPostForm((p) => ({ ...p, category: e.target.value }))}
              >
                <option value="">Выберите тематику</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.title}
                  </option>
                ))}
              </SelectInput>
            </FormField>

            <FormField>
              <FieldLabel>Статус</FieldLabel>
              <SelectInput
                value={postForm.status}
                onChange={(e) => setPostForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="draft">Черновик</option>
                <option value="published">Опубликовано</option>
              </SelectInput>
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Slug (URL)</FieldLabel>
              <TextInput
                value={postForm.slug}
                onChange={(e) => setPostForm((p) => ({ ...p, slug: e.target.value }))}
                placeholder="Оставьте пустым для автогенерации"
              />
            </FormField>

            <FormField>
              <FieldLabel>Время чтения (мин)</FieldLabel>
              <TextInput
                type="number"
                min={1}
                value={postForm.readingTime}
                onChange={(e) => setPostForm((p) => ({ ...p, readingTime: e.target.value }))}
              />
            </FormField>
          </FormGrid>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>Дата публикации</FieldLabel>
              <TextInput
                type="datetime-local"
                value={postForm.publishedAt}
                onChange={(e) => setPostForm((p) => ({ ...p, publishedAt: e.target.value }))}
              />
            </FormField>

            <FormField style={{ justifyContent: 'flex-end' }}>
              <CheckboxRow>
                <input
                  type="checkbox"
                  checked={postForm.pinned}
                  onChange={(e) => setPostForm((p) => ({ ...p, pinned: e.target.checked }))}
                />
                <span>Закрепить вверху блога</span>
              </CheckboxRow>
            </FormField>
          </FormGrid>

          <FormField>
            <FieldLabel>Краткое описание (анонс)</FieldLabel>
            <TextArea
              value={postForm.excerpt}
              onChange={(e) => setPostForm((p) => ({ ...p, excerpt: e.target.value }))}
              placeholder="Короткий анонс для карточки в списке и SEO"
              style={{ minHeight: '8rem' }}
            />
          </FormField>

          <FormField>
            <FieldLabel>Обложка статьи</FieldLabel>
            <MediaPicker
              collection="media"
              value={postForm.coverImage}
              onChange={(val) => setPostForm((p) => ({ ...p, coverImage: val }))}
              label="Выбрать обложку"
            />
          </FormField>

          <FormField>
            <FieldLabel>Текст статьи</FieldLabel>
            <RichTextEditor
              value={postForm.contentMarkdown}
              onChange={(val) => setPostForm((p) => ({ ...p, contentMarkdown: val }))}
              enableMedia={true}
              enableAi={true}
              aiContext="blog"
            />
            <FieldHint>
              Оценка времени чтения: ~{estimateReadingTime(postForm.contentMarkdown)} мин
            </FieldHint>
          </FormField>

          <FormField>
            <FieldLabel>Галерея фотографий</FieldLabel>
            <MediaPicker
              collection="media"
              multiple
              value={postForm.gallery}
              onChange={(val) => setPostForm((p) => ({ ...p, gallery: val }))}
              label="Добавить фото в галерею"
            />
          </FormField>

          <FormGrid $cols={2}>
            <FormField>
              <FieldLabel>SEO Meta Title</FieldLabel>
              <TextInput
                value={postForm.seoTitle}
                onChange={(e) => setPostForm((p) => ({ ...p, seoTitle: e.target.value }))}
                placeholder="Опционально"
              />
            </FormField>
            <FormField>
              <FieldLabel>SEO Meta Description</FieldLabel>
              <TextInput
                value={postForm.seoDescription}
                onChange={(e) => setPostForm((p) => ({ ...p, seoDescription: e.target.value }))}
                placeholder="Опционально"
              />
            </FormField>
          </FormGrid>
        </FormGrid>
      </Drawer>

      {/* Модалка тематики */}
      <Modal
        title={catForm.id ? 'Редактировать тематику' : 'Новая тематика блога'}
        open={catModalOpen}
        onCancel={() => setCatModalOpen(false)}
        footer={
          <DrawerFooterBar>
            <ActionButton type="button" $size="sm" onClick={() => setCatModalOpen(false)}>
              Отмена
            </ActionButton>
            <ActionButton
              type="button"
              $size="sm"
              $variant="primary"
              disabled={saveCategoryMutation.isPending}
              onClick={() => saveCategoryMutation.mutate()}
            >
              Сохранить
            </ActionButton>
          </DrawerFooterBar>
        }
      >
        <FormGrid>
          <FormField>
            <FieldLabel>Название *</FieldLabel>
            <TextInput
              value={catForm.title}
              onChange={(e) => setCatForm((c) => ({ ...c, title: e.target.value }))}
              placeholder="Например: Обзоры"
            />
          </FormField>
          <FormField>
            <FieldLabel>Slug</FieldLabel>
            <TextInput
              value={catForm.slug}
              onChange={(e) => setCatForm((c) => ({ ...c, slug: e.target.value }))}
              placeholder="Оставьте пустым для автогенерации"
            />
          </FormField>
          <FormField>
            <FieldLabel>Сортировка</FieldLabel>
            <TextInput
              type="number"
              value={catForm.sort}
              onChange={(e) => setCatForm((c) => ({ ...c, sort: e.target.value }))}
            />
          </FormField>
          <CheckboxRow>
            <input
              type="checkbox"
              checked={catForm.active}
              onChange={(e) => setCatForm((c) => ({ ...c, active: e.target.checked }))}
            />
            <span>Показывать в табах на сайте</span>
          </CheckboxRow>
        </FormGrid>
      </Modal>
    </div>
  );
}
