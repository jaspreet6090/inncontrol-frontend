import {
  LuBadgeDollarSign,
  LuHouse,
  LuLayoutDashboard,
  LuSettings,
  LuUsers,
} from "react-icons/lu";

import { GiReceiveMoney, GiPayMoney } from "react-icons/gi";
import {
  FaMoneyBillTransfer,
  FaMoneyBillTrendUp,
  FaMoneyCheck,
  FaPeopleGroup,
} from "react-icons/fa6";
import { MdBed, MdOutlineAutoGraph, MdOutlineSecurity } from "react-icons/md";
import { TbTransactionRupee } from "react-icons/tb";
import { CgArrowsBreakeH } from "react-icons/cg";
import { GiForkKnifeSpoon } from "react-icons/gi";

export const navLinks = [
  { label: "Dashboard", href: "/dashboard", icon: <LuLayoutDashboard /> },
  { label: "Properties", href: "/properties/property-stats", icon: <LuHouse /> },
  { label: "Guest", href: "/guest", icon: <LuUsers /> },
  { label: "Expenses", href: "/expenses", icon: <FaMoneyBillTransfer /> },
  { label: "Financial", href: "/financial", icon: <LuBadgeDollarSign /> },
  { label: "CRM", href: "/crm", icon: <FaPeopleGroup /> },
  { label: "Mess", href: "/mess", icon: <GiForkKnifeSpoon /> },
  { label: "Settings", href: "/settings", icon: <LuSettings /> },
];

export const homeNavLinks = [
  { label: "Dashboard", href: "/dashboard", icon: <LuLayoutDashboard /> },
  { label: "Properties", href: "/properties", icon: <LuHouse /> },
  { label: "Financial", href: "/financial", icon: <LuBadgeDollarSign /> },
]
export const floorOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const propertyType = ["Hostel", "PG", "Flat", "Shopping Complex"];

export const dashboardMetricsIcon = {
  "0": <FaMoneyBillTrendUp />,
  "1": <FaMoneyBillTransfer />,
  "2": <FaMoneyCheck />,
  "3": <GiReceiveMoney />,
  "4": <GiPayMoney />,
  "5": <MdOutlineSecurity />,
  "6": <TbTransactionRupee />,
  "7": <TbTransactionRupee />,
  "8": <MdOutlineAutoGraph />,
  "9": <MdBed />,
  "10": <MdBed />,
  "11": <MdBed />,
  "12": <MdBed />,
  "13": <MdBed />,
  "14": <CgArrowsBreakeH />,
};
