type TPermissionType = (typeof PERMISSIONS_TYPES)[number];

type TPermissionModule = (typeof PERMISSIONS_MODULES)[number];

type TPermissionSubModule<M extends Module> =
  (typeof PERMISSIONS_SUB_MODULES)[M][number];

type WardanPermissionMap = {
  [M in TPermissionModule]?: {
    [S in TPermissionSubModule<M>]?: TPermissionType[];
  };
};
