import { createContext, useContext, useEffect, useReducer } from "react";
import { initialReports, recentDate } from "../data";
import { readStorage, useStorage } from "../hooks/useStorage";
import useFetch from "../hooks/useFetch";
import { useAuth } from "./AuthContext";
import { reportReducer } from "./reportReducer";

const ReportContext = createContext();
const key = "traceit-v2-reports";
const api = "https://dummyjson.com/products/category/smartphones?limit=2&skip=2&select=title";

export function ReportProvider({ children }) {
  const [reports, dispatch] = useReducer(reportReducer, null, () =>
    readStorage(key, initialReports()),
  );
  const { user } = useAuth();
  const storageError = useStorage(key, reports);
  const hasSamples = reports.some((report) => report.source === "api");
  const { data, loading, error, retry } = useFetch(hasSamples ? null : api);

  const invalidSamples =
    !loading &&
    !hasSamples &&
    data &&
    (!Array.isArray(data.products) ||
      !data.products.some((product) => product?.id && product?.title));
  const sampleError =
    error || (invalidSamples ? "Online samples are unavailable. Local reports still work." : "");

  // Use product titles from a public API with fictional lost-and-found details.
  useEffect(() => {
    if (!hasSamples && Array.isArray(data?.products) && data.products.length) {
      const samples = data.products
        .filter((product) => product?.id && product?.title)
        .map((product, index) => ({
          id: "api-" + product.id,
          title: product.title,
          source: "api",
          image: "phone",
          category: "Electronics",
          type: index === 0 ? "Found" : "Lost",
          description:
            index === 0
              ? "Found near the station exit. Describe the phone case or lock screen without sharing passwords."
              : "Phone left in a café near the bus stop.",
          ownerId: index === 0 ? "priya" : "arjun",
          location: index === 0 ? "Vadapalani Metro" : "Mylapore",
          date: recentDate(5 + index),
          claims: [],
          status: "Open",
        }));
      dispatch({ type: "ADD_SAMPLES", payload: samples });
    }
  }, [data, hasSamples]);

  // Attach the active user's identity to every user action.
  function send(type, payload) {
    if (user) dispatch({ type, payload, userId: user.id });
  }

  return (
    <ReportContext.Provider
      value={{ reports, send, loading, error: sampleError, retry, storageError }}
    >
      {children}
    </ReportContext.Provider>
  );
}

export function useReports() {
  return useContext(ReportContext);
}
