import { createRouter, createWebHistory, RouteRecordRaw } from "vue-router";

const Overview = () => import("@/pages/home/Overview.vue");
const CV = () => import("@/pages/home/CV.vue");
const Blog = () => import("@/pages/blog/Blog.vue");
const AllPosts = () => import("@/pages/blog/AllPosts.vue");
const WorkInProgress = () => import("@/pages/home/WorkInProgess.vue");
const SpecialArticle = () => import("@/pages/SpecialArticle.vue");
const ProjectsIndex = () => import("@/pages/projects/ProjectsIndex.vue");
const CategoryIndex = () => import("@/pages/projects/CategoryIndex.vue");
const ProjectView = () => import("@/pages/projects/ProjectView.vue");
const BookReviews = () => import("@/pages/books/BookReviews.vue");
const BookReview = () => import("@/pages/books/BookReview.vue");

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "Home",
    component: Overview,
    meta: {
      title: "Home Page - Overview",
    },
  },
  {
    path: "/cv",
    name: "CV",
    component: CV,
  },
  {
    path: "/blog",
    name: "Blog",
    component: WorkInProgress,
  },
  {
    path: "/why-i-blog",
    name: "WhyIBlog",
    component: SpecialArticle,
    props: { slug: "why-i-blog", fallbackTitle: "Why I blog" },
    meta: { title: "Why I blog", scrollToTop: true },
  },
  {
    path: "/blog/special/:id",
    redirect: "/why-i-blog",
  },
  {
    path: "/blog/special",
    redirect: "/why-i-blog",
  },
  {
    path: "/blog/:site/:id",
    component: Blog,
    meta: { scrollToTop: true }
  },
  {
    path: "/blog/:site",
    component: AllPosts,
  },
  {
    path: "/projects",
    name: "Projects",
    component: ProjectsIndex,
    meta: { title: "Projects", scrollToTop: true },
  },
  {
    // Must come before /projects/:type/:id or "game-dev" would match the id
    // segment, and vue-router does not backtrack once a param route matches.
    path: "/projects/:type",
    name: "ProjectCategory",
    component: CategoryIndex,
    meta: { scrollToTop: true },
  },
  {
    path: "/projects/:type/:id",
    name: "Project",
    component: ProjectView,
    meta: { scrollToTop: true },
  },
  {
    path: "/why-i-read",
    name: "WhyIRead",
    component: SpecialArticle,
    props: { slug: "why-i-read", fallbackTitle: "Why I read" },
    meta: { title: "Why I read", scrollToTop: true },
  },
  {
    path: "/books",
    name: "Books",
    component: BookReviews,
    meta: { title: "Book Reviews", scrollToTop: true },
  },
  {
    path: "/books/:genre",
    name: "BooksByGenre",
    component: BookReviews,
    meta: { scrollToTop: true },
  },
  {
    path: "/books/:genre/:slug",
    name: "BookReview",
    component: BookReview,
    meta: { scrollToTop: true },
  },
  {
    path: "/:catchAll(.*)",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

const scrollPositions = new Map<string, number>();

function getContentArea(): HTMLElement | null {
  const elements = Array.from(document.querySelectorAll('.overflow-y-auto'))
  return elements.find(el => el.tagName === 'DIV' && el.scrollHeight > 0) || null
}

router.beforeEach((to, from) => {
  if (from.path !== to.path) {
    const contentArea = getContentArea()
    if (contentArea) {
      scrollPositions.set(from.fullPath, contentArea.scrollTop)
    }
  }
});

router.afterEach((to, from) => {
  if (from.path !== to.path) {
    const contentArea = getContentArea()
    if (!contentArea) return
    
    if (to.meta.scrollToTop) {
      contentArea.scrollTop = 0
    } else {
      const savedPosition = scrollPositions.get(to.fullPath)
      if (savedPosition !== undefined) {
        contentArea.scrollTop = savedPosition
      } else {
        contentArea.scrollTop = 0
      }
    }
  }
});

export { router };
