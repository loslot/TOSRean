import { Suspense } from "react";
import { CertificatePage } from "@/features/certificates";

type Props = { params: Promise<{ code: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { code } = await params;
  return <CertificatePage code={code} />;
}
