"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, X, MapPin, Users, AlertTriangle } from "lucide-react";
import { User, District } from "@/lib/types";
import { Alert, AlertDescription } from "@/components/ui/alert";

const editOfficerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  districtId: z.string().min(1, "Please select a district"),
  avatarUrl: z.string().optional(),
});

type EditOfficerFormData = z.infer<typeof editOfficerSchema>;

interface EditOfficerFormProps {
  officer: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (officerId: string, data: EditOfficerFormData) => Promise<void>;
  availableDistricts: District[];
  currentDistrict?: District;
  loading?: boolean;
}

export function EditOfficerForm({
  officer,
  open,
  onOpenChange,
  onSubmit,
  availableDistricts,
  currentDistrict,
  loading = false,
}: EditOfficerFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>("");

  const form = useForm<EditOfficerFormData>({
    resolver: zodResolver(editOfficerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      districtId: "",
      avatarUrl: "",
    },
  });

  // Update form when officer changes
  useEffect(() => {
    if (officer) {
      form.reset({
        name: officer.name,
        email: officer.email,
        phone: officer.phone || "",
        districtId: officer.districtId || "",
        avatarUrl: officer.avatarUrl || "",
      });
      setAvatarPreview(officer.avatarUrl || "");
    }
  }, [officer, form]);

  const handleSubmit = async (data: EditOfficerFormData) => {
    if (!officer) return;

    try {
      setIsSubmitting(true);
      await onSubmit(officer.id, data);
      onOpenChange(false);
    } catch (error) {
      console.error("Error updating officer:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarPreview(result);
        form.setValue("avatarUrl", result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearAvatar = () => {
    setAvatarPreview("");
    form.setValue("avatarUrl", "");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const selectedDistrict = availableDistricts.find(
    (d) => d.id === form.watch("districtId")
  );

  const isDistrictChanging =
    currentDistrict &&
    selectedDistrict &&
    currentDistrict.id !== selectedDistrict.id;

  if (!officer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit District Officer</DialogTitle>
          <DialogDescription>
            Update officer information and district assignment.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            {/* Avatar Upload */}
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={avatarPreview} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                  {form.watch("name") ? getInitials(form.watch("name")) : "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      document.getElementById("avatar-upload")?.click()
                    }
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Change Photo
                  </Button>
                  {avatarPreview && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={clearAvatar}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG up to 2MB
                </p>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address *</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="john.doe@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    For emergency contact and notifications
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* District Assignment */}
            <FormField
              control={form.control}
              name="districtId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>District Assignment *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a district" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableDistricts.length === 0 ? (
                        <div className="p-4 text-center text-muted-foreground">
                          No available districts found
                        </div>
                      ) : (
                        availableDistricts.map((district) => (
                          <SelectItem key={district.id} value={district.id}>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              <span>{district.name}</span>
                              <Badge variant="outline" className="ml-auto">
                                {district.workers.length} workers
                              </Badge>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* District Change Warning */}
            {isDistrictChanging && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>District Change Warning:</strong> Moving this officer
                  from <strong>{currentDistrict.name}</strong> to{" "}
                  <strong>{selectedDistrict.name}</strong> will transfer all
                  their current responsibilities and worker assignments to the
                  new district.
                </AlertDescription>
              </Alert>
            )}

            {/* Current District Info */}
            {currentDistrict && !isDistrictChanging && (
              <div className="p-4 border rounded-lg bg-muted/50">
                <h4 className="font-semibold mb-2">Current District</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">District:</span>
                    <p className="font-medium">{currentDistrict.name}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Workers:</span>
                    <p className="font-medium flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {currentDistrict.workers.length}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Total Issues:</span>
                    <p className="font-medium">{currentDistrict.totalIssues}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      Completion Rate:
                    </span>
                    <p className="font-medium">
                      {currentDistrict.completionRate.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* New District Preview */}
            {selectedDistrict && isDistrictChanging && (
              <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <h4 className="font-semibold mb-2">New District Assignment</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">District:</span>
                    <p className="font-medium">{selectedDistrict.name}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Workers:</span>
                    <p className="font-medium flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {selectedDistrict.workers.length}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Total Issues:</span>
                    <p className="font-medium">
                      {selectedDistrict.totalIssues}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      Completion Rate:
                    </span>
                    <p className="font-medium">
                      {selectedDistrict.completionRate.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || availableDistricts.length === 0}
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Update Officer
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
