'use client'

import Error from 'next/error'

import Link from "next/link";
// Render the default Next.js 404 page when a route
// is requested that doesn't match the middleware and
// therefore doesn't have a locale associated with it.

export default function NotFound() {
  return (
    <html lang='en'>
      <body>
        {/* <Error statusCode={404} /> */}
        <main className="bg-gradient-to-r from-blue-100 to-purple-100">
          <section className="flex min-h-screen items-center justify-center px-6 py-24 sm:py-32 lg:px-8">
            <div className="text-center">
              <h1 className="mb-4 text-6xl font-bold text-primary">Not Found - 404</h1>
              <h2 className="mb-8 text-3xl font-semibold text-secondary"></h2>
              <p className="mb-8 text-xl text-secondary">Sorry, we couldn’t find the page you’re looking for.</p>
              <div className="mt-10 flex items-center justify-center gap-x-6">
                <Link prefetch={false}
                  title='Go back home'
                  href='/'
                  className="rounded-full bg-accent-primary px-6 py-3 text-lg font-medium text-white transition-all hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                >
                  Go back home
                </Link>
              </div>
            </div>
          </section>
        </main>
      </body>
    </html>
  )
}
