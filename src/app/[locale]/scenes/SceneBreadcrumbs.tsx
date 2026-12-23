import { Breadcrumbs } from "@mantine/core";
import { getTranslations } from "next-intl/server";
import { HiChevronRight, HiHome } from "react-icons/hi";
import { Link } from "@/i18n/navigation";
import { breadcrumbClasses } from "@/app/theme";

export default async function SceneBreadcrumbs({ name }: { name?: string }) {
  const t = await getTranslations("Scenes");
  return (
    <Breadcrumbs
      aria-label="Breadcrumb"
      className={breadcrumbClasses.root}
      separator={<HiChevronRight className={breadcrumbClasses.separator} />}
    >
      <Link href="/" className={breadcrumbClasses.link}>
        <HiHome className="mr-1.5 h-4 w-4" />
        {t("home")}
      </Link>
      {name ? (
        <Link href="/scenes" className={breadcrumbClasses.link}>
          {t("title")}
        </Link>
      ) : (
        <span className={breadcrumbClasses.link} aria-current="page">
          {t("title")}
        </span>
      )}
      {name && (
        <span className={breadcrumbClasses.link} aria-current="page">
          {name}
        </span>
      )}
    </Breadcrumbs>
  );
}
