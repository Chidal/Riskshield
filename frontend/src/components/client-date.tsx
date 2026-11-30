
"use client";

import { useEffect, useState } from "react";

export default function ClientDate() {
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const formattedDate = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    setCurrentDate(formattedDate);
  }, []);

  return (
    <span className="top-date">
      {currentDate || "Loading..."}
    </span>
  );
}


export function ClientYear() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return <>{year ?? "2026"}</>;
}
