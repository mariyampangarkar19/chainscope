import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './Layout'
import { HomePage } from '../pages/HomePage'
import { TransactionPage } from '../pages/TransactionPage'
import { AddressPage } from '../pages/AddressPage'
import { NotFoundPage } from '../pages/NotFoundPage'

// Hash routing keeps deep links working on static hosting (GitHub Pages)
// without any server rewrite rules.
export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="tx/:signature" element={<TransactionPage />} />
          <Route path="address/:address" element={<AddressPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
