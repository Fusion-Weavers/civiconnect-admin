"use client";

import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, X, MapPin, Users } from "lucide-react";
import { District } from "@/lib/types";

const addOfficerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  districtId: z.string().min(1, "Please select a district"),
  avatarUrl: z.string().optional(),
  sendInvitation: z.boolean().default(true),
});

type AddOfficerFormData = z.infer<typeof addOfficerSchema>;

interface AddOfficerFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AddOfficerFormData) => Promise<void>;
  availableDistricts: District[];
  loading?: boolean;
}

export function AddOfficerForm({
  open,
  onOpenChange,
  onSubmit,
  availableDistricts,
  loading = false,
}: AddOfficerFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>("");

  const form = useForm<AddOfficerFormData>({
    resolver: zodResolver(addOfficerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      districtId: "",
      avatarUrl: "",
      sendInvitation: true,
    },
  });

  const handleSubmit = async (data: AddOfficerFormData) => {
    try {
      setIsSubmitting(true);
      await onSubmit(data);
      form.reset();
      setAvatarPreview("");
      onOpenChange(false);
    } catch (error) {
      console.error("Error creating officer:", error);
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New District Officer</DialogTitle>
          <DialogDescription>
            Create a new district officer account and assign them to a district.
            An invitation email will be sent to the officer.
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
                    Upload Photo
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
                  Optional. JPG, PNG up to 2MB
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
                    <FormDescription>
                      Invitation will be sent to this email
                    </FormDescription>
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
                    Optional. For emergency contact and notifications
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
                  <FormLabel>Assign to District *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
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
                  <FormDescription>
                    Officer will manage this district and its workers
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* District Preview */}
            {selectedDistrict && (
              <div className="p-4 border rounded-lg bg-muted/50">
                <h4 className="font-semibold mb-2">
                  District Assignment Preview
                </h4>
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
                Create Officer Account
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
