'use client';

import { useMemo, useState } from 'react';
import Breadcrumbs from '@/components/UI/breadcrumbs';
import { useProduct } from '@/hooks/useProducts';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectFade, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import { LightboxGroup, LightboxImage } from '@/components/UI/lightbox';
import { SendOutlined } from '@ant-design/icons';
import Loader from '@/components/loader';
import { RichText } from '@payloadcms/richtext-lexical/react';
import { blogRichTextConverters } from '@/components/blog/blog-inline-media';
import Link from 'next/link';
import ProductLabel from '@/components/products/product-label';
import AnimateSection from '@/components/blocks/animate-section';
import BackButton from '@/components/back-button';

const ProductDetail = ({ slug, initialData = null, breadcrumbs = [] }) => {
  const { product, isLoading } = useProduct(slug, initialData);
  const [swiperRef, setSwiperRef] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const images = useMemo(() => {
    if (!product) return [];
    const list = [];
    const seen = new Set();
    const pushImg = (img) => {
      if (!img?.url || seen.has(img.url)) return;
      seen.add(img.url);
      list.push(img);
    };
    pushImg(product.mainImage);
    if (Array.isArray(product.gallery)) {
      product.gallery.forEach(pushImg);
    }
    return list;
  }, [product]);

  const discountPercent =
    product?.pricing?.oldPrice && product?.pricing?.price && product.pricing.oldPrice > product.pricing.price
      ? Math.ceil(100 - (product.pricing.price / product.pricing.oldPrice) * 100)
      : null;

  const backHref = product?.type ? `/products/${product.type}` : '/products';

  return (
    <div className="product-detail ppt ppb">
      <div className="container">
        <Breadcrumbs items={breadcrumbs} />
        {isLoading && !product && <Loader />}
        {product && (
          <AnimateSection>
            <div className="product-detail__head">
              <BackButton href={backHref} />
              <h1 className="h2">{product.name}</h1>
            </div>

            <div className="product-detail__body">
              <div className="product-detail__top">
                {images.length > 0 && (
                  <div className="product-detail__gallery">
                    <div className="product-detail__images">
                      <div className="product-detail__stage">
                        {product?.mark && <ProductLabel type={product.mark} />}
                        <LightboxGroup
                          items={images.map((i) => ({
                            src: i.url,
                            width: i.width,
                            height: i.height,
                            alt: i.alt || product.name,
                          }))}
                        >
                          <Swiper
                            modules={[EffectFade, Pagination]}
                            effect="fade"
                            fadeEffect={{ crossFade: true }}
                            speed={700}
                            rewind={images.length > 1}
                            className="custom-pagination"
                            onSwiper={setSwiperRef}
                            onSlideChange={(sw) => setActiveIndex(sw.realIndex)}
                            spaceBetween={0}
                            pagination={{
                              enabled: images.length > 1,
                              clickable: true,
                            }}
                            slidesPerView={1}
                          >
                            {images.map((image, idx) => (
                              <SwiperSlide key={image.id || image.url}>
                                <LightboxImage
                                  loading={idx === 0 ? 'eager' : 'lazy'}
                                  src={image.url}
                                  alt={image.alt || product.name}
                                  width={image.width}
                                  height={image.height}
                                  index={idx}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              </SwiperSlide>
                            ))}
                          </Swiper>
                        </LightboxGroup>

                        {images.length > 1 && (
                          <>
                            <button
                              type="button"
                              className="product-detail__nav product-detail__nav--prev"
                              aria-label="Предыдущее фото"
                              onClick={() => swiperRef?.slidePrev()}
                            >
                              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10 3.5L5.5 8L10 12.5" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="product-detail__nav product-detail__nav--next"
                              aria-label="Следующее фото"
                              onClick={() => swiperRef?.slideNext()}
                            >
                              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M6 3.5L10.5 8L6 12.5" />
                              </svg>
                            </button>
                            <div className="product-detail__counter" aria-hidden="true">
                              <strong>{String(activeIndex + 1).padStart(2, '0')}</strong>
                              <span>/</span>
                              <span>{String(images.length).padStart(2, '0')}</span>
                            </div>
                          </>
                        )}
                      </div>

                      {images.length > 1 && (
                        <div className="product-detail__thumbs" data-lenis-prevent>
                          {images.map((image, idx) => (
                            <button
                              key={image.id || image.url}
                              type="button"
                              className={`product-detail__thumb${activeIndex === idx ? ' is-active' : ''}`}
                              onClick={() => {
                                setActiveIndex(idx);
                                swiperRef?.slideTo(idx);
                              }}
                              aria-label={`Фото ${idx + 1}`}
                            >
                              <img src={image.url} alt={image.alt || `${product.name} #${idx + 1}`} loading="lazy" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="product-detail__aside">
                  <div className="product-detail__purchase white-block">
                    <span className={`availability ${product?.inStock ? 'available' : ''}`}>
                      {product?.inStock ? 'В наличии' : 'Нет в наличии'}
                    </span>

                    {product?.pricing && (
                      <div className="price">
                        {product.pricing?.price != null && (
                          <span className="price__current">{product.pricing.price} ₽</span>
                        )}
                        {product.pricing?.oldPrice ? (
                          <span className="price__old">{product.pricing.oldPrice} ₽</span>
                        ) : null}
                        {discountPercent ? (
                          <span className="price__percent">-{discountPercent}%</span>
                        ) : null}
                      </div>
                    )}

                    <Link
                      className="btn primary m btn-buy"
                      href="https://t.me/c/2219612991/118"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <SendOutlined />
                      <span>Купить в Telegram</span>
                    </Link>

                    <p className="purchase-note">
                      Оформление заказа и уточнение наличия — в клубном чате VAGCLUB21.
                    </p>
                  </div>

                  {!!product?.characteristics?.length && (
                    <div className="product-detail__charateristics white-block">
                      {product.characteristics.map((characteristic) => (
                        <div key={characteristic.id} className="characteristic">
                          {characteristic?.category ? (
                            <h2 className="characteristic__title">{characteristic.category}</h2>
                          ) : null}
                          {characteristic?.values ? (
                            <ul className="characteristic__list">
                              {characteristic.values.map((item) => (
                                <li className="characteristic__item" key={item.id}>
                                  <p className="label">{item.label}</p>
                                  <span className="separator"></span>
                                  <p className="value">{item.value}</p>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {product.description && (
                <div className="product-detail__bottom">
                  <div className="product-detail__description white-block">
                    <h2>Описание</h2>
                    <div className="payload-richtext">
                      <RichText
                        data={product.description}
                        converters={({ defaultConverters }) => ({
                          ...blogRichTextConverters({ defaultConverters }),
                          heading: ({ node, nodesToJSX }) => {
                            const children = nodesToJSX({ nodes: node.children });
                            // Нормализуем заголовки из CMS (h1/h5/h6 -> h3), чтобы не нарушать иерархию h1 -> h2 -> h3
                            const Tag = node.tag === 'h4' ? 'h4' : 'h3';
                            return <Tag>{children}</Tag>;
                          },
                        })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </AnimateSection>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
