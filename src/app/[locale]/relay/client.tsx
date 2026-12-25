"use client";

import { Breadcrumbs } from "@mantine/core";
import { HiChevronRight } from "react-icons/hi";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { breadcrumbClasses, pageClasses } from "@/app/theme";
import type { RelayEvent } from "@/app/types/relay";

function formatEventDate(event: RelayEvent, locale: string) {
  const first = event.slots[0]?.scheduledAt;
  if (!first) return "";
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Tokyo",
  }).format(new Date(first));
}

export default function RelayIndexClient({ events }: { events: RelayEvent[] }) {
  const t = useTranslations("Relay");
  const locale = useLocale();

  return (
    <div className={pageClasses.shell}>
      <Breadcrumbs
        className={breadcrumbClasses.root}
        separator={<HiChevronRight className={breadcrumbClasses.separator} />}
      >
        <Link href="/" className={breadcrumbClasses.link}>
          HOME
        </Link>
        <Link href="/relay" className={breadcrumbClasses.link}>
          {t("breadcrumb")}
        </Link>
      </Breadcrumbs>

      <h1 className={pageClasses.heading}>{t("breadcrumb")}</h1>
      <p className={pageClasses.description}>{t("indexDescription")}</p>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {events.map((event) => {
          const songs = event.slots.reduce(
            (sum, slot) =>
              sum +
              slot.entries.filter((entry) => entry.kind === "song").length,
            0,
          );
          return (
            <li key={event.slug}>
              <Link
                href={`/relay/${event.slug}`}
                className="block rounded-xl border border-gray-200 p-4 transition hover:border-primary hover:bg-primary/5 dark:border-gray-700 dark:hover:border-pink-300"
              >
                <p className="font-bold text-gray-900 dark:text-gray-100">
                  {event.title}
                </p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  {t("eventSummary", {
                    date: formatEventDate(event, locale),
                    slots: event.slots.length,
                    songs,
                  })}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
