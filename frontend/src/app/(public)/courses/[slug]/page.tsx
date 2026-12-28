import { Suspense } from "react";
import { CourseDetailPage } from "@/features/catalog";

type Props = { params: Promise<{ slug: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { slug } = await params;
  return <CourseDetailPage slug={slug} />;
}
