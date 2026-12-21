import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { buildLivePageMetadata } from "@/app/[locale]/lives/liveMetadata";
import { getScene, isSceneSlug } from "@/app/lib/scenes";
import { pageClasses } from "@/app/theme";
import SceneBreadcrumbs from "../SceneBreadcrumbs";
import SceneDetailClient from "./client";

type ScenePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ScenePageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isSceneSlug(slug)) return {};
  const locale = await getLocale();
  const t = await getTranslations({ namespace: "Scenes", locale });
  const name = t(`names.${slug}`);
  return buildLivePageMetadata({
    title: name,
    description: t("sceneDescription", { name }),
    pathname: locale === "en" ? `/en/scenes/${slug}` : `/scenes/${slug}`,
    locale,
  });
}

export default async function ScenePage({ params }: ScenePageProps) {
  const { slug } = await params;
  const scene = getScene(slug);
  if (!scene) notFound();
  const t = await getTranslations("Scenes");
  const name = t(`names.${scene.slug}`);
  return (
    <main className={pageClasses.shell}>
      <SceneBreadcrumbs name={name} />
      <h1 className={pageClasses.heading}>{name}</h1>
      <p className={pageClasses.description}>{t(`summaries.${scene.slug}`)}</p>
      <SceneDetailClient slug={scene.slug} />
    </main>
  );
}
