import React from "react";

export const formatTime = (timeStr: string) => {
  if (!timeStr) return "";
  const year = parseInt(timeStr.substring(0, 4));
  const month = parseInt(timeStr.substring(4, 6)) - 1;
  const day = parseInt(timeStr.substring(6, 8));
  const hour = parseInt(timeStr.substring(9, 11));
  const minute = parseInt(timeStr.substring(11, 13));

  const date = new Date(year, month, day, hour, minute);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
};

export const getSentimentBadge = (sentiment: string) => {
  // We need to return the JSX element, but this file is .ts, so we can't use JSX directly unless we rename to .tsx or use React.createElement
  // Or we can just return the props for the badge and let the component render it.
  // But NewsItem expects ReactNode.
  // Let's rename this file to .tsx or just use a simple string return and handle JSX in the component.
  // Actually, I'll just copy the logic for now to avoid complexity with JSX in utils if I don't want to change file extensions.
  // Wait, I can create .tsx file.
  return null;
};
