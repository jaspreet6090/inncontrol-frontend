type TWardan = {
  _id: string;
  phoneNumber: string;
  name: string;
  email: string;
  status: string;
  createdAt: string;
  propertyIds: string[];
  propertyPermissions:  Record<string, WardanPermissionMap>;
};
