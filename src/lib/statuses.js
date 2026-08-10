// Single source of truth for the project status system.
//
// TO ADD A NEW STATUS:
//   1. Add an entry below with a unique key.
//   2. Add a matching `.status-<key>` block in src/index.css with the color.
//   3. That's it — Cards, Table, Kanban, Timeline, and the filter chips all
//      read from this file, so nothing else needs to change.

export const STATUS_ORDER = ['planning', 'progress', 'hold', 'done', 'archived'];

export const STATUS_LABEL = {
  planning: 'Planning',
  progress: 'In progress',
  hold: 'On hold',
  done: 'Shipped',
  archived: 'Archived',
};

// Tailwind class applied to the element that "owns" the status color
// (e.g. the card, the kanban column, the timeline node). Descendants pick up
// the color via the --status-color CSS variable set in index.css.
export const STATUS_CLASS = {
  planning: 'status-planning',
  progress: 'status-progress',
  hold: 'status-hold',
  done: 'status-done',
  archived: 'status-archived',
};

// Used for the small colored dot in filter chips, where we don't want to rely
// on the CSS-variable cascade (chips aren't wrapped in a .status-* element).
export const STATUS_DOT_HEX = {
  planning: '#3fe0ff',
  progress: '#ff4fd8',
  hold: '#ffb84d',
  done: '#9dff5c',
  archived: '#a48bff',
};
