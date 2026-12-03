"use client";

import AiStrategiJurusan from "../ai-strategi-jurusan/AiStrategiJurusan";
import OperatorAnalysisCalculator from "../kalkulator-analisis/AdminAnalysisCalculator";
import type { OperatorRole } from "../kalkulator-analisis/calculator";

interface AdminAiStrategiSectionProps {
  operatorRole: OperatorRole | null;
}

export default function AdminAiStrategiSection({ operatorRole }: AdminAiStrategiSectionProps) {
  if (operatorRole) {
    return <OperatorAnalysisCalculator key={operatorRole} role={operatorRole} />;
  }
  return <AiStrategiJurusan />;
}
