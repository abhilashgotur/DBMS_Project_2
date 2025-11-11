import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { Users, Building2, DoorOpen, UserCog, ShieldCheck, UserPlus, CreditCard, AlertCircle } from "lucide-react";

export default function Dashboard() {
  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ["students"],
    queryFn: () => api.getStudents(),
  });

  const { data: hostels, isLoading: hostelsLoading } = useQuery({
    queryKey: ["hostels"],
    queryFn: () => api.getHostels(),
  });

  const { data: rooms, isLoading: roomsLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => api.getRooms(),
  });

  const { data: staff, isLoading: staffLoading } = useQuery({
    queryKey: ["staff"],
    queryFn: () => api.getStaff(),
  });

  const { data: wardens, isLoading: wardensLoading } = useQuery({
    queryKey: ["wardens"],
    queryFn: () => api.getWardens(),
  });

  const { data: visitors, isLoading: visitorsLoading } = useQuery({
    queryKey: ["visitors"],
    queryFn: () => api.getVisitors(),
  });

  const { data: fees, isLoading: feesLoading } = useQuery({
    queryKey: ["fees"],
    queryFn: () => api.getFees(),
  });

  const isLoading = studentsLoading || hostelsLoading || roomsLoading || staffLoading || wardensLoading || visitorsLoading || feesLoading;

  if (isLoading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  const pendingFees = fees?.filter(f => f.status === "Pending") || [];

  const stats = [
    {
      title: "Total Students",
      value: students?.length || 0,
      icon: Users,
      color: "text-blue-600",
    },
    {
      title: "Total Hostels",
      value: hostels?.length || 0,
      icon: Building2,
      color: "text-green-600",
    },
    {
      title: "Total Rooms",
      value: rooms?.length || 0,
      icon: DoorOpen,
      color: "text-purple-600",
    },
    {
      title: "Staff Members",
      value: staff?.length || 0,
      icon: UserCog,
      color: "text-orange-600",
    },
    {
      title: "Wardens",
      value: wardens?.length || 0,
      icon: ShieldCheck,
      color: "text-indigo-600",
    },
    {
      title: "Recent Visitors",
      value: visitors?.length || 0,
      icon: UserPlus,
      color: "text-pink-600",
    },
    {
      title: "Total Fees",
      value: fees?.length || 0,
      icon: CreditCard,
      color: "text-cyan-600",
    },
    {
      title: "Pending Fees",
      value: pendingFees.length,
      icon: AlertCircle,
      color: "text-red-600",
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">Dashboard Overview</h2>
        <p className="text-muted-foreground">Welcome to the Hostel Management System</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
