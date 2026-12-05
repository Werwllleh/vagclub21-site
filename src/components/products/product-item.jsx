'use client'
import React from 'react';
import Link from "next/link";
import Image from "next/image";
import ProductLabel from "@/components/products/product-label";


const ProductItem = ({info, headingTag = 'h3'}) => {
  const HeadingTag = headingTag;

  const link = `/products/${info?.type}/${info?.slug}` || '/products';

  return (
    <div className="product-item white-block">
      {info?.mark && <ProductLabel type={info.mark} />}
      <div className="product-item__body">
        <div className="product-item__image">
          {info?.mainImage?.url ? (
            <Image
              loading="lazy"
              src={info.mainImage.url}
              alt={info.name || 'Товар'}
              width={600}
              height={600}
              quality={90}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 420px"
              style={{width: '100%', height: '100%', objectFit: 'contain'}}
            />
          ) : null}
          <Link href={link} aria-label={info.name || 'Товар'} />
        </div>
        <div className="product-item__info">
          <span className={`product-item__stock${info?.inStock === false ? ' out-of-stock' : ''}`}>
            {info?.inStock === false ? 'Нет в наличии' : 'В наличии'}
          </span>
          <Link href={link} className="product-item__name">
            <HeadingTag>{info.name}</HeadingTag>
          </Link>
          {info?.pricing ? (
            <div className="product-item__price">
              <span className="current">{info.pricing?.price} ₽</span>
              {info.pricing?.oldPrice ? (
                <>
                  <span className="old">{info.pricing.oldPrice} ₽</span>
                  <span className="percent">
                    -{Math.ceil(100 - (info.pricing.price / info.pricing.oldPrice) * 100)}%
                  </span>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="product-item__footer">
          <Link className="btn default m product-item__link" href={link}>
            Подробнее
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductItem;
