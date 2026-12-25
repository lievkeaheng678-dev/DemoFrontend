import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { ProtectedRoute, PublicOnlyRoute } from "@/components/auth/ProtectedRoute"
import { StorefrontLayout } from "@/components/layout/StorefrontLayout"
import { CartProvider } from "@/context/CartContext"
import MainLayout from "@/layouts/MainLayout"
import Home from "@/pages/Home"
import Customer from "@/pages/Customer"
import Employee from "@/pages/Employee"
import Item from "@/pages/Item"
import User from "@/pages/User"
import LoginPage from "@/pages/LoginPage"
import DataChartCustomers from "@/customers/DataChartCustomers"
import DataChartItems from "@/items/DataChartItems"
import HomePage from "@/pages/home/HomePage"
import ShopPage from "@/pages/shop/ShopPage"
import ProductDetailsPage from "@/pages/product-details/ProductDetailsPage"
import PosOrderingPage from "@/pages/pos/PosOrderingPage"
import OrderDetailsPage from "@/pages/order-details/OrderDetailsPage"
import OrderHistoryPage from "@/pages/order-history/OrderHistoryPage"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Storefront & Customer Ordering */}
              <Route element={<StorefrontLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/products/:id" element={<ProductDetailsPage />} />
                <Route path="/orders" element={<OrderHistoryPage />} />
                <Route path="/orders/:id" element={<OrderDetailsPage />} />
              </Route>

              {/* Dedicated POS Ordering View (no footer for tighter workspace) */}
              <Route element={<StorefrontLayout hideFooter />}>
                <Route path="/pos" element={<PosOrderingPage />} />
              </Route>

              {/* Auth */}
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
              </Route>

              {/* Protected Admin Management Console (unchanged) */}
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<MainLayout />}>
                  <Route index element={<Home />} />
                  <Route path="customers" element={<Customer />} />
                  <Route path="customersChart" element={<DataChartCustomers />} />
                  <Route path="employees" element={<Employee />} />
                  <Route path="items" element={<Item />} />
                  <Route path="itemsChart" element={<DataChartItems />} />
                  <Route path="users" element={<User />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster position="top-right" richColors closeButton />
        </CartProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App
