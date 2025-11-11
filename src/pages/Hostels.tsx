import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Hostel } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Building2 } from "lucide-react";

export default function Hostels() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentHostel, setCurrentHostel] = useState<Partial<Hostel>>({});

  const { data: hostels, isLoading } = useQuery({
    queryKey: ["hostels"],
    queryFn: () => api.getHostels(),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Hostel>) => api.createHostel(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hostels"] });
      setIsCreateOpen(false);
      toast.success("Hostel created successfully");
      setCurrentHostel({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Hostel> }) => api.updateHostel(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hostels"] });
      setIsEditOpen(false);
      toast.success("Hostel updated successfully");
      setCurrentHostel({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteHostel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hostels"] });
      toast.success("Hostel deleted successfully");
      setDeleteId(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const handleSubmit = () => {
    if (isEditOpen && currentHostel.hostel_id) {
      updateMutation.mutate({ id: currentHostel.hostel_id, data: currentHostel });
    } else {
      createMutation.mutate(currentHostel);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading hostels..." />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Hostels</h2>
          <p className="text-muted-foreground">Manage hostel buildings and facilities</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Hostel
        </Button>
      </div>

      {hostels && hostels.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hostels.map((hostel) => (
                <TableRow key={hostel.hostel_id}>
                  <TableCell>{hostel.hostel_id}</TableCell>
                  <TableCell className="font-medium">{hostel.name}</TableCell>
                  <TableCell>{hostel.type}</TableCell>
                  <TableCell>{hostel.capacity}</TableCell>
                  <TableCell>{hostel.location}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentHostel(hostel);
                        setIsEditOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteId(hostel.hostel_id)}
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
          icon={Building2}
          title="No hostels found"
          description="Get started by adding your first hostel."
          actionLabel="Add Hostel"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setCurrentHostel({});
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditOpen ? "Edit Hostel" : "Create Hostel"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input
                value={currentHostel.name || ""}
                onChange={(e) => setCurrentHostel({ ...currentHostel, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Type *</Label>
              <Input
                value={currentHostel.type || ""}
                onChange={(e) => setCurrentHostel({ ...currentHostel, type: e.target.value })}
                placeholder="e.g., Boys, Girls, Mixed"
                required
              />
            </div>
            <div>
              <Label>Capacity *</Label>
              <Input
                type="number"
                value={currentHostel.capacity || ""}
                onChange={(e) => setCurrentHostel({ ...currentHostel, capacity: parseInt(e.target.value) })}
                required
              />
            </div>
            <div>
              <Label>Location *</Label>
              <Input
                value={currentHostel.location || ""}
                onChange={(e) => setCurrentHostel({ ...currentHostel, location: e.target.value })}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateOpen(false);
              setIsEditOpen(false);
              setCurrentHostel({});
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
        title="Delete Hostel"
        description="Are you sure you want to delete this hostel? This action cannot be undone."
      />
    </div>
  );
}
