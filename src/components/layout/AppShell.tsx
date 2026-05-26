import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-surface-0">
      <main className="flex-1 pb-24 pt-safe">{children}</main>
      <BottomNav />
    </div>
  );
}
