import type { Metadata } from 'next';
import { TestRunner } from '@/components/test/test-runner';

export const metadata: Metadata = {
  title: 'Test (7 rozdziałów) — Kompas',
  description:
    '48-pytaniowy, lokalny test kierunku, wartości i źródeł szczęścia.',
};

export default function TestPage() {
  return <TestRunner />;
}
