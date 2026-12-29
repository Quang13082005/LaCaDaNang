import React from "react";

export const SkeletonCard: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="laca-bento-card w-full rounded-[22px] p-4 sm:p-5 animate-pulse space-y-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="h-6 bg-sky-100/80 rounded-full w-24" />
        <div className="h-6 bg-slate-100 rounded-full w-16" />
      </div>
      <div className="h-6 bg-slate-200/90 rounded-lg w-3/4" />
      <div className="space-y-2">
        <div className="h-4 bg-slate-100 rounded w-1/2" />
        <div className="h-4 bg-slate-100 rounded w-5/6" />
      </div>
      <div className="flex flex-wrap gap-1.5 pt-1">
        <div className="h-6 bg-sky-50 rounded-full w-16" />
        <div className="h-6 bg-sky-50 rounded-full w-20" />
      </div>
      <div className="space-y-2 pt-2">
        <div className="h-11 bg-sky-100 rounded-xl w-full" />
        <div className="h-11 bg-slate-100 rounded-xl w-full" />
      </div>
    </div>
  );
};
