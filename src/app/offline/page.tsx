import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-0 px-6 text-center">
      <p className="text-primary text-sm font-medium mb-2">Offline</p>
      <h1 className="text-2xl font-semibold text-on-surface-strong mb-2">You&apos;re offline</h1>
      <p className="text-on-surface-muted text-sm mb-6 max-w-xs">
        Recent data is still available. Reconnect to sync when cloud features arrive.
      </p>
      <Link href="/">
        <Button>Go to Dashboard</Button>
      </Link>
    </div>
  );
}
