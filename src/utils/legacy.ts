const calendar = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Shanghai",
});
export const formatZhDate = (date: Date) => calendar.format(date);

export const toLegacySegments = (id: string, date: Date) => {
  const parts = calendar.formatToParts(date);
  const path = ["year", "month", "day"].map((key) =>
    parts.find((part) => part.type === key)!.value.padStart(2, "0"),
  );
  return [...path, id.replace(/^\d{4}-\d{1,2}-\d{1,2}-/, "").toLowerCase()];
};

export const toLegacyPath = (id: string, date: Date) =>
  `/${toLegacySegments(id, date).join("/")}/`;
