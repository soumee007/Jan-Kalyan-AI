import AnalyticsHub from "@/components/AnalyticsHub";
import { BackendUnavailableNotice } from "@/components/PreviewNotice";
import { isStaticPreview } from "@/lib/deployment";

export default function AnalyticsPage() {
  return isStaticPreview ? <BackendUnavailableNotice feature="Live analytics" /> : <AnalyticsHub />;
}
