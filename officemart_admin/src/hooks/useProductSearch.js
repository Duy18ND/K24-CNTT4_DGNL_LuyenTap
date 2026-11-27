import { useEffect, useState } from "react";
import axios from "axios";
import api from "../api/axiosClient.js";

export default function useProductSearch({
  q = "",
  category = "",
  status = "",
  page = 1,
  limit = 10,
}) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const requestParams = { page, limit };
        const trimmedQ = String(q).trim();
        if (trimmedQ) requestParams.q = trimmedQ;
        if (category) requestParams.category = category;
        if (status) requestParams.status = status;

        const res = await api.get("/products", {
          params: requestParams,
          signal: controller.signal,
        });
        if (!active) return;
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        if (axios.isCancel(err) || err.code === "ERR_CANCELED" || !active) {
          return;
        }
        setError(
          err.response?.data?.message ?? "Không thể tải danh sách sản phẩm",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadTick]);

  function reload() {
    setReloadTick((t) => t + 1);
  }

  return { data, total, loading, error, reload };
}
