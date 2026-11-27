export default function ConfirmDialog({ product, deleting, onCancel, onConfirm }) {
  return (
    <div className="modal-backdrop">
      <div
        data-testid="confirm-dialog"
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
      >
        <h3>Xác nhận xoá sản phẩm</h3>
        <p>
          Bạn có chắc muốn xoá sản phẩm <strong>{product.name}</strong> ({product.sku})?
        </p>
        <div className="confirm-actions">
          <button
            type="button"
            data-testid="confirm-no"
            className="btn-edit"
            onClick={onCancel}
            disabled={deleting}
          >
            Huỷ
          </button>
          <button
            type="button"
            data-testid="confirm-yes"
            className="btn-primary"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? "Đang xoá..." : "Đồng ý"}
          </button>
        </div>
      </div>
    </div>
  );
}
