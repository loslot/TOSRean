import { Suspense } from "react";
import { EditCoursePage } from "@/features/courses";

type Props = { params: Promise<{ id: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense>
      <EditCourse params={params} />
    </Suspense>
  );
}

async function EditCourse({ params }: Props) {
  const { id } = await params;
  return <EditCoursePage courseId={Number(id)} />;
}
