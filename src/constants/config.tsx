import { LuBadgeDollarSign, LuChartNoAxesCombined, LuHouse, LuLayoutDashboard, LuUsers } from "react-icons/lu";
import { FaMoneyBillTransfer } from "react-icons/fa6";
export  const navLinks = [
    {label : "Dashboard", href : "/dashboard" , icon : <LuLayoutDashboard />},
    {label: "Properties", href: "/properties", icon : <LuHouse />},
    {label: "Guest", href: "/guest", icon : <LuUsers />},
    {label: "Expenses", href: "/expenses", icon : <FaMoneyBillTransfer />},
    {label: "Finance", href: "/finance", icon : <LuBadgeDollarSign />},
    {label: "Analytics", href: "/analytics", icon : <LuChartNoAxesCombined />},
  ]


  export const floorOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

  export const propertyType = ["Hostel","Pg","Flat"]