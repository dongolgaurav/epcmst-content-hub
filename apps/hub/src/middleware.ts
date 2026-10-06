import { defineMiddleware } from "astro:middleware";

// Each folder under src/pages has a README.md for developers. Astro publishes any
// .md file in src/pages as a page, so without this check the internal notes
// would be public at /resources/.../README. Those paths return 404.
export const onRequest = defineMiddleware(async (context, next) => {
  if (/\/README\/?$/i.test(context.url.pathname)) {
    return new Response(null, { status: 404 });
  }
  return next();
});
