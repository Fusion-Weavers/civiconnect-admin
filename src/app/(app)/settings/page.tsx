
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';


const mockDepartments = [
  { id: 'dept-1', name: 'Public Works & Roads', headId: 'user-2', officerIds: ['user-3'] },
  { id: 'dept-2', name: 'Water & Utilities', headId: 'user-4', officerIds: ['user-4'] },
  { id: 'dept-3', name: 'Parks & Recreation', headId: 'user-1', officerIds: [] },
  { id: 'dept-4', name: 'Public Safety', headId: 'user-1', officerIds: [] },
  { id: 'dept-5', name: 'Code Enforcement', headId: 'user-1', officerIds: [] },
];

const mockIssues = [
  {
    id: 'IS-001',
    title: 'Large Pothole on Main St',
    description: 'A very large and dangerous pothole has formed in the eastbound lane of Main Street near the intersection with 1st Ave. It has already caused a flat tire for one resident.',
    category: 'publicWorks',
    status: 'In Progress',
    citizenReporter: { name: 'Sarah Citizen', contact: 'sarah.c@email.com' },
    location: { address: '123 Main St, Civitas', lat: 34.0522, lng: -118.2437 },
    images: ['https://picsum.photos/seed/issue1-1/600/400', 'https://picsum.photos/seed/issue1-2/600/400'],
    assignedTo: { departmentId: 'dept-1', officerId: 'user-3' },
    createdAt: '2024-07-20T10:00:00Z',
    updatedAt: '2024-07-21T14:30:00Z',
    comments: [
      { id: 'comment-1', userId: 'user-2', comment: 'Team has been dispatched to assess the situation.', createdAt: '2024-07-20T11:00:00Z' }
    ],
    internalNotes: [],
    eventLog: [
        { id: uuidv4(), timestamp: '2024-07-20T10:00:00Z', description: 'Issue reported by Sarah Citizen.' },
        { id: uuidv4(), timestamp: '2024-07-20T10:05:00Z', description: 'Assigned to Public Works.' },
        { id: uuidv4(), timestamp: '2024-07-21T14:30:00Z', description: 'Status changed to In Progress by John Public.' },
    ]
  },
  {
    id: 'IS-002',
    title: 'Broken Streetlight',
    description: 'The streetlight at the corner of Oak & 4th is completely out. It\'s very dark and feels unsafe at night.',
    category: 'utilities',
    status: 'Resolved',
    citizenReporter: { name: 'Mike Resident', contact: 'mike.r@email.com' },
    location: { address: '400 Oak St, Civitas', lat: 34.0550, lng: -118.2500 },
    images: ['https://picsum.photos/seed/issue2-1/600/400'],
    assignedTo: { departmentId: 'dept-2', officerId: 'user-4' },
    createdAt: '2024-07-18T21:30:00Z',
    updatedAt: '2024-07-20T11:00:00Z',
    comments: [],
    internalNotes: [],
    eventLog: [
        { id: uuidv4(), timestamp: '2024-07-18T21:30:00Z', description: 'Issue reported by Mike Resident.' },
        { id: uuidv4(), timestamp: '2024-07-19T09:00:00Z', description: 'Assigned to Utilities.' },
        { id: uuidv4(), timestamp: '2024-07-20T11:00:00Z', description: 'Status changed to Resolved by Bob Utilities.' },
    ]
  },
];

export default function SettingsPage() {
    const { toast } = useToast();

    const seedDatabase = async () => {
        try {
            const issuePromises = mockIssues.map(issue => setDoc(doc(db, 'reports', issue.id), issue));
            await Promise.all(issuePromises);

            const departmentPromises = mockDepartments.map(dept => setDoc(doc(db, 'departments', dept.id), dept));
            await Promise.all(departmentPromises);

            toast({
                title: "Database Seeded",
                description: "Mock data has been added to Firestore.",
            });
        } catch (error) {
            console.error("Error seeding database: ", error);
            toast({
                variant: "destructive",
                title: "Seeding Failed",
                description: "Could not seed the database. Check console for errors.",
            });
        }
    }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Database</CardTitle>
          <CardDescription>Manage application data.</CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
                If your database is empty, you can seed it with some mock data to get started.
                This will add sample issues and departments to your Firestore collections.
            </p>
            <Button onClick={seedDatabase}>Seed Database</Button>
        </CardContent>
      </Card>
    </div>
  );
}
