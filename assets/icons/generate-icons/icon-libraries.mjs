// Paths are relative to the repository root.
export default [
  {
    id: "remix",
    source: "assets/icons/remixIcon",
    include: "*",
    output: "assets/icons/remix-icon.css",
  },
  {
    id: "project",
    icons: {
      home: "remix:home-line",
      confirm: "remix:check-line",
      add: "remix:add-line",
      search: "remix:search-line",
      close: "remix:close-line",
      warning: "remix:alert-line",
      next: "remix:arrow-right-s-line",
      expand: "remix:arrow-down-s-line",
      favorite: "remix:star-line",
      favorited: "remix:star-fill",
      list: "remix:menu-line",
      grid: "remix:grid-line",
      dark: "remix:moon-line",
      fullscreen: "remix:fullscreen-line",
      download: "remix:download-line",
    },
    output: "assets/icons/project-icon.css",
  },
];
