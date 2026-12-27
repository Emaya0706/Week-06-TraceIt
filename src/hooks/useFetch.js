import { useEffect, useState } from "react";

// A reusable hook: components can ask for data without repeating fetch logic.
export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let active = true;

    async function fetchData() {
      setLoading(true);
      setError("");
      setData(null);
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("Sample reports could not be loaded.");
        const result = await response.json();
        if (active) setData(result);
      } catch {
        if (active) setError("Online samples are unavailable. Local reports still work.");
      } finally {
        clearTimeout(timer);
        if (active) setLoading(false);
      }
    }

    fetchData();
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [url, attempt]);

  function retry() {
    setAttempt((value) => value + 1);
  }

  return { data, loading, error, retry };
}
