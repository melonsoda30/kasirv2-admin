import type { Product } from "../../state/product-api";
import type { CatalogTarget } from "./catalog/catalog-utils";
import { ExistingPlanDialog } from "./catalog/ExistingPlanDialog";
import { PlanEditorDialog } from "./catalog/PlanEditorDialog";
import { ProductEditorDialog } from "./catalog/ProductEditorDialog";

export type { CatalogTarget };

export function CatalogEditor({
  target,
  products,
  canManage,
  close,
}: {
  target: CatalogTarget;
  products: Product[];
  canManage: boolean;
  close: () => void;
}) {
  if (target.kind === "plan" && "id" in target) {
    return (
      <ExistingPlanDialog
        id={target.id}
        products={products}
        canManage={canManage}
        close={close}
      />
    );
  }
  if (!canManage) return null;
  return target.kind === "product" ? (
    <ProductEditorDialog product={target.product} close={close} />
  ) : (
    <PlanEditorDialog
      products={products}
      productId={target.productId}
      close={close}
    />
  );
}
