import { LuBadgeDollarSign, LuChartNoAxesCombined, LuHouse, LuLayoutDashboard, LuUsers } from "react-icons/lu";

export  const navLinks = [
    {label : "Dashboard", href : "/dashboard" , icon : <LuLayoutDashboard />},
    {label: "Properties", href: "/properties", icon : <LuHouse />},
    {label: "Guests", href: "/guests", icon : <LuUsers />},
    {label: "Finances", href: "/finances", icon : <LuBadgeDollarSign />},
    {label: "Analytics", href: "/analytics", icon : <LuChartNoAxesCombined />},
  ]