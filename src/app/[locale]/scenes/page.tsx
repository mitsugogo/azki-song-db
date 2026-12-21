import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { buildLivePageMetadata } from "@/app/[locale]/lives/liveMetadata";
import { pageClasses } from "@/app/theme";
import SceneBreadcrumbs from "./SceneBreadcrumbs";
import SceneIndexClient from "./client";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ namespace: "Scenes", locale });
  return buildLivePageMetadata({
    title: t("title"),
    description: t("description"),
    pathname: locale === "en" ? "/en/scenes" : "/scenes",
    locale,
  });
}

export default async function ScenesPage() {
  const t = await getTranslations("Scenes");
  return (
    <main className={pageClasses.shell}>
      <SceneBreadcrumbs />
      <h1 className={pageClasses.heading}>{t("title")}</h1>
      <p className={pageClasses.description}>{t("description")}</p>
      <SceneIndexClient />
    </main>
  );
}
