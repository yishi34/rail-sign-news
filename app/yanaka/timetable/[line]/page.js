import { notFound } from 'next/navigation';
import {
  buildLineTimetableData,
  TIMETABLE_LINE_CONFIGS,
  TIMETABLE_LINE_MAP,
} from '../../../../data/timetable-builder';
import TimetableClient from './TimetableClient';

export function generateStaticParams() {
  return TIMETABLE_LINE_CONFIGS.map((cfg) => ({ line: cfg.id }));
}

export async function generateMetadata({ params }) {
  const { line } = await params;
  const cfg = TIMETABLE_LINE_MAP[line];
  if (!cfg) return {};
  return {
    title: `架空鉄道 ${cfg.name} 駅別時刻表 | 谷中日本鉄道`,
    description: cfg.description,
    alternates: { canonical: `/yanaka/timetable/${cfg.id}` },
  };
}

export default async function LineTimetablePage({ params }) {
  const { line } = await params;
  const cfg = TIMETABLE_LINE_MAP[line];
  if (!cfg) notFound();

  const data = buildLineTimetableData(line);
  const lineTabs = TIMETABLE_LINE_CONFIGS.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    color: c.color,
  }));

  return <TimetableClient data={data} lineTabs={lineTabs} />;
}
