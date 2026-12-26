export const ROUTES = {
  PUBLIC: {
    LOGIN: '/login',
  },
  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin/dashboard',
    MOVIES: '/admin/movies',
    MOVIE_CREATE: '/admin/movies/new',
    MOVIE_EDIT: '/admin/movies/:id/edit',
    GENRES: '/admin/genres',
    EPISODES: '/admin/episodes',
    REPORTS: '/admin/reports',
    COMMENTS: '/admin/comments',
    ACTORS: '/admin/actors',
    USERS: '/admin/users',
    MEMBERSHIP: '/admin/membership',
    PAYMENTS: '/admin/payments',
    REFUNDS: '/admin/refunds',
    PROFILE: '/admin/profile',
  },
} as const;

export type AppRoutes = typeof ROUTES;
