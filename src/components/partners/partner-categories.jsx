'use client';

import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';
import {usePartnerCategories} from '@/hooks/usePartnerCategories';
import styled, {css} from 'styled-components';
import {customTheme} from '@/styles/theme';
import {
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation';
import Loading from '@/components/loading';
import {usePartnersStore} from '@/store/partners.store';
import CmsService from '@/services/cms.service';
import {pluralize} from '@/utils/utils';
import {useMediaQuery} from 'react-responsive';

export const PCWrapper = styled.div`
    display: flex;
    flex-direction: column;
    height: 100%;
    gap: 1.6rem 0;
`;

const PCHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
`;

const PCHeadingGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 0.9rem;
`;

const PCKicker = styled.span`
    font-family: ${customTheme.font.primary};
    font-size: 1.15rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #5c6878;
`;

const PCCountBadge = styled.span`
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    background-color: #eaf2fc;
    color: ${customTheme.color.primary};
    font-family: ${customTheme.font.primary};
    font-size: 1.1rem;
    font-weight: 600;
`;

const PCResetLink = styled.button`
    display: none;
    font-family: ${customTheme.font.secondary};
    font-size: 1.35rem;
    font-weight: 600;
    color: #c81e2b;
    padding: 0.45rem 1.1rem;
    border-radius: 999px;
    background-color: #fff1f2;
    border: 1px solid #fecdd3;
    transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;

    &:hover {
        background-color: #e31e23;
        border-color: #e31e23;
        color: ${customTheme.color.white};
    }

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        display: inline-flex;
        align-items: center;
    }
`;

export const PCList = styled.ul`
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        gap: 0.9rem;
    }

    @media (max-width: ${customTheme.breakpoint.tablet}) {
        max-height: calc(100dvh - 20rem);
        overflow-y: auto;
        padding-bottom: 1rem;
    }

    &::-webkit-scrollbar {
        display: none;
    }
`;

const PCItem = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    max-width: max-content;
    white-space: nowrap;
    border-radius: 999px;
    border: 1px solid ${({$active, $loading}) => (
            $loading
                    ? customTheme.color.greyLight
                    : $active
                            ? customTheme.color.primary
                            : '#dce5f1'
    )};
    background-color: ${({$active, $loading}) => (
            $loading
                    ? customTheme.color.greyLight
                    : $active
                            ? customTheme.color.primary
                            : '#f4f7fb'
    )};
    padding: 0.85rem 1.4rem;
    font-family: ${customTheme.font.secondary};
    font-size: 1.35rem;
    font-weight: 500;
    color: ${({$active, $loading}) => (
            $loading
                    ? customTheme.color.grey
                    : $active
                            ? customTheme.color.white
                            : customTheme.color.primaryDark
    )};
    line-height: 1.15;
    transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;

    ${({$active}) => $active && css`
        box-shadow: 0 4px 12px rgba(0, 76, 157, 0.22);
    `}

    &:hover {
        @media (min-width: ${customTheme.breakpoint.tablet}) {
            border-color: ${customTheme.color.primary};
            background-color: ${({$active}) => ($active ? customTheme.color.primaryLight : '#eaf1fb')};
            color: ${({$active}) => ($active ? customTheme.color.white : customTheme.color.primary)};
        }
    }

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        font-size: 1.4rem;
        padding: 0.85rem 1.5rem;
    }

    &[data-reset] {
        background-color: #fff1f2;
        border-color: #fecdd3;
        color: #c81e2b;
        font-weight: 600;

        &:hover {
            background-color: #e31e23;
            border-color: #e31e23;
            color: ${customTheme.color.white};
        }
    }

    &[data-show] {
        background-color: ${customTheme.color.primary};
        border-color: ${customTheme.color.primary};
        color: ${customTheme.color.white};
        font-weight: 600;
    }
`;

const PCFooter = styled.div`
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: 1rem 0;

    @media (min-width: ${customTheme.breakpoint.tablet}) {
        display: none;
    }
`;

const PCActions = styled.div`
    display: flex;
    align-items: center;
    gap: 0 3rem;

    button {
        flex: 1;
        width: 100%;
        max-width: none;
    }
`;

const PCFindInfo = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
    color: ${customTheme.color.grey};
`;

const PartnerCategories = ({closeHandler, initialData = null}) => {
  const {
    filterPartnersActive,
    setFilterPartnersActive,
    filteredPartners,
    setFilteredPartners,
    setFilterPartnersLoading,
  } = usePartnersStore();

  const {
    partnerCategories,
    isLoading,
  } = usePartnerCategories(initialData);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchValue = searchParams.get('categories');

  const isMobile = useMediaQuery({
    query: '(max-width: 768px)',
  });

  const [isMounted, setIsMounted] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const searchSelectedCategoryPartners = useCallback(
    async (categoriesValue) => {
      if (!categoriesValue) {
        setFilterPartnersActive(false);
        setFilteredPartners([]);
        setFilterPartnersLoading(false);

        return;
      }

      setFilterPartnersLoading(true);

      try {
        const response = await CmsService.fetchPartners(
          `?categories=${encodeURIComponent(categoriesValue)}`
        );

        const partners = response?.data?.partners || [];

        setFilteredPartners(partners);
        setFilterPartnersActive(true);
      } catch (error) {
        console.error(
          'Ошибка при поиске партнеров определенной категории:',
          error
        );

        setFilteredPartners([]);
        setFilterPartnersActive(true);
      } finally {
        setFilterPartnersLoading(false);
      }
    },
    [
      setFilteredPartners,
      setFilterPartnersActive,
      setFilterPartnersLoading,
    ]
  );

  useEffect(() => {
    const categories = searchValue
      ? searchValue.split(',').filter(Boolean)
      : [];

    setSelectedCategories(categories);

    const timeoutId = window.setTimeout(() => {
      searchSelectedCategoryPartners(searchValue);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    searchValue,
    searchSelectedCategoryPartners,
  ]);

  const updateCategoriesQuery = useCallback(
    (categories) => {
      const params = new URLSearchParams(
        searchParams.toString()
      );

      if (categories.length > 0) {
        params.set(
          'categories',
          categories.join(',')
        );
      } else {
        params.delete('categories');
      }

      params.delete('page');

      const queryString = params.toString();

      router.replace(
        queryString
          ? `${pathname}?${queryString}`
          : pathname,
        {
          scroll: false,
        }
      );
    },
    [
      pathname,
      router,
      searchParams,
    ]
  );

  const selectCategory = useCallback(
    (slug) => {
      const nextCategories = selectedCategories.includes(slug)
        ? selectedCategories.filter(
          (categorySlug) => categorySlug !== slug
        )
        : [...selectedCategories, slug];

      setSelectedCategories(nextCategories);
      updateCategoriesQuery(nextCategories);
    },
    [selectedCategories, updateCategoriesQuery]
  );

  const handleClearFilter = useCallback(() => {
    const params = new URLSearchParams(
      searchParams.toString()
    );

    params.delete('categories');
    params.delete('page');

    const queryString = params.toString();

    router.replace(
      queryString
        ? `${pathname}?${queryString}`
        : pathname,
      {
        scroll: false,
      }
    );

    setSelectedCategories([]);
    setFilteredPartners([]);
    setFilterPartnersActive(false);
    setFilterPartnersLoading(false);
  }, [
    pathname,
    router,
    searchParams,
    setFilteredPartners,
    setFilterPartnersActive,
    setFilterPartnersLoading,
  ]);

  if (isLoading) {
    return <Loading/>;
  }

  return (
    <PCWrapper>
      <PCHeader>
        <PCHeadingGroup>
          <PCKicker>Категории услуг</PCKicker>
          {selectedCategories.length > 0 && (
            <PCCountBadge>Выбрано: {selectedCategories.length}</PCCountBadge>
          )}
        </PCHeadingGroup>
        {filterPartnersActive && (
          <PCResetLink type="button" onClick={handleClearFilter}>
            Сбросить фильтры
          </PCResetLink>
        )}
      </PCHeader>

      <PCList
        data-lenis-prevent={
          isMounted && isMobile ? true : undefined
        }
      >
        {(partnerCategories || []).map((category) => (
          <li key={category.id}>
            <PCItem
              type="button"
              $active={selectedCategories.includes(
                category.slug
              )}
              onClick={() => {
                selectCategory(category.slug);
              }}
            >
              {category.title}
            </PCItem>
          </li>
        ))}
      </PCList>

      {filterPartnersActive && (
        <PCFooter>
          <PCActions>
            <PCItem
              type="button"
              data-reset
              onClick={handleClearFilter}
            >
              Сбросить
            </PCItem>

            {!!filteredPartners.length && (
              <PCItem
                type="button"
                data-show
                onClick={closeHandler}
              >
                Показать
              </PCItem>
            )}
          </PCActions>

          <PCFindInfo>
            {pluralize(
              filteredPartners.length,
              [
                'Найдена',
                'Найдены',
                'Найдено',
              ]
            )}{' '}

            {filteredPartners.length}{' '}

            {pluralize(
              filteredPartners.length,
              [
                'компания',
                'компании',
                'компаний',
              ]
            )}
          </PCFindInfo>
        </PCFooter>
      )}
    </PCWrapper>
  );
};

export default PartnerCategories;
