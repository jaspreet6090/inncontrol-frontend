"use client";

import { useEffect, useState } from "react";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerFooter,
    DrawerTrigger,
    DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import useAssignPermission from "./use-assign-permission";

/* ================= RBAC CONFIG ================= */

export const PERMISSIONS_TYPES = ["read", "write", "update", "delete"] as const;

export const PERMISSIONS_MODULES = [
    "dashboard",
    "crm",
    "tenant",
    "property",
    "dues",
    "mess",
    "setting",
    "guest",
    "expense",
] as const;


export const PERMISSIONS_SUB_MODULES = {
    dashboard: ["view"],
    crm: ["view"],
    tenant: ["create", "delete", "update", "profile", "leave"],
    property: ["view", "create", "delete", "update"],
    dues: ["view", "create", "delete", "update"],
    mess: ["view", "create", "update", "delete"],
    setting: ["view"],
    guest: ["view", "add", "delete", "update", "payment"],
    expense: ["view", "add", "update", "delete"],
} as const;



/* ================= COMPONENT ================= */

export default function PermissionsDrawer({ wardanId, permissions }: { wardanId: string, permissions: WardanPermissionMap }) {
    const [state, setState] = useState<WardanPermissionMap>({});
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (open && permissions) {
            setState(permissions);
        }
    }, [open, permissions]);
    const updatePermissions = useAssignPermission(wardanId)

    const togglePermission = <
        M extends TPermissionModule,
        S extends TPermissionSubModule<M>
    >(
        module: M,
        subModule: S,
        permission: TPermissionType
    ) => {
        setState((prev) => {
            const moduleState = prev[module] ?? {};
            const subState = moduleState[subModule] ?? [];

            return {
                ...prev,
                [module]: {
                    ...moduleState,
                    [subModule]: subState.includes(permission)
                        ? subState.filter((p) => p !== permission)
                        : [...subState, permission],
                },
            };
        });
    };

    const handleSave = () => {
        updatePermissions.mutate(state, {
            onSuccess: () => setOpen(false)
        })

    };

    return (
        <Drawer open={open} onOpenChange={(e) => {

            setOpen(e)
        }}>
            <DrawerTrigger asChild>
                <Button>Permissions</Button>
            </DrawerTrigger>

            <DrawerContent className="max-w-5xl mx-auto">
                <DrawerHeader>
                    <DrawerTitle className="text-xl">
                        Update Role Permissions
                    </DrawerTitle>
                </DrawerHeader>

                <div className="p-6 space-y-6 overflow-x-auto">
                    {PERMISSIONS_MODULES.map((module) => (
                        <div key={module} className="border rounded-xl p-4">
                            <h3 className="font-semibold text-lg capitalize mb-4">
                                {module}
                            </h3>

                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-2">Sub Module</th>
                                        {PERMISSIONS_TYPES.map((perm) => (
                                            <th
                                                key={perm}
                                                className="text-center p-2 capitalize"
                                            >
                                                {perm}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {PERMISSIONS_SUB_MODULES[module].map((sub) => (
                                        <tr key={sub} className="border-b last:border-0">
                                            <td className="p-2 capitalize font-medium">
                                                {sub}
                                            </td>

                                            {PERMISSIONS_TYPES.map((perm) => (
                                                <td key={perm} className="text-center p-2">
                                                    <Checkbox

                                                        disabled={updatePermissions.isPending}
                                                        checked={
                                                            state[module]?.[sub]?.includes(perm) ?? false
                                                        }
                                                        onCheckedChange={() =>
                                                            togglePermission(module, sub, perm)
                                                        }
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
                </div>

                <DrawerFooter className="grid grid-cols-2 gap-2">
                    <DrawerClose asChild>
                        <Button variant="outline" disabled={updatePermissions.isPending}>Cancel</Button>
                    </DrawerClose>
                    <Button onClick={handleSave} disabled={updatePermissions.isPending}>{updatePermissions.isPending ? "Saving..." : "Save"}</Button>

                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
