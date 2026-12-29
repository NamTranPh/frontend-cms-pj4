import type { MovieItem } from "../types/movie.types";

const decimal = new Intl.NumberFormat("vi-VN", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const integer = new Intl.NumberFormat("vi-VN");

export function movieRating(movie: Pick<MovieItem, "rating" | "ratingCount">) {
  const hasScore =
    typeof movie.rating === "number" &&
    Number.isFinite(movie.rating) &&
    movie.rating > 0;
  const count =
    typeof movie.ratingCount === "number" && movie.ratingCount >= 0
      ? movie.ratingCount
      : null;
  if (!hasScore) return { score: decimal.format(0), count: "" };
  return {
    score: `${decimal.format(movie.rating!)}/5`,
    count:
      count === null
        ? "Chưa rõ số lượt"
        : count === 0
          ? ""
          : `${integer.format(count)} lượt`,
  };
}
