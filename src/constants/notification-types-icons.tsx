import { FiBookOpen } from "react-icons/fi"; // assignment
import { FiDollarSign } from "react-icons/fi"; // payment
import { FiInfo } from "react-icons/fi"; // info
import { BsExclamationCircle } from "react-icons/bs"; // dues
import { MdAnnouncement } from "react-icons/md"; // notice
import { AiFillWarning } from "react-icons/ai"; // critical
import { MdSettings } from "react-icons/md"; // system

export const notificationIcons = {
  assignment: { icon: FiBookOpen, color: "text-purple-600" },
  payment: { icon: FiDollarSign, color: "text-green-600" },
  info: { icon: FiInfo, color: "text-blue-500" },
  dues: { icon: BsExclamationCircle, color: "text-orange-500" },
  notice: { icon: MdAnnouncement, color: "text-cyan-600" },
  critical: { icon: AiFillWarning, color: "text-red-600" },
  system: { icon: MdSettings, color: "text-gray-500" },
};
