export const formatPKR = (n: number | string | null | undefined) => {
  const v = Number(n ?? 0);
  return "Rs. " + v.toLocaleString("en-PK", { maximumFractionDigits: 0 });
};

export const formatDate = (s: string) => new Date(s).toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" });
export const formatDateTime = (s: string) => new Date(s).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" });
