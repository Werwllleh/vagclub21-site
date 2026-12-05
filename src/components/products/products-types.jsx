"use client"
import Link from "next/link";
import {productsTypes} from "@/data/content";
import Image from "next/image";

const ProductTypes = () => {

  return (
    <div className="product-types">
      {productsTypes && !!productsTypes.length && (
        <ul className="product-types__list">
          {productsTypes.map((product) => {
            return (
              <li
                key={product.title}
                className={`product-types__item ${!product.active === true ? 'disabled' : ''}`}
                title={product.title}
              >
                {product.image ? (
                  <div className="product-types__image">
                    <Image
                      loading="lazy"
                      sizes="(max-width: 768px) 50vw, 300px"
                      width={300}
                      height={300}
                      src={`/images/products/${product.image}`}
                      alt={product.title || "Товар клуба"}
                    />
                  </div>
                ) : (
                  <div className="product-types__noimage">
                    No photo
                  </div>
                )}
                {product.title && (
                  <h2 className="product-types__title">{product.title}</h2>
                )}
                {product.active ? (
                  <Link
                    className="product-types__link"
                    href={`/products${product.url}`}
                    aria-label={product.title || 'Категория атрибутики'}
                  />
                ) : (
                  <div className="product-types__bg">
                    <span>{product.label}</span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  );
};

export default ProductTypes;
