import ProductTable from "../components/ProductTable";
import sampleProducts from "../data/sample.js";
export default function ProductListPage() {
  return (
    <div>
        <div className="page-header">
            <h1>Sản phẩm</h1>
            <button type='button' data-testid="add-button" className='btn-primary'>Thêm sản phẩm</button>
        </div>

        <ProductTable products={sampleProducts}></ProductTable>
    </div>
  )
}
