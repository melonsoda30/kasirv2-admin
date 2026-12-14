import { ActivityTimeline } from "../ActivityTimeline";
import { Drawer } from "../Drawer";
import type { CustomerDetailData } from "../../../state/customer-api";

export function CustomerActivityDrawer({
  activity,
  close,
}: {
  activity: CustomerDetailData["activity"];
  close: () => void;
}) {
  return (
    <Drawer title="Riwayat Aktivitas" close={close}>
      <ActivityTimeline items={activity} />
    </Drawer>
  );
}
