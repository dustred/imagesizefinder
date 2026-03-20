import { unstable_setRequestLocale } from 'next-intl/server'
import { getLinkHref } from '@/src/utils/buildLink';
import Link from 'next/link';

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
              <li className="text-gray-500 dark:text-gray-400">Terms of Service</li>
            </ol>
          </nav>
        </section>


        <div className="flex flex-col lg:flex-row lg:space-x-8">
          <main className="flex-grow">
            <article className="mx-auto max-w-4xl rounded-2xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-gray-100 dark:bg-gray-900 dark:ring-gray-800">
              <div className="prose prose-slate md:prose-lg max-w-none dark:prose-invert">
                <h1 className="mx-auto">Terms of Service</h1>
                <p className="!mt-0 text-sm text-gray-500 dark:text-gray-400"><strong className="font-semibold text-gray-700 dark:text-gray-200">Last Updated:</strong> July 14, 2025</p>
                <p>Please read these Terms of Service ("Terms") carefully before using the ImageSizeFinder.com website and
                  our tool (the "Service") operated by us.</p>
                <p>Your access to and use of our Service is conditioned on your acceptance of and compliance with these
                  Terms. These Terms apply to all visitors, users, and others who access or use our Service. By accessing
                  or using our Service, you agree to be bound by these Terms. If you disagree with any part of the terms,
                  then you may not access our Service.</p>

                <h2>1. Use of Service</h2>
                <p>ImageSizeFinder.com provides a free-to-use online tool for analyzing image metadata. Our Service is
                  provided "AS IS" for your personal and commercial use, subject to these terms.</p>
                <p>You agree not to use our service for any unlawful purpose or in any way that could damage, disable, or
                  impair the service.</p>

                <h2>2. No Warranty</h2>
                <p>Our Service is provided without warranties of any kind, whether express or implied. While we strive for
                  accuracy, we do not warrant that the results of the metadata analysis will be accurate, complete,
                  reliable, or error-free. You acknowledge that you use our Service at your own risk.</p>

                <h2>3. Limitation of Liability</h2>
                <p>In no event shall ImageSizeFinder.com, nor its directors, employees, partners, agents, suppliers, or
                  affiliates, be liable for any indirect, incidental, special, consequential or punitive damages,
                  including without limitation, loss of profits, data, use, goodwill, or other intangible losses,
                  resulting from your access to or use of or inability to access or use our Service.</p>
                <p>Since our service operates entirely on the client-side and does not handle or store your data, our
                  liability is fundamentally limited.</p>

                <h2>4. Intellectual Property</h2>
                <p>Our Service and its original content (excluding data processed by users), features, and functionality are
                  and will remain the exclusive property of ImageSizeFinder.com and its licensors. Our Service is
                  protected by copyright, trademark, and other laws of both the United States and foreign countries.</p>

                <h2>5. User Responsibilities</h2>
                <p>You are solely responsible for:</p>
                <ul>
                  <li>Ensuring that your use of our service complies with these Terms.</li>
                  <li>Not uploading any illegal, harmful, or unauthorized content.</li>
                  <li>Not attempting to interfere with or disrupt our service or servers.</li>
                  <li>Using our service in accordance with applicable laws and regulations.</li>
                </ul>

                <h2>6. Governing Law</h2>
                <p>These Terms shall be governed and construed in accordance with the laws of the United States, without
                  regard to its conflict of law provisions.</p>

                <h2>7. Changes to These Terms</h2>
                <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will
                  provide notice of any changes by posting the new Terms on this page. By continuing to access or use our
                  Service after those revisions become effective, you agree to be bound by the revised terms.</p>

                <h2>8. Termination</h2>
                <p>We may, in our sole discretion, at any time and for any or no reason, discontinue our service, or any
                  part thereof. We may add, change, or remove any feature of our service at any time. We reserve the right
                  to modify or discontinue, temporarily or permanently, our service (or any part thereof) with or without
                  notice.</p>

                <h2>9. Contact Us</h2>
                <p>If you have any questions about these Terms, please contact us at <a href="mailto:support@imagesizefinder.com">support@imagesizefinder.com</a>.</p>
              </div>

              <div className="mt-8 not-prose rounded-xl bg-blue-50 p-4 sm:p-5 ring-1 ring-blue-100 dark:bg-blue-900/30 dark:ring-blue-900/40">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-blue-800 dark:text-blue-200 font-semibold">Ready to analyze your images?</p>
                    <p className="text-blue-700 dark:text-blue-300 mt-1">By using our service, you agree to these terms. Our tool is free, secure, and processes images locally.</p>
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
