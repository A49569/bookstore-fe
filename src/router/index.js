import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ProductDetailView from '../views/ProductDetailView.vue'
import BooksView from '../views/BooksView.vue'
import AdminProductView from '../views/AdminProductView.vue'
import AdminProductAdd from '../views/AdminProductAdd.vue'
import AdminProductEdit from '../views/AdminProductEdit.vue'
import AdminUserView from '../views/AdminUserView.vue'
import AdminUserDetailView from '../views/AdminUserDetailView.vue'
import { useAuth } from '@/composables/useAuth'

const { getToken, checkAdminRole, checkAdminAccess, checkRouteAccess } = useAuth();

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { requiresAuth: false }
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterView.vue'),
      meta: { requiresAuth: false }
    },
    // Admin dashboard - SALES, IT, ADMIN (and others land here after login)
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/AdminDashboard.vue'),
      meta: { requiresAuth: true, requiresAdminAccess: true }
    },
    // Quản lý sách - WAREHOUSE, IT, ADMIN
    {
      path: '/admin/products',
      name: 'adminProducts',
      component: AdminProductView,
      meta: { requiresAuth: true, allowedRoles: ['ADMIN', 'IT', 'WAREHOUSE'] }
    },
    {
      path: '/admin/products/add',
      name: 'adminProductsAdd',
      component: AdminProductAdd,
      meta: { requiresAuth: true, allowedRoles: ['ADMIN', 'IT', 'WAREHOUSE'] }
    },
    {
      path: '/admin/products/edit/:id',
      name: 'adminProductsEdit',
      component: AdminProductEdit,
      meta: { requiresAuth: true, allowedRoles: ['ADMIN', 'IT', 'WAREHOUSE'] }
    },
    // Quản lý người dùng - ADMIN, IT
    {
      path: '/admin/users',
      name: 'adminUsers',
      component: AdminUserView,
      meta: { requiresAuth: true, allowedRoles: ['ADMIN', 'IT'] }
    },
    {
      path: '/admin/users/detail/:id',
      name: 'adminUsersDetail',
      component: AdminUserDetailView,
      meta: { requiresAuth: true, allowedRoles: ['ADMIN', 'IT'] }
    },
    {
      path: "/admin/products/addCategory",
      name: "AddCategory",
      component: () => import('../views/AddCategory.vue'),
      meta: { requiresAuth: true, allowedRoles: ['ADMIN', 'IT', 'WAREHOUSE'] }
    },
    // Quản lý đơn hàng - SALES, IT, ADMIN (SALES đã gộp cả kế toán)
    {
      path: '/admin/orders',
      name: 'AdminOrders',
      component: () => import('../views/AdminOrderView.vue'),
      meta: { requiresAuth: true, allowedRoles: ['ADMIN', 'IT', 'SALES'] }
    },
    // Quản lý kho - WAREHOUSE, IT, ADMIN
    {
      path: '/admin/warehouse-orders',
      name: 'WarehouseOrders',
      component: () => import('../views/WarehouseOrderView.vue'),
      meta: { requiresAuth: true, allowedRoles: ['ADMIN', 'IT', 'WAREHOUSE'] }
    },
    // Public / user routes
    {
      path: "/contact",
      name: "Contact",
      component: () => import('../views/ContactView.vue'),
    },
    {
      path: "/profile",
      name: "Profile",
      component: () => import('../views/ProfileView.vue'),
    },
    {
      path: '/cart',
      name: 'cart',
      component: () => import('../views/CartView.vue'),
      meta: { requiresAuth: true, requiresAdmin: false }
    },
    {
      path: '/book/:id',
      name: 'product-detail',
      component: ProductDetailView
    },
    {
      path: '/books',
      name: 'books',
      component: BooksView
    },
    {
      path: '/books/category/:categoryId',
      name: 'books-by-category',
      component: BooksView
    },
    {
      path: '/orders/history',
      name: 'orderHistory',
      component: () => import('@/views/OrderHistory.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/payment-success',
      name: 'PaymentSuccess',
      component: () => import('../views/PaymentSuccess.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/payment-failed', 
      name: 'PaymentFailed',
      component: () => import('../views/PaymentFailed.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('../views/NotFound.vue')
    }
  ],
})

router.beforeEach(async (to, from, next) => {
  const token = getToken();

  console.log('Navigation to:', to.path);
  console.log('Token:', token);
  console.log('Meta:', to.meta);

  if (to.meta.requiresAuth && !token) {
    next('/login');
    return;
  }

  // Legacy: strict ADMIN-only check
  if (to.meta.requiresAdmin) {
    const isAdmin = await checkAdminRole();
    if (!isAdmin) {
      next('/');
      return;
    }
  }

  // New: any admin-panel role check (no specific page restriction)
  if (to.meta.requiresAdminAccess) {
    const hasAccess = await checkAdminAccess();
    if (!hasAccess) {
      next('/');
      return;
    }
    // WAREHOUSE cannot see the dashboard — redirect them to their section
    const role = sessionStorage.getItem('userRole');
    if (role === 'WAREHOUSE') {
      next('/admin/warehouse-orders');
      return;
    }
  }

  // New: specific roles allowed for this route
  if (to.meta.allowedRoles) {
    const hasAccess = await checkRouteAccess(to.meta.allowedRoles);
    if (!hasAccess) {
      return;
    }
  }

  if (to.meta.requiresAuth === false && token) {
    const currentRole = sessionStorage.getItem('userRole');
    const STAFF_ROLES = ['ADMIN', 'IT', 'SALES', 'WAREHOUSE'];
    if (STAFF_ROLES.includes(currentRole)) {
      if (currentRole === 'WAREHOUSE') next('/admin/warehouse-orders');
      else next('/admin');
    } else {
      next('/');
    }
    return;
  }

  next();
});

export default router
