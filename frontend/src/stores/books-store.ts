import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { getPublicBlog, getPublicPosts, type PublicPost } from "@/services/public-cms";

/** The CMS blog that holds the book reviews. */
const BOOKS_BLOG_SLUG = "books";

export interface BookGenre {
  slug: string;
  label: string;
  count: number;
}

/** "Science Fiction" -> "science-fiction", so a tag can sit in a URL. */
export function genreSlug(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const useBooksStore = defineStore("BooksStore", () => {
  const reviews = ref<PublicPost[]>([]);
  const contentType = ref<"markdown" | "html">("markdown");
  const isLoading = ref(false);
  const hasFailed = ref(false);
  // "not yet requested" is distinct from "requested and there were none", so an
  // empty list is not shown while the request is still in flight.
  const isLoaded = ref(false);

  async function update(): Promise<void> {
    if (isLoading.value) return;
    isLoading.value = true;
    hasFailed.value = false;
    try {
      const blog = await getPublicBlog(BOOKS_BLOG_SLUG);
      if (!blog) {
        // Otherwise a renamed blog looks exactly like one with nothing published.
        console.warn(`The CMS has no "${BOOKS_BLOG_SLUG}" blog, so there are no book reviews.`);
      }
      contentType.value = blog?.contentType === "html" ? "html" : "markdown";
      reviews.value = blog ? await getPublicPosts(blog.id) : [];
      isLoaded.value = true;
    } catch (error) {
      hasFailed.value = true;
      console.error("Failed to load book reviews", error);
    } finally {
      isLoading.value = false;
    }
  }

  /** Every distinct tag on a published review is a genre; nothing is hardcoded. */
  const genres = computed<BookGenre[]>(() => {
    const bySlug = new Map<string, BookGenre>();
    for (const review of reviews.value) {
      const slug = genreSlug(review.tag);
      if (!slug) continue;
      const genre = bySlug.get(slug);
      if (genre) genre.count++;
      else bySlug.set(slug, { slug, label: review.tag.trim(), count: 1 });
    }
    return [...bySlug.values()].sort((a, b) => a.label.localeCompare(b.label));
  });

  function findGenre(slug: string): BookGenre | undefined {
    return genres.value.find((g) => g.slug === slug);
  }

  function getReviewsByGenre(slug: string): PublicPost[] {
    return reviews.value.filter((r) => genreSlug(r.tag) === slug);
  }

  /**
   * A review is found only under its own genre, so each review has one URL and a
   * mistyped genre is a not-found rather than a page with a bogus breadcrumb.
   */
  function findReview(genre: string, slug: string): PublicPost | undefined {
    return reviews.value.find((r) => r.slug === slug && genreSlug(r.tag) === genre);
  }

  return {
    reviews,
    contentType,
    genres,
    isLoading,
    isLoaded,
    hasFailed,
    update,
    findGenre,
    getReviewsByGenre,
    findReview,
  };
});
