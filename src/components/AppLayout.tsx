import { ReactNode, useRef, useCallback, useEffect } from "react";
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { BrandMark } from "@/components/BrandMark";
import { ThemeToggle } from "@/components/ThemeToggle";

import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

function SwipeHandler() {
  const { setOpenMobile } = useSidebar();
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    if (touch.clientX < window.innerWidth * 0.75) {
      touchStartX.current = touch.clientX;
      touchStartY.current = touch.clientY;
    }
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartX.current;
    const dy = Math.abs(touch.clientY - touchStartY.current);
    if (dx > 50 && dy < 40) {
      setOpenMobile(true);
      touchStartX.current = null;
      touchStartY.current = null;
    }
  }, [setOpenMobile]);

  const handleTouchEnd = useCallback(() => {
    touchStartX.current = null;
    touchStartY.current = null;
  }, []);

  useEffect(() => {
    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return null;
}

function AppHeader({ isMobile }: { isMobile: boolean }) {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-border bg-background px-4 sm:px-6">
      <SidebarTrigger className="h-11 w-11 rounded-full hover:bg-accent hover:text-accent-foreground" />
      {isMobile ? <BrandMark /> : null}
      <ThemeToggle className="ml-auto hidden sm:inline-flex" />
    </header>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const isMobile = useIsMobile();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      {isMobile ? <SwipeHandler /> : null}
      <div className="relative flex min-h-screen w-full overflow-hidden">
        <AppSidebar />
        <main className="relative min-w-0 flex-1 overflow-auto">
          <AppHeader isMobile={isMobile} />
          <div className="mx-auto max-w-[1320px] p-4 pb-12 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}
