import { useNavigate } from "react-router-dom";
import { categoryNames } from "../data/sample";

export default function ProductRow({ product, categoryMap, onDelete }) {
  const navigate = useNavigate();
  // 1. Định dạng giá
  const formattedPrice =
    new Intl.NumberFormat("vi-VN").format(product.price) + " ₫";
  // 2. Kiểm tra trạng thái active hay inactive
  const isActive = product.status === "active";
  const categoryLabel =
    (categoryMap && categoryMap[product.category]) ||
    categoryNames[product.category] ||
    product.category;

  return (
    <tr data-testid="product-row">
      {/* Cột 1: Tên */}
      <td data-label="Tên">{product.name}</td>

      {/* Cột 2: SKU */}
      <td data-label="SKU">{product.sku}</td>

      {/* Cột 3: Danh mục */}
      <td data-label="Danh mục">{categoryLabel}</td>

      {/* Cột 4: Giá */}
      <td data-label="Giá">{formattedPrice}</td>

      {/* Cột 5: Tồn kho (nếu === 0 thì hiện "Hết hàng" màu đỏ) */}
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-of-stock">Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>

      {/* Cột 6: Trạng thái (nhãn màu xanh / xám) */}
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={isActive ? "badge badge-active" : "badge badge-inactive"}
        >
          {isActive ? "Đang bán" : "Ngừng bán"}
        </span>
      </td>

      {/* Cột 7: Thao tác */}
      <td data-label="Thao tác">
        <div className="actions">
          <button
            type="button"
            data-testid="edit-button"
            className="btn-edit"
            onClick={() => navigate(`/products/${product.id}/edit`)}
          >
            Sửa
          </button>
          <button
            type="button"
            data-testid="delete-button"
            className="btn-delete"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
