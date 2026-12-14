import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { PageHeading } from "../components/admin";
import {
  CatalogEditor,
  type CatalogTarget,
} from "../components/admin/CatalogEditor";
import { CatalogError } from "../components/admin/products/CatalogError";
import { CatalogLoading } from "../components/admin/products/CatalogLoading";
import { ProductCard } from "../components/admin/products/ProductCard";
import { Button } from "../components/ui/button";
import { adminRouteIds } from "../routes";
import { productsQuery } from "../state/product-api";

const adminRoute = getRouteApi(adminRouteIds.layout);

export default function ProductsPage() {
  const { admin } = adminRoute.useRouteContext();
  const canManage = admin?.role === "owner";
  const [target, setTarget] = useState<CatalogTarget>();
  const products = useQuery(productsQuery);
  const productList = products.data ?? [];

  return (
    <div className="min-w-0">
      <PageHeading title="Produk & Paket">
        {canManage && (
          <Button size="sm" onClick={() => setTarget({ kind: "product" })}>
            <Plus aria-hidden="true" />
            Tambah Produk
          </Button>
        )}
      </PageHeading>
      {products.isPending ? (
        <CatalogLoading label="Memuat produk" />
      ) : products.isError ? (
        <CatalogError
          error={products.error}
          retry={() => void products.refetch()}
        />
      ) : productList.length === 0 ? (
        <p className="border-t border-slate-200 py-8 text-sm text-slate-500">
          Belum ada produk.
        </p>
      ) : (
        <div className="grid min-w-0 gap-4">
          {productList.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              canManage={canManage}
              openEditor={setTarget}
            />
          ))}
        </div>
      )}
      {target && (
        <CatalogEditor
          target={target}
          products={productList}
          canManage={canManage}
          close={() => setTarget(undefined)}
        />
      )}
    </div>
  );
}
