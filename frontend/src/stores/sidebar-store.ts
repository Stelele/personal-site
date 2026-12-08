import { NavigationMenuItem, TreeItem } from "@nuxt/ui";
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useArticlesStore } from "@/stores/aritcles-store";
import { useBooksStore } from "@/stores/books-store";

// Genres come from the tags on published reviews, so the list is not fixed. These
// are only the icons for genres known when this was written; any other gets the
// default book icon rather than no entry. Keys are genreSlug() of the CMS tag, so
// renaming a tag in the CMS drops its icon here.
const GENRE_ICONS: Record<string, string> = {
  fantasy: "i-mdi-wizard-hat",
  isekai: "i-mdi-book-open-variant",
  litrpg: "i-mdi-dice-d20",
  programming: "i-heroicons-command-line",
  "science-fiction": "i-mdi-robot-outline",
  "self-help": "i-heroicons-light-bulb",
  wuxia: "i-heroicons-fire",
};

interface Detail {
  title: string;
  icon: string;
  path: string;
  children: { name: string; path: string }[];
}

export const useSideBarStore = defineStore("SideBarStore", () => {
  const router = useRouter();
  const articlesStore = useArticlesStore();
  const booksStore = useBooksStore();
  const show = ref(false);
  const currentLink = ref<TreeItem | undefined>();

  const blogNavs = computed<Detail[]>(() => {
    return articlesStore.blogs
      .filter((blog) => blog.slug !== "special")
      .map((blog) => ({
      title: blog.name,
      icon: blog.icon,
      path: `/blog/${blog.slug}`,
      children: blog.posts.map((post) => ({
        name: post.title,
        path: `/blog/${blog.slug}/${post.id}`,
      })),
    }));
  });

  const links = computed<NavigationMenuItem[]>(() => [
    {
      label: "Home",
      icon: "i-heroicons-user",
      defaultOpen: true,
      children: [
        {
          label: "Overview",
          active: currentLink.value?.path === "/",
          path: "/",
          onSelect: () => navigateTo("/"),
        },
        {
          label: "Professional Experience",
          active: currentLink.value?.path === "/cv",
          path: "/cv",
          onSelect: () => navigateTo("/cv"),
        },
      ],
    },
    {
      label: "Blog",
      icon: "i-heroicons-document-text",
      defaultOpen: true,
      children: [
        {
          label: "Why I blog",
          icon: "i-heroicons-question-mark-circle",
          path: "/why-i-blog",
          active: currentLink.value?.path === "/why-i-blog",
          onSelect: () => navigateTo("/why-i-blog"),
        },
        ...blogNavs.value.map((detail) => ({
          label: detail.title,
          icon: detail.icon,
          path: detail.path,
          active: currentLink.value?.path === detail.path,
          onSelect: () => navigateTo(detail.path),
        })),
      ],
    },
    {
      label: "Projects",
      icon: "i-heroicons-code-bracket",
      defaultOpen: true,
      children: [
        {
          label: "Why I do projects",
          icon: "i-heroicons-question-mark-circle",
          path: "/projects",
          active: currentLink.value?.path === "/projects",
          onSelect: () => navigateTo("/projects"),
        },
        {
          label: "Business Case Projects",
          icon: "i-heroicons-briefcase",
          path: "/projects/business-case",
          active: currentLink.value?.path === "/projects/business-case",
          onSelect: () => navigateTo("/projects/business-case"),
        },
        {
          label: "Graphics Projects",
          icon: "i-ph-polygon",
          path: "/projects/graphics",
          active: currentLink.value?.path === "/projects/graphics",
          onSelect: () => navigateTo("/projects/graphics"),
        },
        {
          label: "Game Dev Projects",
          icon: "i-ph-game-controller",
          path: "/projects/game-dev",
          active: currentLink.value?.path === "/projects/game-dev",
          onSelect: () => navigateTo("/projects/game-dev"),
        },
      ],
    },
    {
      label: "Reviews of Books",
      icon: "i-heroicons-book-open",
      defaultOpen: false,
      children: [
        {
          label: "Why I read books",
          icon: "i-heroicons-question-mark-circle",
          path: "/why-i-read",
          active: currentLink.value?.path === "/why-i-read",
          onSelect: () => navigateTo("/why-i-read"),
        },
        {
          label: "All reviews",
          icon: "i-heroicons-queue-list",
          path: "/books",
          active: currentLink.value?.path === "/books",
          onSelect: () => navigateTo("/books"),
        },
        ...booksStore.genres.map((genre) => {
          const path = `/books/${genre.slug}`;
          return {
            label: genre.label,
            icon: GENRE_ICONS[genre.slug] ?? "i-heroicons-book-open",
            path,
            active: currentLink.value?.path === path,
            onSelect: () => navigateTo(path),
          };
        }),
      ],
    },
  ]);

  function init(path: string) {
    const matches: Array<[number, TreeItem]> = [];
    for (const link of links.value) {
      const child = link.children?.filter((child) => path.startsWith(child.path));
      if (child?.length) {
        matches.push(...child.map((child) => [child.path.length, child] as [number, TreeItem]));
      }
    }
    currentLink.value = matches.sort((a, b) => b[0] - a[0])[0]?.[1];
  }

  function navigateTo(path: string) {
    router.push(path);
    init(path);
  }

  return {
    show,
    links,
    blogNavs,
    navigateTo,
    init,
  };
});
