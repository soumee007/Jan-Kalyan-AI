import SecurityCenter from "@/components/SecurityCenter";
import { BackendUnavailableNotice } from "@/components/PreviewNotice";
import { isStaticPreview } from "@/lib/deployment";

export default function SecurityPage() {
  return isStaticPreview ? <BackendUnavailableNotice feature="Live security checks" /> : <SecurityCenter />;
}
