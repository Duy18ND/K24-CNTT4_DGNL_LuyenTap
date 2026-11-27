import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosClient.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ProductTable from "../components/ProductTable.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadProducts() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/products", {
        params: { page: 1, limit: 10 },
      });
      setProducts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message ?? "Không thể tải danh sách");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    api
      .get("/categories")
      .then((res) => {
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
      setProducts((prev) => prev.filter((p) => p.id !== deletedId));
      setDeleteTarget(null);
      showToast("Đã xoá sản phẩm");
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
            onClick={loadProducts}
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
