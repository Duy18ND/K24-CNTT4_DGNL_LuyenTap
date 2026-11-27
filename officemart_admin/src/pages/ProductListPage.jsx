import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ProductTable from "../components/ProductTable.jsx";
import { useToast } from "../context/ToastContext.jsx";
import useProductSearch from "../hooks/useProductSearch.js";

const LIMIT = 10;

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const urlQ = (searchParams.get("q") ?? "").trim();
  const urlCategory = searchParams.get("category") ?? "";
  const urlStatus = searchParams.get("status") ?? "";
  const rawPage = Number(searchParams.get("page") ?? 1);
  const urlPage = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchText, setSearchText] = useState(urlQ);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    data: products,
    total,
    loading,
    error,
    reload,
  } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page: urlPage,
    limit: LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  function updateUrlParams(patch, options) {
    const nextQ = patch.q !== undefined ? patch.q : urlQ;
    const nextCategory =
      patch.category !== undefined ? patch.category : urlCategory;
    const nextStatus = patch.status !== undefined ? patch.status : urlStatus;
    const nextPage = patch.page !== undefined ? patch.page : urlPage;

    const next = new URLSearchParams();
    if (nextQ) next.set("q", nextQ);
    if (nextCategory) next.set("category", nextCategory);
    if (nextStatus) next.set("status", nextStatus);
    if (nextPage > 1) next.set("page", String(nextPage));

    setSearchParams(next, options);
  }

  // Đồng bộ ô tìm kiếm khi mở trực tiếp URL hoặc bấm Back/Forward
  useEffect(() => {
    setSearchText(urlQ);
  }, [urlQ]);

  // Debounce 400ms cho ô tìm kiếm
  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === urlQ) return;
    const timerId = setTimeout(() => {
      updateUrlParams({ q: trimmed, page: 1 });
    }, 400);
    return () => clearTimeout(timerId);
  }, [searchText, urlQ]);

  // Xử lý trang không hợp lệ trên URL (vd page=-3, page=999)
  useEffect(() => {
    if (rawPage !== urlPage) {
      updateUrlParams({ page: urlPage }, { replace: true });
      return;
    }
    if (!loading && !error && urlPage > totalPages) {
      updateUrlParams({ page: totalPages }, { replace: true });
    }
  }, [rawPage, urlPage, totalPages, loading, error]);

  // Tải danh sách danh mục cho bộ lọc và ánh xạ tên trong bảng
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => {
        setCategories(res.data);
        const map = {};
        for (const c of res.data) {
          map[c.id] = c.name;
        }
        setCategoryMap(map);
      })
      .catch(() => {});
  }, []);

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const deletedId = deleteTarget.id;
      await api.delete(`/products/${deletedId}`);
      setDeleteTarget(null);
      showToast("Đã xoá sản phẩm");
      if (products.length === 1 && urlPage > 1) {
        updateUrlParams({ page: urlPage - 1 }, { replace: true });
      } else {
        reload();
      }
    } catch (err) {
      showToast(err.response?.data?.message ?? "Xoá sản phẩm thất bại");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn-primary"
          onClick={() => navigate("/products/new")}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="search"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select
          data-testid="category-filter"
          value={urlCategory}
          onChange={(e) =>
            updateUrlParams({ category: e.target.value, page: 1 })
          }
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          data-testid="status-filter"
          value={urlStatus}
          onChange={(e) =>
            updateUrlParams({ status: e.target.value, page: 1 })
          }
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {loading && (
        <div data-testid="loading" className="state-box">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div data-testid="error-message" className="state-box state-error">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn-edit"
            onClick={reload}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state" className="state-box">
          Chưa có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categoryMap={categoryMap}
          onDelete={setDeleteTarget}
        />
      )}

      {!loading && !error && total > 0 && (
        <div data-testid="pagination" className="pagination">
          <button
            type="button"
            data-testid="page-prev"
            className="btn-edit"
            disabled={urlPage <= 1}
            onClick={() => updateUrlParams({ page: urlPage - 1 })}
          >
            Trước
          </button>
          <span data-testid="page-current" className="page-current">
            {urlPage} / {totalPages}
          </span>
          <button
            type="button"
            data-testid="page-next"
            className="btn-edit"
            disabled={urlPage >= totalPages}
            onClick={() => updateUrlParams({ page: urlPage + 1 })}
          >
            Sau
          </button>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          product={deleteTarget}
          deleting={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
