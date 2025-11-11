import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Warden } from "@/lib/api";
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
import { Plus, Edit, Trash2, ShieldCheck } from "lucide-react";

export default function Wardens() {
  const queryClient = useQueryClient();
  const [filterHostel, setFilterHostel] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentWarden, setCurrentWarden] = useState<Partial<Warden>>({});

  const { data: wardens, isLoading } = useQuery({
    queryKey: ["wardens"],
    queryFn: () => api.getWardens(),
  });

  const { data: hostels } = useQuery({
    queryKey: ["hostels"],
    queryFn: () => api.getHostels(),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Warden>) => api.createWarden(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wardens"] });
      setIsCreateOpen(false);
      toast.success("Warden created successfully");
      setCurrentWarden({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Warden> }) => api.updateWarden(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wardens"] });
      setIsEditOpen(false);
      toast.success("Warden updated successfully");
      setCurrentWarden({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteWarden(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wardens"] });
      toast.success("Warden deleted successfully");
      setDeleteId(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const filteredWardens = wardens?.filter((w) =>
    filterHostel === "all" || w.hostel_id.toString() === filterHostel
  );

  const handleSubmit = () => {
    if (isEditOpen && currentWarden.warden_id) {
      updateMutation.mutate({ id: currentWarden.warden_id, data: currentWarden });
    } else {
      createMutation.mutate(currentWarden);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading wardens..." />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Wardens</h2>
          <p className="text-muted-foreground">Manage hostel wardens</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Warden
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

      {filteredWardens && filteredWardens.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Hostel</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWardens.map((warden) => (
                <TableRow key={warden.warden_id}>
                  <TableCell>{warden.warden_id}</TableCell>
                  <TableCell className="font-medium">
                    {warden.first_name} {warden.middle_name} {warden.last_name}
                  </TableCell>
                  <TableCell>{warden.contact_no}</TableCell>
                  <TableCell>{warden.email}</TableCell>
                  <TableCell>{warden.hostel_name}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentWarden(warden);
                        setIsEditOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteId(warden.warden_id)}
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
          icon={ShieldCheck}
          title="No wardens found"
          description="Get started by adding your first warden."
          actionLabel="Add Warden"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setCurrentWarden({});
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditOpen ? "Edit Warden" : "Add Warden"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>First Name *</Label>
              <Input
                value={currentWarden.first_name || ""}
                onChange={(e) => setCurrentWarden({ ...currentWarden, first_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Middle Name</Label>
              <Input
                value={currentWarden.middle_name || ""}
                onChange={(e) => setCurrentWarden({ ...currentWarden, middle_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Last Name *</Label>
              <Input
                value={currentWarden.last_name || ""}
                onChange={(e) => setCurrentWarden({ ...currentWarden, last_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Contact Number *</Label>
              <Input
                value={currentWarden.contact_no || ""}
                onChange={(e) => setCurrentWarden({ ...currentWarden, contact_no: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                value={currentWarden.email || ""}
                onChange={(e) => setCurrentWarden({ ...currentWarden, email: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Hostel *</Label>
              <Select
                value={currentWarden.hostel_id?.toString()}
                onValueChange={(value) => setCurrentWarden({ ...currentWarden, hostel_id: parseInt(value) })}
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
              setCurrentWarden({});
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
        title="Delete Warden"
        description="Are you sure you want to delete this warden? This action cannot be undone."
      />
    </div>
  );
}
