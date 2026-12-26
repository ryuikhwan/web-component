// Paths are relative to the repository root.
export default [
  {
    id: "remix",
    source: "assets/icons/remixIcon",
    outputs: [
      {
        output: "assets/icons/remix-icon.css",
        include: "*",
      },
      {
        output: "assets/icons/remix-docs.css",
        include: [
          "add-line",
          "alert-line",
          "arrow-down-s-line",
          "arrow-right-s-line",
          "check-line",
          "close-line",
          "code-line",
          "download-line",
          "expand-left-right-line",
          "file-copy-line",
          "fullscreen-line",
          "grid-line",
          "home-fill",
          "home-line",
          "menu-line",
          "moon-line",
          "search-line",
          "star-fill",
          "star-line",
          "sun-line",
        ],
      },
    ],
  },
];
