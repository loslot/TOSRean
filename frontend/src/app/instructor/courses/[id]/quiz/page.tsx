import { Suspense } from "react";
import { QuizBuilderPage } from "@/features/quiz";

type Props = { params: Promise<{ id: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { id } = await params;
  return <QuizBuilderPage courseId={Number(id)} />;
}
