import { unstable_setRequestLocale } from 'next-intl/server'
import Link from 'next/link';
import { getLinkHref } from '@/src/utils/buildLink';

interface PageComponentProps {
  locale: string;
}

export default function PageComponent({ locale }: PageComponentProps) {
  unstable_setRequestLocale(locale)

  return (
    <div className="min-h-screen bg-section_grey_bg ">
      <main className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb Navigation */}
        <section className="mb-6 sm:mb-8">
          <nav className="text-sm mb-6" aria-label="Breadcrumb">
            <ol className="list-none p-0 inline-flex flex-wrap">
              <li className="flex items-center">
                <Link prefetch={false} title="Home" href={getLinkHref(locale, '')} className="text-accent-primary hover:text-hover-accent flex items-center">
                  <svg
                    className='mr-2.5 h-3 w-3'
                    aria-hidden='true'
                    xmlns='http://www.w3.org/2000/svg'
                    fill='currentColor'
                    viewBox='0 0 20 20'
                  >
                    <path d='m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z' />
                  </svg>
                </Link>
              </li>
              <span className="mx-2 text-gray-500 dark:text-gray-400">/</span>
              <li className="text-gray-500 dark:text-gray-400">Privacy Policy</li>
            </ol>
          </nav>
        </section>

        <div className="flex flex-col lg:flex-row lg:space-x-8">
          <main className="flex-grow">
            <article className="mx-auto max-w-4xl rounded-2xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-gray-100 dark:bg-gray-900 dark:ring-gray-800">
              <div className="prose prose-slate md:prose-lg max-w-none dark:prose-invert">
                <h1 className="mx-auto">Privacy Policy</h1>
                <p className="!mt-0 text-sm text-gray-500 dark:text-gray-400"><strong className="font-semibold text-gray-700 dark:text-gray-200">Last Updated:</strong> August 12, 2025</p>
                <p>Welcome to ImageSizeFinder.com. Your privacy is critically important to us. This Privacy Policy explains
                  how we handle your information when you use our website and services.</p>

                <h2>1. The Core Principle: No Data Collection</h2>
                <p>ImageSizeFinder.com is designed from the ground up to be a privacy-first utility. Our core principle is
                  simple: <strong>we do not collect, store, or transmit any of your personal data or your files.</strong>
                </p>
                <p>All processing of your images, including metadata extraction and analysis, happens exclusively within
                  your own web browser on your local machine. Your files are never uploaded to our servers or any
                  third-party service. They remain on your computer at all times.</p>

                <h2>2. Information We Do Not Collect</h2>
                <p>To be perfectly clear, we do not collect:</p>
                <ul>
                  <li>Your images or files.</li>
                  <li>Any metadata contained within your images.</li>
                  <li>Your IP address or any other network information.</li>
                  <li>Personal information such as your name, email address, or location.</li>
                  <li>Usage data, analytics, or tracking information through cookies or other technologies.</li>
                </ul>

                <h2>3. How Our Service Works</h2>
                <p>Our service utilizes JavaScript libraries that run directly in your browser. When you select an image,
                  your browser reads the file from your local disk, the JavaScript code analyzes it, and the results are
                  displayed back to you. At no point does this data leave your computer.</p>
                <p><strong>Session Management:</strong> For enhanced user experience, multiple image uploads during a single
                  session are accumulated and displayed together. This allows you to build a comprehensive analysis of
                  multiple images without losing previous results. All data remains local to your browser throughout the
                  entire session.</p>

                <h2>4. Third-Party Services</h2>
                <p>We use Cloudflare to host our website and serve content efficiently. Cloudflare may collect standard,
                  anonymized traffic data as part of its service, but we do not have access to any personally identifiable
                  information through them. We do not integrate any third-party analytics or advertising services that
                  would track your behavior.</p>

                <h2>5. Changes to This Privacy Policy</h2>
                <p>We may update this Privacy Policy from time to time. Any changes will be posted on this page with an
                  updated revision date. As we do not collect your contact information, we encourage you to review this
                  policy periodically to stay informed about our privacy practices.</p>

                <h2>6. Contact Us</h2>
                <p>If you have any questions about this Privacy Policy, please feel free to contact us at <a
                  href="mailto:support@imagesizefinder.com">support@imagesizefinder.com</a>.</p>
              </div>

              <div className="mt-8 not-prose rounded-xl bg-blue-50 p-4 sm:p-5 ring-1 ring-blue-100 dark:bg-blue-900/30 dark:ring-blue-900/40">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-blue-800 dark:text-blue-200 font-semibold">Ready to analyze your images?</p>
                    <p className="text-blue-700 dark:text-blue-300 mt-1">Our tool is completely free and processes your images locally for maximum privacy protection.</p>
                  </div>
                  <Link prefetch={false} href={getLinkHref(locale, '')} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400">Start Analyzing Images</Link>
                </div>
              </div>
            </article>
          </main>
        </div>
      </main>
    </div>
  )
}
