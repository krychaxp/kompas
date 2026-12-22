import type { Metadata } from 'next';
import { TestRunner } from '@/components/test/test-runner';

export const metadata: Metadata = {
  title: 'Test (7 rozdziałów) — Kompas',
  description:
    '48-pytaniowy, lokalny test kierunku, wartości i źródeł szczęścia.',
};

interface TestPageProps {
  searchParams: Promise<{ demo?: string }>;
}

export default async function TestPage({ searchParams }: TestPageProps) {
  const params = await searchParams;
  const initialDemoMode = params.demo === '1';

  return <TestRunner initialDemoMode={initialDemoMode} />;
}
