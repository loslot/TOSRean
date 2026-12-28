"use client";

import { useQuery } from "@tanstack/react-query";
import { getBadges } from "../api";

export const useBadges = () => useQuery({ queryKey: ["badges"], queryFn: getBadges });
