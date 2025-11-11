import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Room } from "@/lib/api";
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
import { Plus, Edit, Trash2, DoorOpen } from "lucide-react";

export default function Rooms() {
  const queryClient = useQueryClient();
  const [filterHostel, setFilterHostel] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentRoom, setCurrentRoom] = useState<Partial<Room>>({});

  const { data: rooms, isLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => api.getRooms(),
  });

  const { data: hostels } = useQuery({
    queryKey: ["hostels"],
    queryFn: () => api.getHostels(),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Room>) => api.createRoom(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      setIsCreateOpen(false);
      toast.success("Room created successfully");
      setCurrentRoom({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Room> }) => api.updateRoom(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      setIsEditOpen(false);
      toast.success("Room updated successfully");
      setCurrentRoom({});
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteRoom(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      toast.success("Room deleted successfully");
      setDeleteId(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const filteredRooms = rooms?.filter((room) => 
    filterHostel === "all" || room.hostel_id.toString() === filterHostel
  );

  const handleSubmit = () => {
    if (isEditOpen && currentRoom.room_id) {
      updateMutation.mutate({ id: currentRoom.room_id, data: currentRoom });
    } else {
      createMutation.mutate(currentRoom);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading rooms..." />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Rooms</h2>
          <p className="text-muted-foreground">Manage hostel rooms and occupancy</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Room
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

      {filteredRooms && filteredRooms.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Hostel</TableHead>
                <TableHead>Room No</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Occupancy</TableHead>
                <TableHead>Available</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRooms.map((room) => (
                <TableRow key={room.room_id}>
                  <TableCell>{room.room_id}</TableCell>
                  <TableCell>{room.hostel_name}</TableCell>
                  <TableCell className="font-medium">{room.room_no}</TableCell>
                  <TableCell>{room.capacity}</TableCell>
                  <TableCell>{room.current_occupancy}</TableCell>
                  <TableCell>
                    <span className={room.current_occupancy < room.capacity ? "text-success" : "text-destructive"}>
                      {room.capacity - room.current_occupancy}
                    </span>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentRoom(room);
                        setIsEditOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteId(room.room_id)}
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
          icon={DoorOpen}
          title="No rooms found"
          description="Get started by adding your first room."
          actionLabel="Add Room"
          onAction={() => setIsCreateOpen(true)}
        />
      )}

      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) {
          setIsCreateOpen(false);
          setIsEditOpen(false);
          setCurrentRoom({});
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditOpen ? "Edit Room" : "Create Room"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Hostel *</Label>
              <Select
                value={currentRoom.hostel_id?.toString()}
                onValueChange={(value) => setCurrentRoom({ ...currentRoom, hostel_id: parseInt(value) })}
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
            <div>
              <Label>Room Number *</Label>
              <Input
                value={currentRoom.room_no || ""}
                onChange={(e) => setCurrentRoom({ ...currentRoom, room_no: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Capacity *</Label>
              <Input
                type="number"
                value={currentRoom.capacity || ""}
                onChange={(e) => setCurrentRoom({ ...currentRoom, capacity: parseInt(e.target.value) })}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateOpen(false);
              setIsEditOpen(false);
              setCurrentRoom({});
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
        title="Delete Room"
        description="Are you sure you want to delete this room? This action cannot be undone."
      />
    </div>
  );
}
