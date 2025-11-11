import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Staff } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { toast } from "sonner";
import { Plus, Edit, Trash2, UserCog } from "lucide-react";

export default function StaffPage() {
  const queryClient = useQueryClient();
  const [filterHostel, setFilterHostel] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentStaff, setCurrentStaff] = useState<Partial<Staff>>({});

  const { data: staff, isLoading } = useQuery({
    queryKey: ["staff"],
    queryFn: () => api.getStaff(),
  });

  const { data: hostels } = useQuery({
    queryKey: ["hostels"],
    queryFn: () => api.getHostels(),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Staff>) => api.createStaff(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      setIsCreateOpen(false);
      toast.success("Staff member created successfully");
      setCurrentStaff({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Staff> }) => api.updateStaff(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      setIsEditOpen(false);
      toast.success("Staff member updated successfully");
      setCurrentStaff({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteStaff(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      toast.success("Staff member deleted successfully");
      setDeleteId(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const filteredStaff = staff?.filter((s) =>
    filterHostel === "all" || s.hostel_id.toString() === filterHostel
  );

  const handleSubmit = () => {
    if (isEditOpen && currentStaff.staff_id) {
      updateMutation.mutate({ id: currentStaff.staff_id, data: currentStaff });
    } else {
      createMutation.mutate(currentStaff);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading staff..." />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Staff</h2>
          <p className="text-muted-foreground">Manage hostel staff members</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Staff
        </Button>
      </div>

      <div className="mb-4">
        <Select value={filterHostel} onValueChange={setFilterHostel}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by hostel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Hostels</SelectItem>
            {hostels?.map((h) => (
              <SelectItem key={h.hostel_id} value={h.hostel_id.toString()}>
                {h.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredStaff && filteredStaff.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Salary</TableHead>
                <TableHead>Languages</TableHead>
                <TableHead>Hostel</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStaff.map((member) => (
                <TableRow key={member.staff_id}>
                  <TableCell>{member.staff_id}</TableCell>
                  <TableCell className="font-medium">
                    {member.first_name} {member.middle_name} {member.last_name}
                  </TableCell>
                  <TableCell>{member.contact_no}</TableCell>
                  <TableCell>₹{member.salary.toLocaleString()}</TableCell>
                  <TableCell>{member.languages_known}</TableCell>
                  <TableCell>{member.hostel_name}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentStaff(member);
                        setIsEditOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteId(member.staff_id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <EmptyState
          icon={UserCog}
          title="No staff found"
          description="Get started by adding your first staff member."
          actionLabel="Add Staff"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setCurrentStaff({});
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditOpen ? "Edit Staff" : "Add Staff"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>First Name *</Label>
              <Input
                value={currentStaff.first_name || ""}
                onChange={(e) => setCurrentStaff({ ...currentStaff, first_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Middle Name</Label>
              <Input
                value={currentStaff.middle_name || ""}
                onChange={(e) => setCurrentStaff({ ...currentStaff, middle_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Last Name *</Label>
              <Input
                value={currentStaff.last_name || ""}
                onChange={(e) => setCurrentStaff({ ...currentStaff, last_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Contact Number *</Label>
              <Input
                value={currentStaff.contact_no || ""}
                onChange={(e) => setCurrentStaff({ ...currentStaff, contact_no: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Salary *</Label>
              <Input
                type="number"
                value={currentStaff.salary || ""}
                onChange={(e) => setCurrentStaff({ ...currentStaff, salary: parseFloat(e.target.value) })}
                required
              />
            </div>
            <div>
              <Label>Languages Known *</Label>
              <Input
                value={currentStaff.languages_known || ""}
                onChange={(e) => setCurrentStaff({ ...currentStaff, languages_known: e.target.value })}
                placeholder="e.g., English, Hindi, Tamil"
                required
              />
            </div>
            <div>
              <Label>Hostel *</Label>
              <Select
                value={currentStaff.hostel_id?.toString()}
                onValueChange={(value) => setCurrentStaff({ ...currentStaff, hostel_id: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select hostel" />
                </SelectTrigger>
                <SelectContent>
                  {hostels?.map((h) => (
                    <SelectItem key={h.hostel_id} value={h.hostel_id.toString()}>
                      {h.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateOpen(false);
              setIsEditOpen(false);
              setCurrentStaff({});
            }}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {isEditOpen ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Delete Staff"
        description="Are you sure you want to delete this staff member? This action cannot be undone."
      />
    </div>
  );
}
