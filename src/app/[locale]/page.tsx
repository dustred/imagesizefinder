import HomeComponent from "./PageComponent";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale;
  return <HomeComponent locale={locale} />;
}