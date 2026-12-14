import { Button } from "../../ui/button";
import { ErrorToast } from "../../ui/sonner";

export function CatalogError({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return (
    <>
      <ErrorToast error={error} title="Katalog gagal dimuat." />
      <Button size="sm" variant="outline" onClick={retry}>
        Coba lagi
      </Button>
    </>
  );
}
