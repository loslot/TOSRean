import { Suspense } from "react";
import { LessonPlayerPage } from "@/features/learning";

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
  return <LessonPlayerPage courseId={Number(courseId)} />;
}
