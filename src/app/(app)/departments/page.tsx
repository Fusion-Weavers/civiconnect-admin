'use client';
import { useEffect, useState } from 'react';
import { collection, onSnapshot, addDoc, doc, updateDoc, setDoc, deleteDoc, writeBatch, query, orderBy, getDocs, where } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth as firebaseAuth } from '@/lib/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Department, User } from '@/lib/types';
import { PlusCircle, Edit, Loader2, UserPlus, MoreHorizontal, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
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
} from "@/components/ui/alert-dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from '@/components/ui/dropdown-menu';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';

const departmentFormSchema = z.object({
  name: z.string().min(3, { message: "Department name must be at least 3 characters." }),
  headId: z.string().nonempty({ message: "You must select a department head." }),
});

const officerFormSchema = z.object({
    name: z.string().min(3, { message: "Name must be at least 3 characters." }),
    email: z.string().email({ message: "Please enter a valid email address." }),
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

function EditDepartmentDialog({ department, users, onUpdate, children }: { department: Department, users: User[], onUpdate: (deptId: string, data: { name: string; headId: string; }) => void, children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof departmentFormSchema>>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: department.name,
      headId: department.headId,
    },
  });

  const potentialHeads = users.filter(u => u.role === 'dept_head' || u.role === 'super_admin');

  const handleSubmit = (values: z.infer<typeof departmentFormSchema>) => {
    onUpdate(department.id, values);
    toast({
        title: "Department Updated",
        description: `The "${values.name}" department has been successfully updated.`,
    });
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {department.name}</DialogTitle>
          <DialogDescription>Update the department's name and head.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
             <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Public Works" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="headId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department Head</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a user to lead the department" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {potentialHeads.map(user => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name} ({user.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function ManageOfficersDialog({ department, users, onUpdate, children }: { department: Department, users: User[], onUpdate: (deptId: string, officerIds: string[]) => void, children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOfficers, setSelectedOfficers] = useState<string[]>(department.officerIds || []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableOfficers = users.filter(u => u.role === 'field_officer' && (!u.departmentId || u.departmentId === department.id));
  
  const currentOfficers = users.filter(u => department.officerIds?.includes(u.id));
  const officersToShow = [...currentOfficers, ...availableOfficers.filter(officer => !currentOfficers.find(co => co.id === officer.id))];


  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onUpdate(department.id, selectedOfficers);
    setIsSubmitting(false);
    setIsOpen(false);
  };

  const handleCheckboxChange = (officerId: string) => {
    setSelectedOfficers(prev =>
      prev.includes(officerId) ? prev.filter(id => id !== officerId) : [...prev, officerId]
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage Officers for {department.name}</DialogTitle>
          <DialogDescription>Assign or unassign officers from this department.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            <h4 className="font-medium">Officers</h4>
            <div className="space-y-2">
                {officersToShow.map(officer => (
                    <div key={officer.id} className="flex items-center space-x-2">
                        <Checkbox
                            id={`officer-${officer.id}`}
                            checked={selectedOfficers.includes(officer.id)}
                            onCheckedChange={() => handleCheckboxChange(officer.id)}
                        />
                        <label htmlFor={`officer-${officer.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {officer.name} ({officer.email})
                        </label>
                    </div>
                ))}
                {officersToShow.length === 0 && (
                    <p className="text-sm text-muted-foreground">No field officers available. You can add users with the 'field_officer' role.</p>
                )}
            </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
             {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AddOfficerDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof officerFormSchema>>({
    resolver: zodResolver(officerFormSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onAddOfficer = async (values: z.infer<typeof officerFormSchema>) => {
    setIsSubmitting(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(firebaseAuth, values.email, values.password);
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        name: values.name,
        email: values.email,
        role: 'field_officer',
        avatarUrl: `https://picsum.photos/seed/${user.uid}/100/100`,
        departmentId: '',
      });

      toast({
        title: "Officer Created",
        description: `The account for "${values.name}" has been successfully created.`,
      });
      form.reset();
      setIsOpen(false);
    } catch (error: any) {
      console.error("Error creating officer: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.code === 'auth/email-already-in-use' 
            ? "This email address is already in use."
            : "Could not create the officer. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="border-2 border-teal-200 dark:border-teal-700 bg-white/80 dark:bg-slate-800/80 hover:border-teal-400 dark:hover:border-teal-400 hover:bg-gradient-to-r hover:from-teal-50 hover:to-blue-50 dark:hover:from-teal-900/30 dark:hover:to-blue-900/30 text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200 transition-all duration-200 font-semibold shadow-md hover:shadow-lg transform hover:scale-105">
          <UserPlus className="mr-2 h-4 w-4" /> Add Officer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Officer</DialogTitle>
          <DialogDescription>
            Create a new user account for a field officer.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onAddOfficer)} className="space-y-4">
             <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                    <Input placeholder="e.g. Jane Doe" {...field} />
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
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                    <Input type="email" placeholder="e.g. officer@civitas.gov" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                    <Input type="password" placeholder="Enter a secure password" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Officer
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}


export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof departmentFormSchema>>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: "",
      headId: "",
    },
  });

  useEffect(() => {
    const seedAndFetchData = async () => {
      setLoading(true);
      
      // Seed departments with order
      const defaultDepartments = [
        { name: "Public Works", order: 1 },
        { name: "Utilities", order: 2 },
        { name: "Parks & Rec", order: 3 },
        { name: "Public Safety", order: 4 },
        { name: "Code Enforcement", order: 5 },
        { name: "Other", order: 6 },
      ];

      const deptsCollectionRef = collection(db, 'departments');
      const existingDeptsSnapshot = await getDocs(deptsCollectionRef);
      const existingDepts = existingDeptsSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Department));
      const existingDeptNames = existingDepts.map(d => d.name);
      
      const batch = writeBatch(db);
      let needsDeptSeeding = false;

      for (const dept of defaultDepartments) {
        const existingDept = existingDepts.find(d => d.name === dept.name);
        if (!existingDept) {
          needsDeptSeeding = true;
          const newDeptRef = doc(deptsCollectionRef);
          batch.set(newDeptRef, {
            name: dept.name,
            order: dept.order,
            headId: '', // Placeholder
            officerIds: [],
          });
        } else if (existingDept.order !== dept.order) {
          needsDeptSeeding = true;
          const docRef = doc(db, 'departments', existingDept.id);
          batch.update(docRef, { order: dept.order });
        }
      }

      if (needsDeptSeeding) {
        await batch.commit();
        console.log("Department seeding/ordering complete.");
      }

      // Seed officers
      const seedOfficers = async () => {
        const checkUserEmail = "anil.khanna@sanitation.civic.in";
        const usersQuery = query(collection(db, 'users'), where('email', '==', checkUserEmail));
        const checkUserSnapshot = await getDocs(usersQuery);
        if (!checkUserSnapshot.empty) {
          console.log("Officer data appears to be seeded already.");
          return;
        }

        console.log("Seeding officer data...");
        const officerData = [
          { name: "Anil Khanna", email: "anil.khanna@sanitation.civic.in", password: "Officer@123" },
          { name: "Meera Joshi", email: "meera.joshi@sanitation.civic.in", password: "Officer@123" },
          { name: "Ravi Malhotra", email: "ravi.malhotra@sanitation.civic.in", password: "Officer@123" },
          { name: "Kiran Nair", email: "kiran.nair@publicworks.civic.in", password: "Officer@123" },
          { name: "Suresh Iyer", email: "suresh.iyer@publicworks.civic.in", password: "Officer@123" },
          { name: "Nisha Kapoor", email: "nisha.kapoor@publicworks.civic.in", password: "Officer@123" },
          { name: "Vikram Rao", email: "vikram.rao@streetlights.civic.in", password: "Officer@123" },
          { name: "Pooja Deshmukh", email: "pooja.deshmukh@streetlights.civic.in", password: "Officer@123" },
          { name: "Rahul Sinha", email: "rahul.sinha@waterworks.civic.in", password: "Officer@123" },
          { name: "Sneha Bhat", email: "sneha.bhat@waterworks.civic.in", password: "Officer@123" },
          { name: "Aakash Choudhary", email: "aakash.choudhary@waterworks.civic.in", password: "Officer@123" },
          { name: "Deepa Reddy", email: "deepa.reddy@parks.civic.in", password: "Officer@123" },
          { name: "Mohit Agarwal", email: "mohit.agarwal@parks.civic.in", password: "Officer@123" },
          { name: "Farhan Ali", email: "farhan.ali@traffic.civic.in", password: "Officer@123" },
          { name: "Sunita Das", email: "sunita.das@traffic.civic.in", password: "Officer@123" },
        ];

        const deptsSnapshot = await getDocs(collection(db, 'departments'));
        const departmentsFromDB = deptsSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Department));

        const deptMap: { [key: string]: string | undefined } = {
          sanitation: departmentsFromDB.find(d => d.name === 'Public Works')?.id,
          publicworks: departmentsFromDB.find(d => d.name === 'Public Works')?.id,
          streetlights: departmentsFromDB.find(d => d.name === 'Utilities')?.id,
          waterworks: departmentsFromDB.find(d => d.name === 'Utilities')?.id,
          parks: departmentsFromDB.find(d => d.name === 'Parks & Rec')?.id,
          traffic: departmentsFromDB.find(d => d.name === 'Public Safety')?.id,
        };

        const deptsToUpdate: { [key: string]: string[] } = {};

        for (const officer of officerData) {
          try {
            const userCredential = await createUserWithEmailAndPassword(firebaseAuth, officer.email, officer.password);
            const user = userCredential.user;

            const subdomain = officer.email.split('@')[1].split('.')[0];
            const departmentId = deptMap[subdomain] || '';

            await setDoc(doc(db, 'users', user.uid), {
              id: user.uid,
              name: officer.name,
              email: officer.email,
              role: 'field_officer',
              avatarUrl: `https://i.pravatar.cc/150?u=${user.uid}`,
              departmentId: departmentId,
            });

            if (departmentId) {
              if (!deptsToUpdate[departmentId]) {
                const existingDept = departmentsFromDB.find(d => d.id === departmentId);
                deptsToUpdate[departmentId] = existingDept?.officerIds || [];
              }
              if (!deptsToUpdate[departmentId].includes(user.uid)) {
                deptsToUpdate[departmentId].push(user.uid);
              }
            }
          } catch (error: any) {
            if (error.code === 'auth/email-already-in-use') {
              console.log(`User ${officer.email} already exists.`);
            } else {
              console.error("Error creating officer:", officer.email, error);
            }
          }
        }

        const updateBatch = writeBatch(db);
        for (const deptId in deptsToUpdate) {
          const deptRef = doc(db, 'departments', deptId);
          updateBatch.update(deptRef, { officerIds: deptsToUpdate[deptId] });
        }
        await updateBatch.commit();

        toast({ title: "Officer Seeding Complete", description: "New officer data has been added if it didn't exist." });
      };

      await seedOfficers();

      // Fetch users
      const usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
        const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        setUsers(usersData);
      });

      // Fetch departments, now ordered
      const deptsQuery = query(deptsCollectionRef, orderBy('order'));
      const deptsUnsubscribe = onSnapshot(deptsQuery, (snapshot) => {
        const deptsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Department));
        setDepartments(deptsData);
        setLoading(false);
      });

      return () => {
        usersUnsubscribe();
        deptsUnsubscribe();
      };
    };

    const unsubPromise = seedAndFetchData();

    return () => {
      unsubPromise.then(unsub => unsub && unsub());
    };
  }, []);

  const onAddDepartment = async (values: z.infer<typeof departmentFormSchema>) => {
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'departments'), {
        name: values.name,
        headId: values.headId,
        officerIds: [],
      });
      toast({
        title: "Department Created",
        description: `The "${values.name}" department has been successfully created.`,
      });
      form.reset();
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error("Error adding document: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not create the department. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateDepartment = async (deptId: string, data: { name: string; headId: string; }) => {
    try {
        const deptRef = doc(db, 'departments', deptId);
        await updateDoc(deptRef, data);
    } catch(error) {
        console.error("Error updating department: ", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not update the department. Please try again.",
        });
    }
  };

  const handleDeleteDepartment = async (department: Department) => {
    try {
        const batch = writeBatch(db);

        // 1. Delete the department document
        const deptRef = doc(db, 'departments', department.id);
        batch.delete(deptRef);

        // 2. Unassign all officers from this department
        if (department.officerIds && department.officerIds.length > 0) {
            department.officerIds.forEach(officerId => {
                const userRef = doc(db, 'users', officerId);
                batch.update(userRef, { departmentId: '' });
            });
        }
        
        await batch.commit();

        toast({
            title: "Department Deleted",
            description: `The "${department.name}" department has been successfully deleted.`,
        });
    } catch (error) {
        console.error("Error deleting department: ", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not delete the department. Please try again.",
        });
    }
  };

  const handleUpdateOfficers = async (deptId: string, newOfficerIds: string[]) => {
    const department = departments.find(d => d.id === deptId);
    if (!department) return;

    const originalOfficerIds = department.officerIds || [];
    const officersToAdd = newOfficerIds.filter(id => !originalOfficerIds.includes(id));
    const officersToRemove = originalOfficerIds.filter(id => !newOfficerIds.includes(id));

    try {
      const batch = writeBatch(db);
      
      const deptRef = doc(db, 'departments', deptId);
      batch.update(deptRef, { officerIds: newOfficerIds });
      
      officersToAdd.forEach(id => {
          const userRef = doc(db, 'users', id);
          batch.update(userRef, { departmentId: deptId });
      });

      officersToRemove.forEach(id => {
          const userRef = doc(db, 'users', id);
          batch.update(userRef, { departmentId: '' });
      });

      await batch.commit();

      toast({
        title: "Department Updated",
        description: "Officer assignments have been successfully updated.",
      });
    } catch (error) {
      console.error("Error updating officers: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not update officer assignments. Please try again.",
      });
    }
  };


  const potentialHeads = users.filter(u => u.role === 'dept_head' || u.role === 'super_admin');

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 min-h-screen">

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border border-gray-200 dark:border-gray-700 shadow-2xl rounded-2xl overflow-hidden transition-transform hover:scale-[1.02] hover:shadow-2xl duration-200">
          <CardHeader>
            <CardTitle className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Department List</CardTitle>
            <CardDescription className="text-gray-500 dark:text-gray-400">Manage city departments and their staff.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
                 <div className="space-y-4 p-6">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            ) : (
                <div className="overflow-x-auto">
                <Table className="min-w-full table-fixed">
                <TableHeader className="bg-gradient-to-r from-white via-blue-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
                    <TableRow className="border-b border-gray-200 dark:border-gray-700">
                    <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-left w-1/4">Department</TableHead>
                    <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-center w-1/4">Head</TableHead>
                    <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-center w-1/6">Officers</TableHead>
                    <TableHead className="text-base font-bold text-gray-700 dark:text-gray-200 py-4 px-6 text-center w-1/4">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {departments.map((dept) => {
                    const head = users.find((u) => u.id === dept.headId);
                    return (
                        <TableRow key={dept.id} className="transition-colors hover:bg-teal-50/40 dark:hover:bg-slate-800/40 border-b border-gray-100 dark:border-gray-800">
                        <TableCell className="py-4 px-6 align-middle font-semibold text-gray-900 dark:text-white text-left w-1/4">{dept.name}</TableCell>
                        <TableCell className="py-4 px-6 align-middle text-gray-700 dark:text-gray-200 text-center w-1/4">{head ? head.name : 'N/A'}</TableCell>
                        <TableCell className="py-4 px-6 align-middle text-gray-700 dark:text-gray-200 text-center w-1/6">{dept.officerIds?.length || 0}</TableCell>
                        <TableCell className="py-4 px-6 align-middle text-center w-1/4">
                           <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                        <span className="sr-only">Open menu</span>
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <EditDepartmentDialog department={dept} users={users} onUpdate={handleUpdateDepartment}>
                                        <button className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full">
                                            <Edit className="mr-2 h-4 w-4" />
                                            <span>Edit Department</span>
                                        </button>
                                    </EditDepartmentDialog>
                                     <ManageOfficersDialog department={dept} users={users} onUpdate={handleUpdateOfficers}>
                                        <button className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full">
                                           <UserPlus className="mr-2 h-4 w-4" />
                                            <span>Manage Officers</span>
                                        </button>
                                    </ManageOfficersDialog>
                                    <DropdownMenuSeparator />
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <button className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full text-red-600 hover:text-red-600">
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                <span>Delete</span>
                                            </button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This will permanently delete the "{dept.name}" department and unassign all its officers. This action cannot be undone.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDeleteDepartment(dept)}>
                                                    Yes, delete it
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                        </TableRow>
                    );
                    })}
                </TableBody>
                </Table>
                </div>
            )}
          </CardContent>
        </Card>
        <Card className="backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border border-gray-200 dark:border-gray-700 shadow-2xl rounded-2xl overflow-hidden transition-transform hover:scale-[1.02] hover:shadow-2xl duration-200 flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Officers</CardTitle>
                <CardDescription className="text-gray-500 dark:text-gray-400">All field officers and department heads.</CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <AddOfficerDialog />
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105">
                      <PlusCircle className="mr-2 h-4 w-4" /> Add Department
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Add New Department</DialogTitle>
                      <DialogDescription>
                        Fill in the details below to create a new department.
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onAddDepartment)} className="space-y-4">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Department Name</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g. Public Works" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="headId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Department Head</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a user to lead the department" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {potentialHeads.map(user => (
                                    <SelectItem key={user.id} value={user.id}>
                                      {user.name} ({user.email})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <DialogFooter>
                          <DialogClose asChild>
                            <Button type="button" variant="outline">Cancel</Button>
                          </DialogClose>
                          <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Create Department
                          </Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 flex-grow overflow-y-auto">
             {loading ? (
                <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
             ) : (
                <div className="space-y-6 p-2">
                {users
                    .filter(u => u.role === 'dept_head' || u.role === 'field_officer')
                    .map((user) => (
                    <div key={user.id} className="flex items-center p-4 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-gray-100 dark:border-gray-700 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors duration-200">
                        <Avatar className="h-12 w-12 border-2 border-white shadow-md">
                        <AvatarImage src={user.avatarUrl} alt={user.name} />
                        <AvatarFallback className="bg-gradient-to-br from-teal-400 to-blue-500 text-white font-semibold">{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="ml-4 space-y-1 flex-1">
                        <p className="text-base font-semibold leading-none text-gray-900 dark:text-white">{user.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                        </div>
                        <div className="ml-auto">
                        <span className="inline-flex items-center rounded-full bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/30 dark:to-blue-900/30 px-3 py-1 text-sm font-medium text-gray-700 dark:text-gray-200 border border-teal-200 dark:border-teal-700">
                        {departments.find(d => d.id === user.departmentId)?.name || 'Unassigned'}
                        </span>
                        </div>
                    </div>
                ))}
                </div>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
