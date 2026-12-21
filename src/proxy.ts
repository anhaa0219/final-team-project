import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isProtected = createRouteMatcher([
  '/menu(.*)',
  '/simulation(.*)',
  '/tests(.*)',
  '/admin(.*)',
  '/pay(.*)',
  '/placement(.*)',
]);
const isLogin = createRouteMatcher(['/']);

export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();
  if (userId && isLogin(request)) return NextResponse.redirect(new URL('/menu', request.url));
  if (isProtected(request)) await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params
    '/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
