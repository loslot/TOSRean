import { ApiError } from "@/lib/api-client";
import type { Certificate } from "./types";

const SAMPLE: Certificate = {
  certificate_code: "SAMPLE",
  student_name: "Sample Student",
  course_title: "Build your first web page",
  instructor_name: "Sample Instructor",
  issued_at: "2026-12-30T04:00:00Z",
};

export const sampleCertificates = () => [SAMPLE];

/** Every other code is refused, so a made-up code never looks valid. */
export function sampleCertificate(code: string) {
  if (code !== SAMPLE.certificate_code) throw new ApiError(404, "Not found");
  return SAMPLE;
}
