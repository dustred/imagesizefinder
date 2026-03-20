import PageComponent from './PageComponent'
import { unstable_setRequestLocale } from 'next-intl/server'
  
export default async function PrivacyPolicy({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale;
  unstable_setRequestLocale(locale)
  return <PageComponent locale={locale}/>
}
