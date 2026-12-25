"use client";

import { Notifications } from "@mantine/notifications";
import { GlobalPlayerProvider } from "../hook/useGlobalPlayer";
import PageTransitionHandler from "./PageTransitionHandler";
import { LoadingProvider } from "../context/LoadingContext";
import SitePageLayout from "./SitePageLayout";
import { SharedYouTubePlayerProvider } from "./SharedYouTubePlayer";
import ServiceWorkerCleanup from "./ServiceWorkerCleanup";

// MiniPlayerを遅延読み込みし、初期レンダリングを高速化
import MiniPlayer from "./MiniPlayer";
import { SessionProvider } from "next-auth/react";
import { UserLibraryProvider } from "../context/UserLibraryContext";
import { AdminModeProvider } from "../context/AdminModeContext";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  // The session is read on each page load, and sign-in or sign-out in another
  // tab still syncs through next-auth's broadcast, so the session is not
  // refetched every time the window regains focus.
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <AdminModeProvider>
        <UserLibraryProvider>
          <GlobalPlayerProvider>
            <SharedYouTubePlayerProvider>
              <LoadingProvider>
                <Notifications position="top-right" zIndex={10000} limit={5} />
                <SitePageLayout>{children}</SitePageLayout>
                <MiniPlayer />
                <PageTransitionHandler />
                <ServiceWorkerCleanup />
              </LoadingProvider>
            </SharedYouTubePlayerProvider>
          </GlobalPlayerProvider>
        </UserLibraryProvider>
      </AdminModeProvider>
    </SessionProvider>
  );
}
