import { featureApi } from "@/lib/feature-api";
import { sampleCertificate, sampleCertificates } from "./sample";
import type { Certificate } from "./types";

/** Change to true when backend/app/Features/Certificates is finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const getMyCertificates = () => api.get<Certificate[]>("/my/certificates", sampleCertificates);
export const getCertificate = (code: string) =>
  api.get<Certificate>(`/certificates/${encodeURIComponent(code)}`, () => sampleCertificate(code));
