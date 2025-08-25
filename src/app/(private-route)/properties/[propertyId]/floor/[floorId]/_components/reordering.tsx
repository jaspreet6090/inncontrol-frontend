"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GripVertical } from "lucide-react"
import useSwapRooms from "../_hooks/use-swap-rooms"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface Room {
  _id: string
  roomNumber: string
}

export default function DragDropReorder({
  rooms,
  propertyId,
  floorId,
}: {
  rooms: Room[]
  propertyId: string
  floorId: string
}) {
  const [items, setItems] = useState(rooms)
  const [draggedItem, setDraggedItem] = useState<string | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [isDraggingDisabled, setIsDraggingDisabled] = useState(false)

  const swapRooms = useSwapRooms(propertyId, floorId)

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    if (isDraggingDisabled) return
    setDraggedItem(itemId)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (isDraggingDisabled) return
    e.dataTransfer.dropEffect = "move"
    setDragOverIndex(index)
  }

  const handleDragLeave = () => {
    setDragOverIndex(null)
  }

  const handleDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()
    if (!draggedItem || isDraggingDisabled) return

    const draggedIndex = items.findIndex((item) => item._id === draggedItem)
    if (draggedIndex === -1) return

    const roomId1 = items[draggedIndex]._id
    const roomId2 = items[dropIndex]._id

    // Optimistic UI reorder
    const newItems = [...items]
    const [draggedItemData] = newItems.splice(draggedIndex, 1)
    newItems.splice(dropIndex, 0, draggedItemData)
    setItems(newItems)

    // Disable dragging while API runs
    setIsDraggingDisabled(true)

    try {
      await swapRooms.mutateAsync({ roomId1, roomId2 })
    } catch (err) {
      console.error("Swap failed:", err)
      // rollback UI if needed
      setItems(items)
    } finally {
      setDraggedItem(null)
      setDragOverIndex(null)
      setIsDraggingDisabled(false)
    }
  }

  const handleDragEnd = () => {
    setDraggedItem(null)
    setDragOverIndex(null)
  }

  return (
    <Dialog onOpenChange={() => {
      setItems(rooms)
      setDraggedItem(null)
      setDragOverIndex(null)
      setIsDraggingDisabled(false)
    }
    }>
      <DialogTrigger asChild><Button variant={"outline"}>Reorder Rooms</Button></DialogTrigger>

      <DialogContent className="max-w-2xl mx-auto space-y-8 ">
        <DialogHeader className="text-center">
          <DialogTitle className="text-3xl font-bold text-foreground mb-2">Drag & Drop Rooms</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Drag a room onto another to swap their positions
          </DialogDescription>
        </DialogHeader>

        <Card>
          <CardHeader>
            <CardTitle>Rooms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {items.map((item, index) => (
                <div
                  key={item._id}
                  draggable={!isDraggingDisabled}
                  onDragStart={(e) => handleDragStart(e, item._id)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`
                    flex items-center gap-3 p-3 rounded-lg border transition-all duration-200 
                    ${draggedItem === item._id ? "opacity-50 scale-95" : "opacity-100 scale-100"}
                    ${dragOverIndex === index ? "border-primary bg-primary/5" : "border-border bg-card"}
                    ${isDraggingDisabled ? "cursor-not-allowed opacity-70" : "cursor-move"}
                  `}
                >
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <Badge variant="secondary">{index + 1}</Badge>
                  <span className="font-medium text-card-foreground">
                    Room {item.roomNumber}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <DialogFooter>
          <DialogClose asChild><Button variant="outline">Close</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
