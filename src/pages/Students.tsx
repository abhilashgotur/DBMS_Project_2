import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Student, Hostel, Room } from "@/lib/api";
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
import { Plus, Edit, Trash2, UserPlus, Users, Search } from "lucide-react";

export default function Students() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterHostel, setFilterHostel] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAllocateOpen, setIsAllocateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentStudent, setCurrentStudent] = useState<Partial<Student>>({});
  const [selectedHostelForRoom, setSelectedHostelForRoom] = useState<string>("");

  const { data: students, isLoading } = useQuery({
    queryKey: ["students"],
    queryFn: () => api.getStudents(),
  });

  const { data: hostels } = useQuery({
    queryKey: ["hostels"],
    queryFn: () => api.getHostels(),
  });

  const { data: rooms } = useQuery({
    queryKey: ["rooms", selectedHostelForRoom],
    queryFn: () => selectedHostelForRoom ? api.getRoomsByHostel(parseInt(selectedHostelForRoom)) : Promise.resolve([]),
    enabled: !!selectedHostelForRoom,
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Student>) => api.createStudent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      setIsCreateOpen(false);
      toast.success("Student created successfully");
      setCurrentStudent({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Student> }) => api.updateStudent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      setIsEditOpen(false);
      toast.success("Student updated successfully");
      setCurrentStudent({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteStudent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student deleted successfully");
      setDeleteId(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const allocateMutation = useMutation({
    mutationFn: ({ studentId, roomId }: { studentId: number; roomId: number }) => 
      api.allocateRoom(studentId, roomId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      setIsAllocateOpen(false);
      toast.success("Room allocated successfully");
      setCurrentStudent({});
      setSelectedHostelForRoom("");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const filteredStudents = students?.filter((student) => {
    const matchesSearch = 
      student.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesHostel = filterHostel === "all" || student.hostel_id?.toString() === filterHostel;
    return matchesSearch && matchesHostel;
  });

  const handleSubmit = () => {
    if (isEditOpen && currentStudent.student_id) {
      updateMutation.mutate({ id: currentStudent.student_id, data: currentStudent });
    } else {
      createMutation.mutate(currentStudent);
    }
  };

  const handleAllocate = () => {
    if (currentStudent.student_id && currentStudent.room_id) {
      allocateMutation.mutate({ 
        studentId: currentStudent.student_id, 
        roomId: currentStudent.room_id 
      });
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading students..." />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Students</h2>
          <p className="text-muted-foreground">Manage student records and room allocations</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Student
        </Button>
      </div>

      <div className="flex gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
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

      {filteredStudents && filteredStudents.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Hostel</TableHead>
                <TableHead>Room</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student) => (
                <TableRow key={student.student_id}>
                  <TableCell>{student.student_id}</TableCell>
                  <TableCell className="font-medium">
                    {student.first_name} {student.middle_name} {student.last_name}
                  </TableCell>
                  <TableCell>{student.age}</TableCell>
                  <TableCell>{student.gender}</TableCell>
                  <TableCell>{student.course_year}</TableCell>
                  <TableCell>{student.contact_no}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>{student.hostel_name || "-"}</TableCell>
                  <TableCell>{student.room_no || "-"}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentStudent(student);
                        setIsAllocateOpen(true);
                      }}
                    >
                      <UserPlus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentStudent(student);
                        setIsEditOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteId(student.student_id)}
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
          icon={Users}
          title="No students found"
          description="Get started by adding your first student."
          actionLabel="Add Student"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setCurrentStudent({});
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditOpen ? "Edit Student" : "Create Student"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>First Name *</Label>
              <Input
                value={currentStudent.first_name || ""}
                onChange={(e) => setCurrentStudent({ ...currentStudent, first_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Middle Name</Label>
              <Input
                value={currentStudent.middle_name || ""}
                onChange={(e) => setCurrentStudent({ ...currentStudent, middle_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Last Name *</Label>
              <Input
                value={currentStudent.last_name || ""}
                onChange={(e) => setCurrentStudent({ ...currentStudent, last_name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Age *</Label>
              <Input
                type="number"
                value={currentStudent.age || ""}
                onChange={(e) => setCurrentStudent({ ...currentStudent, age: parseInt(e.target.value) })}
                required
              />
            </div>
            <div>
              <Label>Gender *</Label>
              <Select
                value={currentStudent.gender}
                onValueChange={(value) => setCurrentStudent({ ...currentStudent, gender: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Course Year *</Label>
              <Input
                type="number"
                value={currentStudent.course_year || ""}
                onChange={(e) => setCurrentStudent({ ...currentStudent, course_year: parseInt(e.target.value) })}
                required
              />
            </div>
            <div>
              <Label>Contact Number *</Label>
              <Input
                value={currentStudent.contact_no || ""}
                onChange={(e) => setCurrentStudent({ ...currentStudent, contact_no: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                value={currentStudent.email || ""}
                onChange={(e) => setCurrentStudent({ ...currentStudent, email: e.target.value })}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateOpen(false);
              setIsEditOpen(false);
              setCurrentStudent({});
            }}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {isEditOpen ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAllocateOpen} onOpenChange={(open) => {
        if (!open) {
          setIsAllocateOpen(false);
          setCurrentStudent({});
          setSelectedHostelForRoom("");
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Allocate Room</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Select Hostel *</Label>
              <Select value={selectedHostelForRoom} onValueChange={setSelectedHostelForRoom}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a hostel" />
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
            <div>
              <Label>Select Room *</Label>
              <Select
                value={currentStudent.room_id?.toString()}
                onValueChange={(value) => setCurrentStudent({ ...currentStudent, room_id: parseInt(value) })}
                disabled={!selectedHostelForRoom}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a room" />
                </SelectTrigger>
                <SelectContent>
                  {rooms?.map((r) => (
                    <SelectItem key={r.room_id} value={r.room_id.toString()}>
                      Room {r.room_no} (Capacity: {r.current_occupancy}/{r.capacity})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsAllocateOpen(false);
              setCurrentStudent({});
              setSelectedHostelForRoom("");
            }}>
              Cancel
            </Button>
            <Button onClick={handleAllocate}>Allocate</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Delete Student"
        description="Are you sure you want to delete this student? This action cannot be undone."
      />
    </div>
  );
}
