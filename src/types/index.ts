/**
 * 微信小程序 TypeScript 类型定义
 */

interface IAppOption {
  globalData: {
    baseUrl: string;
    token: string;
    userInfo: any;
    tenantId: number | null;
  };
  onLaunch(): void;
  checkLogin(): boolean;
  getUserInfo(): any;
  logout(): void;
}

interface UserInfo {
  id?: number;
  username?: string;
  realName?: string;
  phone?: string;
  avatar?: string;
  brand?: string;
}

interface ApiResponse<T = any> {
  code: number;
  data: T;
  message?: string;
}

interface PageResponse<T> {
  records: T[];
  total: number;
  page: number;
  pageSize: number;
}

interface Warehouse {
  id: number;
  warehouseName: string;
  warehouseType: string;
  address: string;
  contactName: string;
  contactPhone: string;
  status: number;
}

interface Product {
  id: number;
  productCode: string;
  productName: string;
  categoryId: number;
  categoryName: string;
  brand: string;
  unit: string;
  spec: string;
  status: number;
  imageUrl: string;
}

interface SKU {
  id: number;
  productId: number;
  skuCode: string;
  skuName: string;
  specs: string;
  costPrice: number;
  salePrice: number;
  retailPrice: number;
  unit: string;
  barcode: string;
  status: number;
}

interface Inventory {
  id: number;
  warehouseId: number;
  warehouseName: string;
  skuId: number;
  skuCode: string;
  productName: string;
  quantity: number;
  availableQuantity: number;
  lockedQuantity: number;
  avgCost: number;
}

interface Supplier {
  id: number;
  supplierCode: string;
  supplierName: string;
  contactName: string;
  contactMobile: string;
  contactEmail: string;
  address: string;
  bankName: string;
  bankAccount: string;
  paymentDays: number;
  status: number;
}

interface Customer {
  id: number;
  customerCode: string;
  customerName: string;
  customerType: string;
  customerLevel: string;
  contactName: string;
  contactMobile: string;
  creditLimit: number;
  creditDays: number;
  shippingAddress: string;
  status: number;
}

interface PurchaseOrder {
  id: number;
  orderNo: string;
  supplierId: number;
  supplierName: string;
  orderDate: string;
  totalAmount: number;
  discountAmount: number;
  status: string;
  deliveryDate: string;
  paymentMethod: string;
  contactName: string;
  contactPhone: string;
  remark: string;
}

interface SalesOrder {
  id: number;
  orderNo: string;
  customerId: number;
  customerName: string;
  orderDate: string;
  totalAmount: number;
  discountAmount: number;
  status: string;
  deliveryDate: string;
  paymentMethod: string;
  contactName: string;
  contactPhone: string;
  shippingAddress: string;
  salesmanName: string;
  remark: string;
}

interface Account {
  id: number;
  accountName: string;
  accountNo: string;
  bankName: string;
  accountType: string;
  balance: number;
  status: string;
  isDefault: string;
}
