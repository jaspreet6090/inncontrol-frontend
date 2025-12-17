"use client";

import { useState } from "react";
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

// ================= TYPES =================
type Permission = "read" | "write" | "update" | "delete";
type SubModule = string; // e.g. modify, view, pay
type Module = string; // e.g. dues, billing

// UI selection state
// dues -> modify -> [read, write]
type SelectionState = Record<Module, Record<SubModule, Permission[]>>;

// API response shape
// {
//   permissions: {
//     dues: { modify: ["read", "write"] }
//   }
// }
type ApiResponse = {
    permissions: SelectionState;
};

// ============== CONFIG ==============
// Modules -> SubModules
const MODULES: Record<Module, SubModule[]> = {
    dues: ["view", "modify"],
    billing: ["pay"],
};

const PERMISSION_OPTIONS: Permission[] = [
    "read",
    "write",
    "update",
    "delete",
];

export default function PermissionsDrawer() {
    const [state, setState] = useState<SelectionState>({});

    const togglePermission = (
        module: Module,
        subModule: SubModule,
        permission: Permission
    ): void => {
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

    const handleSave = (): void => {
        const response: ApiResponse = {
            permissions: {},
        };

        Object.entries(state).forEach(([module, subModules]) => {
            Object.entries(subModules).forEach(([subModule, perms]) => {
                if (!perms.length) return;

                if (!response.permissions[module]) {
                    response.permissions[module] = {};
                }

                response.permissions[module][subModule] = perms;
            });
        });

        console.log("Saved Permissions:", response);
    };

    return (
        <Drawer>
            <DrawerTrigger asChild>
                <Button>Permissions</Button>
            </DrawerTrigger>

            <DrawerContent className="max-w-4xl mx-auto">
                <DrawerHeader>
                    <DrawerTitle className="text-xl">Update Role Permissions</DrawerTitle>
                </DrawerHeader>

                <div className="p-6 space-y-6 overflow-x-auto">
                    {Object.entries(MODULES).map(([module, subModules]) => (
                        <div key={module} className="border rounded-xl p-4">
                            <h3 className="font-semibold text-lg capitalize mb-4">
                                {module}
                            </h3>

                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-2">Sub Module</th>
                                        {PERMISSION_OPTIONS.map((perm) => (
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
                                    {subModules.map((sub) => (
                                        <tr key={sub} className="border-b last:border-0">
                                            <td className="p-2 capitalize font-medium">{sub}</td>

                                            {PERMISSION_OPTIONS.map((perm) => (
                                                <td key={perm} className="text-center p-2">
                                                    <Checkbox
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
                        <Button variant="outline">Cancel</Button>
                    </DrawerClose>
                    <DrawerClose asChild>
                        <Button onClick={handleSave}>Save</Button>
                    </DrawerClose>

                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
