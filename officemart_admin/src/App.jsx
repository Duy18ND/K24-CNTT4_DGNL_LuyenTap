import { Routes, Route, Navigate } from 'react-router-dom'
import ProductListPage from './pages/ProductListPage'

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">OfficeMart Admin</div>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />}></Route>
          <Route path="/products" element={<ProductListPage />}></Route>
        </Routes>
      </main>
    </div>
  )
}