"use client";

import React from "react";

export function CategoryDonutChart({
  data,
}: {
  data: Array<{ name: string; value: number }>;
}) {
  const total = data.reduce((acc, d) => acc + d.value, 0);
  const colors = ["#063329", "#EA580C", "#0D9488"];
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-slate-100 dark:text-slate-800"
            strokeWidth="18"
          />
          {total > 0 &&
            data.map((item, idx) => {
              const pct = item.value / total;
              const dash = pct * circumference;
              const currentOffset = offset;
              offset += dash;
              return (
                <circle
                  key={item.name}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={colors[idx % colors.length]}
                  strokeWidth="18"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-currentOffset}
                  strokeLinecap="butt"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">{total}</span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">Documents</span>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 w-full">
        {data.map((item, idx) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div key={item.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: colors[idx % colors.length] }}
                />
                <span className="text-slate-700 dark:text-slate-300">{item.name}</span>
              </div>
              <span className="font-semibold text-slate-900 dark:text-white">
                {item.value} <span className="text-xs font-normal text-slate-500">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MonthlyBarChart({
  data,
}: {
  data: Array<{ month: string; documents: number; payments: number }>;
}) {
  const maxVal = Math.max(1, ...data.flatMap((d) => [d.documents, d.payments]));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-navy-900 dark:bg-cyanbrand-400" /> Document Expiries
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-electric-500" /> Payment Deadlines
        </span>
      </div>
      <div className="grid grid-cols-6 gap-3 items-end h-40 pt-4">
        {data.map((item) => {
          const docH = Math.round((item.documents / maxVal) * 100);
          const payH = Math.round((item.payments / maxVal) * 100);
          return (
            <div key={item.month} className="flex flex-col items-center gap-2 h-full justify-end">
              <div className="flex items-end gap-1.5 h-28 w-full justify-center">
                <div
                  title={`${item.documents} document expiries`}
                  className="w-3.5 rounded-t bg-navy-900 dark:bg-cyanbrand-400 transition-all"
                  style={{ height: `${Math.max(item.documents > 0 ? 12 : 4, docH)}%` }}
                />
                <div
                  title={`${item.payments} payment deadlines`}
                  className="w-3.5 rounded-t bg-electric-500 transition-all"
                  style={{ height: `${Math.max(item.payments > 0 ? 12 : 4, payH)}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                {item.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
