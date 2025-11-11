import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Fee } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Edit, Trash2, CreditCard } from "lucide-react";
import { format } from "date-fns";

export default function Fees() {
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentFee, setCurrentFee] = useState<Partial<Fee>>({});

  const { data: fees, isLoading } = useQuery({
    queryKey: ["fees"],
    queryFn: () => api.getFees(),
  });

  const { data: students } = useQuery({
    queryKey: ["students"],
    queryFn: () => api.getStudents(),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Fee>) => api.createFee(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fees"] });
      setIsCreateOpen(false);
      toast.success("Fee record created successfully");
      setCurrentFee({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Fee> }) => api.updateFee(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fees"] });
      setIsEditOpen(false);
      toast.success("Fee record updated successfully");
      setCurrentFee({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteFee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fees"] });
      toast.success("Fee record deleted successfully");
      setDeleteId(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const filteredFees = fees?.filter((fee) =>
    filterStatus === "all" || fee.status === filterStatus
  );

  const handleSubmit = () => {
    if (isEditOpen && currentFee.fee_id) {
      updateMutation.mutate({ id: currentFee.fee_id, data: currentFee });
    } else {
      createMutation.mutate(currentFee);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading fees..." />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Fees</h2>
          <p className="text-muted-foreground">Manage student fee records</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Fee
        </Button>
      </div>

      <div className="mb-4">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Paid">Paid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredFees && filteredFees.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Paid Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFees.map((fee) => (
                <TableRow key={fee.fee_id}>
                  <TableCell>{fee.fee_id}</TableCell>
                  <TableCell>{fee.student_name}</TableCell>
                  <TableCell className="font-medium">₹{fee.amount.toLocaleString()}</TableCell>
                  <TableCell>{format(new Date(fee.due_date), "PPP")}</TableCell>
                  <TableCell>{fee.paid_date ? format(new Date(fee.paid_date), "PPP") : "-"}</TableCell>
                  <TableCell>
                    <Badge variant={fee.status === "Paid" ? "default" : "destructive"}>
                      {fee.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentFee(fee);
                        setIsEditOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteId(fee.fee_id)}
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
          icon={CreditCard}
          title="No fees found"
          description="Get started by adding your first fee record."
          actionLabel="Add Fee"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setCurrentFee({});
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditOpen ? "Edit Fee" : "Add Fee"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Student *</Label>
              <Select
                value={currentFee.student_id?.toString()}
                onValueChange={(value) => setCurrentFee({ ...currentFee, student_id: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students?.map((s) => (
                    <SelectItem key={s.student_id} value={s.student_id.toString()}>
                      {s.first_name} {s.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Amount *</Label>
              <Input
                type="number"
                value={currentFee.amount || ""}
                onChange={(e) => setCurrentFee({ ...currentFee, amount: parseFloat(e.target.value) })}
                required
              />
            </div>
            <div>
              <Label>Due Date *</Label>
              <Input
                type="date"
                value={currentFee.due_date || ""}
                onChange={(e) => setCurrentFee({ ...currentFee, due_date: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Paid Date</Label>
              <Input
                type="date"
                value={currentFee.paid_date || ""}
                onChange={(e) => setCurrentFee({ ...currentFee, paid_date: e.target.value })}
              />
            </div>
            <div>
              <Label>Status *</Label>
              <Select
                value={currentFee.status}
                onValueChange={(value) => setCurrentFee({ ...currentFee, status: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateOpen(false);
              setIsEditOpen(false);
              setCurrentFee({});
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
        title="Delete Fee"
        description="Are you sure you want to delete this fee record? This action cannot be undone."
      />
    </div>
  );
}
