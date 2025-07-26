"use client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useCallback } from "react";
export function ConfirmationDialog({
    children,
    onConfirm,
    title,
    description,
    buttonComponent,
  }: {
    children: React.ReactNode;
    onConfirm?: () => void;
    title?: string;
    description?: string;
    buttonComponent?: React.ReactNode;
  }) {
    const handleConfirm = useCallback(() => {
      if (onConfirm) {
        onConfirm();
      }
    }, [onConfirm]);
    return (
      <AlertDialog>
        <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title || "Are you sure?"}</AlertDialogTitle>
            <AlertDialogDescription>
             {
                description || "This action cannot be undone. This will permanently delete your data from our servers."
             }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-4">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {
              buttonComponent ? (
                <AlertDialogAction onClick={handleConfirm} className="w-full" asChild>{buttonComponent}</AlertDialogAction>
              ) : (
                <AlertDialogAction onClick={handleConfirm}>Continue</AlertDialogAction>
              )
            }
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }
  