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
    icons: { home: "remix:home-line", confirm: "remix:check-line" },
    output: "assets/icons/project-icon.css",
  },
];
