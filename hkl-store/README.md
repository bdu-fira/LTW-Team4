# HKL STORE

Hệ thống bán lẻ điện thoại, laptop và phụ kiện công nghệ.

## Cài đặt

```bash
npm install
npm run dev
```

## Cấu trúc

```
src/
├── assets/          # Hình ảnh, SVG
├── components/      # Components dùng chung
│   ├── AdminRoute.tsx
│   ├── BrandFilter.tsx
│   ├── CategoryMenu.tsx
│   ├── FilterToolBar.tsx
│   ├── LoginModal.tsx
│   └── Navbar.tsx
├── pages/           # Các trang
│   ├── AdminDashboard.tsx
│   ├── AdminOrders.tsx
│   ├── Cart.tsx
│   ├── CategoryPage.tsx
│   ├── Checkout.tsx
│   ├── Home.tsx
│   ├── Payment.tsx
│   ├── ProductDetail.tsx
│   └── UserProfile.tsx
├── types.ts         # TypeScript types
├── App.tsx          # Root component + routes
├── App.css          # Global styles
├── index.css        # Reset styles
└── main.tsx         # Entry point
```
