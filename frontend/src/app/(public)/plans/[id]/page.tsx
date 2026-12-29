import { Suspense } from "react";
import { CheckoutPage } from "@/features/billing";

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
  return <CheckoutPage planId={Number(id)} />;
}
