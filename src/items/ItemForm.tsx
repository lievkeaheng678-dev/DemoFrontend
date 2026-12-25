import { useEffect, useRef, useState } from "react"
import { useForm } from "@tanstack/react-form"
import { toast } from "sonner"
import * as z from "zod"
import { Upload, X } from "lucide-react"
import { ProductVisual } from "@/components/products/ProductVisual"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useCreateItem, useUpdateItem, useUploadItemImage } from "@/hooks/useItem"
import { getErrorMessage } from "@/services/lib/axios"
import type { Item } from "@/types/item"

interface Props {
  openItem: boolean
  setOpenItem: (open: boolean) => void
  item?: Item
}

const MAX_FILE_SIZE = 4 * 1024 * 1024 // 4MB

const itemSchema = z.object({
  ItemName: z.string().trim().min(1, "Item name is required"),
  Description: z.string().trim(),
  Quantity: z
    .string()
    .trim()
    .refine((val) => val !== "" && Number.isInteger(Number(val)) && Number(val) >= 0, {
      message: "Quantity must be a whole number (0 or more)",
    }),
  SalePrice: z
    .string()
    .trim()
    .refine((val) => val !== "" && Number.isFinite(Number(val)) && Number(val) >= 0, {
      message: "Sale price must be 0 or more",
    }),
})

export function ItemForm({ openItem, setOpenItem, item }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null)
      return
    }
    const objectUrl = URL.createObjectURL(selectedFile)
    setPreviewUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [selectedFile])

  const { mutate: createItemMutate, isPending: isCreating } = useCreateItem()
  const { mutate: updateItemMutate, isPending: isUpdating } = useUpdateItem()
  const { mutate: uploadItemImageMutate, isPending: isUploading } = useUploadItemImage()

  const isSaving = isCreating || isUpdating || isUploading

  const resetFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file")
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Image must be 4MB or smaller")
      return
    }

    setSelectedFile(file)
  }

  const handleBoxClick = () => {
    fileInputRef.current?.click()
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    handleFileSelect(e.dataTransfer.files)
  }

  const form = useForm({
    defaultValues: {
      ItemName: item?.ItemName ?? "",
      Description: item?.Description ?? "",
      Quantity: item?.Quantity !== undefined ? String(item.Quantity) : "0",
      SalePrice: item?.SalePrice !== undefined ? String(item.SalePrice) : "",
    },
    validators: {
      onSubmit: itemSchema,
    },
    onSubmit: async ({ value }) => {
      const payload = {
        ItemName: value.ItemName.trim(),
        Description: value.Description.trim(),
        Quantity: Number(value.Quantity),
        SalePrice: Number(value.SalePrice).toFixed(2),
      }

      const finishSuccess = (msg: string) => {
        toast.success(msg)
        setOpenItem(false)
        resetFile()
        form.reset()
      }

      if (item) {
        updateItemMutate(
          { id: item.ItemId, request: payload },
          {
            onSuccess: () => {
              if (selectedFile) {
                uploadItemImageMutate(
                  { id: item.ItemId, request: selectedFile },
                  {
                    onSuccess: () => finishSuccess("Item and image updated successfully"),
                    onError: (err) =>
                      toast.error(getErrorMessage(err, "Item updated, but image upload failed")),
                  }
                )
              } else {
                finishSuccess("Item updated successfully")
              }
            },
            onError: (err) => {
              toast.error(getErrorMessage(err, "Failed to update item"))
            },
          }
        )
      } else {
        createItemMutate(payload, {
          onSuccess: (res) => {
            const responseData = res as {
              data?: { ItemId?: number | string; itemId?: number | string; id?: number | string }
              ItemId?: number | string
              itemId?: number | string
              id?: number | string
            }
            const itemId =
              responseData?.data?.ItemId ??
              responseData?.data?.itemId ??
              responseData?.data?.id ??
              responseData?.ItemId ??
              responseData?.itemId ??
              responseData?.id

            if (itemId && selectedFile) {
              uploadItemImageMutate(
                { id: itemId, request: selectedFile },
                {
                  onSuccess: () => finishSuccess("Item created and image uploaded successfully"),
                  onError: (err) =>
                    toast.error(getErrorMessage(err, "Item created, but image upload failed")),
                }
              )
            } else {
              finishSuccess("Item created successfully")
            }
          },
          onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to create item"))
          },
        })
      }
    },
  })

  useEffect(() => {
    if (openItem) {
      resetFile()
      form.reset({
        ItemName: item?.ItemName ?? "",
        Description: item?.Description ?? "",
        Quantity: item?.Quantity !== undefined ? String(item.Quantity) : "0",
        SalePrice: item?.SalePrice !== undefined ? String(item.SalePrice) : "",
      })
    }
  }, [openItem, item, form])

  return (
    <Dialog open={openItem} onOpenChange={setOpenItem}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{item ? "Edit item" : "Create item"}</DialogTitle>
          <DialogDescription>
            {item
              ? "Update item details, stock quantity, and sale price."
              : "Add a new inventory item to your catalog."}
          </DialogDescription>
        </DialogHeader>

        <form
          id="item-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup className="gap-4">
            <form.Field name="ItemName">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Item Name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="Enter item name"
                      disabled={isSaving}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            <form.Field name="Description">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="Short description"
                      disabled={isSaving}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <form.Field name="Quantity">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Quantity</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="number"
                        min={0}
                        step={1}
                        inputMode="numeric"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="SalePrice">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Sale Price (USD)</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="number"
                        min={0}
                        step="0.01"
                        inputMode="decimal"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="0.00"
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>
          </FieldGroup>

          <div className="mt-4">
            <div
              className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-border p-6 text-center"
              onClick={handleBoxClick}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <div className="mb-2 rounded-full bg-muted p-3">
                <Upload className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-pretty text-sm font-medium text-foreground">
                Upload an item image
              </p>
              <p className="mt-1 text-pretty text-sm text-muted-foreground">
                or,{" "}
                <label
                  className="cursor-pointer font-medium text-primary hover:text-primary/90"
                  htmlFor="fileUpload"
                  onClick={(e) => e.stopPropagation()}
                >
                  click to browse
                </label>{" "}
                (4MB max)
              </p>
              <input
                accept="image/*"
                className="hidden"
                id="fileUpload"
                onChange={(e) => handleFileSelect(e.target.files)}
                ref={fileInputRef}
                type="file"
                disabled={isSaving}
              />
              {previewUrl ? (
                <div
                  className="mt-3 flex items-center gap-3 rounded-md bg-muted px-3 py-1.5 text-xs text-foreground"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={previewUrl}
                    alt={selectedFile?.name ?? "Selected item image"}
                    className="size-10 rounded object-cover"
                  />
                  <span className="max-w-[180px] truncate font-medium">
                    {selectedFile?.name}
                  </span>
                  <button
                    type="button"
                    onClick={resetFile}
                    disabled={isSaving}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Remove selected image"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : item ? (
                <div
                  className="mt-3 flex items-center gap-2 rounded-md bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ProductVisual
                    item={item}
                    size="sm"
                    showStockOverlay={false}
                    className="size-10 shrink-0 rounded border border-border/60"
                  />
                  <span>Current item picture</span>
                </div>
              ) : null}
            </div>
          </div>
        </form>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={isSaving} />}>
            Cancel
          </DialogClose>
          <Button type="submit" form="item-form" disabled={isSaving}>
            {isSaving && <Spinner className="mr-2 size-4" />}
            {item ? "Save changes" : "Create item"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ItemForm