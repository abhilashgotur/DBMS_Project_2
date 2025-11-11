import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Visitor } from "@/lib/api";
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
import { Plus, Edit, Trash2, UserPlus } from "lucide-react";
import { format } from "date-fns";

export default function Visitors() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentVisitor, setCurrentVisitor] = useState<Partial<Visitor>>({});

  const { data: visitors, isLoading } = useQuery({
    queryKey: ["visitors"],
    queryFn: () => api.getVisitors(),
  });

  const { data: students } = useQuery({
    queryKey: ["students"],
    queryFn: () => api.getStudents(),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Visitor>) => api.createVisitor(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["visitors"] });
      setIsCreateOpen(false);
      toast.success("Visitor created successfully");
      setCurrentVisitor({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Visitor> }) => api.updateVisitor(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["visitors"] });
      setIsEditOpen(false);
      toast.success("Visitor updated successfully");
      setCurrentVisitor({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteVisitor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["visitors"] });
      toast.success("Visitor deleted successfully");
      setDeleteId(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const handleSubmit = () => {
    if (isEditOpen && currentVisitor.visitor_id) {
      updateMutation.mutate({ id: currentVisitor.visitor_id, data: currentVisitor });
    } else {
      createMutation.mutate(currentVisitor);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading visitors..." />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Visitors</h2>
          <p className="text-muted-foreground">Manage visitor records</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Visitor
        </Button>
      </div>

      {visitors && visitors.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Visitor Name</TableHead>
                <TableHead>Relation</TableHead>
                <TableHead>Visit Date</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visitors.map((visitor) => (
                <TableRow key={visitor.visitor_id}>
                  <TableCell>{visitor.visitor_id}</TableCell>
                  <TableCell>{visitor.student_name}</TableCell>
                  <TableCell className="font-medium">{visitor.visitor_name}</TableCell>
                  <TableCell>{visitor.relation}</TableCell>
                  <TableCell>{format(new Date(visitor.visit_date), "PPP")}</TableCell>
                  <TableCell>{visitor.contact_no}</TableCell>
                  <TableCell>{visitor.email}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentVisitor(visitor);
                        setIsEditOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteId(visitor.visitor_id)}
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
          icon={UserPlus}
          title="No visitors found"
          description="Get started by adding your first visitor record."
          actionLabel="Add Visitor"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setCurrentVisitor({});
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditOpen ? "Edit Visitor" : "Add Visitor"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Student *</Label>
              <Select
                value={currentVisitor.student_id?.toString()}
                onValueChange={(value) => setCurrentVisitor({ ...currentVisitor, student_id: parseInt(value) })}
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
              <Label>Visitor Name *</Label>
              <Input
                value={currentVisitor.visitor_name || ""}
                onChange={(e) => setCurrentVisitor({ ...currentVisitor, visitor_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Relation *</Label>
              <Input
                value={currentVisitor.relation || ""}
                onChange={(e) => setCurrentVisitor({ ...currentVisitor, relation: e.target.value })}
                placeholder="e.g., Father, Mother, Friend"
                required
              />
            </div>
            <div>
              <Label>Visit Date *</Label>
              <Input
                type="date"
                value={currentVisitor.visit_date || ""}
                onChange={(e) => setCurrentVisitor({ ...currentVisitor, visit_date: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Contact Number *</Label>
              <Input
                value={currentVisitor.contact_no || ""}
                onChange={(e) => setCurrentVisitor({ ...currentVisitor, contact_no: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                value={currentVisitor.email || ""}
                onChange={(e) => setCurrentVisitor({ ...currentVisitor, email: e.target.value })}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateOpen(false);
              setIsEditOpen(false);
              setCurrentVisitor({});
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
        title="Delete Visitor"
        description="Are you sure you want to delete this visitor record? This action cannot be undone."
      />
    </div>
  );
}
