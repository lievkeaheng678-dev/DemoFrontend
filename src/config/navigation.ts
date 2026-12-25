import {
  BarChart3Icon,
  LayoutDashboardIcon,
  PackageIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  StoreIcon,
  UserCheckIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  title: string
  url: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      {
        title: "Overview",
        url: "/admin",
        icon: LayoutDashboardIcon,
      },
      {
        title: "Storefront",
        url: "/",
        icon: StoreIcon,
      },
      {
        title: "POS Terminal",
        url: "/pos",
        icon: ShoppingCartIcon,
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        title: "Customers",
        url: "/admin/customers",
        icon: UsersIcon,
      },
      {
        title: "Employees",
        url: "/admin/employees",
        icon: UserCheckIcon,
      },
      {
        title: "Items",
        url: "/admin/items",
        icon: PackageIcon,
      },
      {
        title: "Users",
        url: "/admin/users",
        icon: ShieldCheckIcon,
      },
    ],
  },
  {
    label: "Analytics",
    items: [
      {
        title: "Customer Insights",
        url: "/admin/customersChart",
        icon: BarChart3Icon,
      },
      {
        title: "Item Inventory View",
        url: "/admin/itemsChart",
        icon: PackageIcon,
      },
    ],
  },
]

export interface RouteMeta {
  section: string
  title: string
}

const routeMetaMap: Record<string, RouteMeta> = {
  "/admin": { section: "Workspace", title: "Overview" },
  "/admin/customers": { section: "Management", title: "Customers" },
  "/admin/employees": { section: "Management", title: "Employees" },
  "/admin/items": { section: "Management", title: "Items" },
  "/admin/users": { section: "Management", title: "Users" },
  "/admin/customersChart": { section: "Analytics", title: "Customer Insights" },
  "/admin/itemsChart": { section: "Analytics", title: "Item Inventory View" },
}

export function getRouteMeta(pathname: string): RouteMeta {
  return routeMetaMap[pathname] ?? { section: "Workspace", title: "Dashboard" }
}
