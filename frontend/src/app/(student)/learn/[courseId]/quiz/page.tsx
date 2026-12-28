import { Suspense } from "react";
import { QuizPage } from "@/features/quiz";

type Props = { params: Promise<{ courseId: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { courseId } = await params;
  return <QuizPage courseId={Number(courseId)} />;
}
