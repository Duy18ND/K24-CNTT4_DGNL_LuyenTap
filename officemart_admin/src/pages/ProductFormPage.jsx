import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import { useToast } from "../context/ToastContext.jsx";

const SKU_REGEX = /^[A-Z]{3}-\d{4}$/;

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    status: "active",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    setNotFound(false);
    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name ?? "",
          sku: p.sku ?? "",
          category: p.category ?? "",
          price: String(p.price ?? ""),
          stock: String(p.stock ?? ""),
          status: p.status ?? "active",
        });
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setNotFound(true);
        }
      })
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", general: "" }));
  }

  function validate() {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    if (trimmedName.length < 3 || trimmedName.length > 100) {
      nextErrors.name = "Tên sản phẩm phải từ 3 đến 100 ký tự";
    }
    if (!SKU_REGEX.test(form.sku)) {
      nextErrors.sku = "SKU phải đúng dạng ABC-1234 (3 chữ in hoa, gạch ngang, 4 chữ số)";
    }
    if (!form.category) {
      nextErrors.category = "Vui lòng chọn danh mục";
    }
    const priceStr = String(form.price).trim();
    const priceNum = Number(priceStr);
    if (priceStr === "" || Number.isNaN(priceNum) || priceNum <= 0) {
      nextErrors.price = "Giá phải là số lớn hơn 0";
    }
    const stockStr = String(form.stock).trim();
    const stockNum = Number(stockStr);
    if (stockStr === "" || !Number.isInteger(stockNum) || stockNum < 0) {
      nextErrors.stock = "Tồn kho phải là số nguyên không âm";
    }
    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        status: form.status,
      };

      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast("Đã cập nhật sản phẩm");
      } else {
        await api.post("/products", payload);
        showToast("Đã thêm sản phẩm");
      }
      navigate("/products");
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if ((status === 409 || status === 400) && data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else if (status === 404) {
        setNotFound(true);
      } else {
        setErrors((prev) => ({
          ...prev,
          general: data?.message ?? "Có lỗi xảy ra, vui lòng thử lại",
        }));
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div data-testid="loading" className="state-box">
        Đang tải thông tin sản phẩm...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="state-box state-error">
        <p>Không tìm thấy sản phẩm</p>
        <button
          type="button"
          className="btn-edit"
          onClick={() => navigate("/products")}
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>{isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>
        <button
          type="button"
          className="btn-edit"
          onClick={() => navigate("/products")}
        >
          Quay lại
        </button>
      </div>

      <form
        data-testid="product-form"
        className="product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} />
          {errors.name && (
            <p data-testid="field-error-name" className="field-error">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            placeholder="Ví dụ: KEY-1234"
            value={form.sku}
            onChange={handleChange}
          />
          {errors.sku && (
            <p data-testid="field-error-sku" className="field-error">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p data-testid="field-error-category" className="field-error">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá (₫)</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && (
            <p data-testid="field-error-price" className="field-error">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && (
            <p data-testid="field-error-stock" className="field-error">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        {errors.general && <p className="field-error">{errors.general}</p>}

        <div className="form-actions">
          <button
            type="submit"
            data-testid="submit-button"
            className="btn-primary"
            disabled={saving}
          >
            {saving ? "Đang lưu..." : "Lưu sản phẩm"}
          </button>
        </div>
      </form>
    </div>
  );
}
