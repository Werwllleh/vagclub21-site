'use client'
import ProductTypes from "@/components/products/products-types";
import Breadcrumbs from "@/components/UI/breadcrumbs";
import {useProducts} from "@/hooks/useProducts";
import Loading from "@/components/loading";
import ProductItem from "@/components/products/product-item";
import AnimateSection from "@/components/blocks/animate-section";
import H1 from "@/components/UI/h1";

const ProductsPage = ({initialData = null, breadcrumbs = []}) => {

  const {data, isLoading} = useProducts(initialData);

  return (
    <div className="products ppt ppb">
      <div className="container">
        <Breadcrumbs items={breadcrumbs} />
        <H1 className="products__title pageTitle">Атрибутика</H1>
        {isLoading && !data?.products?.length && <Loading/>}
        {!isLoading && (
          <AnimateSection>
            <div className="products__content">
              <ProductTypes/>
            </div>
            {!!data.products.length && (
              <div className="products-all-list">
                <h2 className="products-all-list__title h3">Все товары</h2>
                <div className="products-all-list__grid">
                  {data?.products?.map((item) => (
                    <ProductItem key={item.id} info={item}/>
                  ))}
                </div>
              </div>
            )}
          </AnimateSection>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
