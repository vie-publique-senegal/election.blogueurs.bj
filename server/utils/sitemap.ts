export const normalizeSitemapDate = (value?: string | null) => {
  if (!value) {
    return undefined;
  }

  return value.split("T")[0];
};

export const getLatestSitemapDate = (
  items: Array<{ date_updated?: string | null; date_created?: string | null; publish_date?: string | null; date_published?: string | null }> = []
) => {
  const dates = items
    .map((item) => item.date_updated || item.publish_date || item.date_published || item.date_created)
    .filter((value): value is string => Boolean(value))
    .sort((left, right) => right.localeCompare(left));

  return normalizeSitemapDate(dates[0]);
};
