"use client";

import { useQuery } from "@tanstack/react-query";
import { getCertificate, getMyCertificates } from "../api";

export const useMyCertificates = () => useQuery({ queryKey: ["certificates"], queryFn: getMyCertificates });
export const useCertificate = (code: string) => useQuery({ queryKey: ["certificates", code], queryFn: () => getCertificate(code) });
