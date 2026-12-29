import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isTutorial, TutorialPage } from "@/features/tutorials";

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
  if (!isTutorial(slug)) notFound();
  return <TutorialPage slug={slug} />;
}
