import AIDetectorComponent from "./PageComponent";

export default async function AIDetectorPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale;
  return <AIDetectorComponent locale={locale} />;
}
