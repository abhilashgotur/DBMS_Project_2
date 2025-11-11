const API_BASE = "http://127.0.0.1:5000/api";

export interface Student {
  student_id: number;
  first_name: string;
  middle_name?: string;
  last_name: string;
  age: number;
  gender: string;
  course_year: number;
  contact_no: string;
  email: string;
  hostel_id?: number;
  room_id?: number;
  hostel_name?: string;
  room_no?: string;
}

export interface Hostel {
  hostel_id: number;
  name: string;
  type: string;
  capacity: number;
  location: string;
}

export interface Room {
  room_id: number;
  hostel_id: number;
  room_no: string;
  capacity: number;
  current_occupancy: number;
  hostel_name?: string;
}

export interface Staff {
  staff_id: number;
  first_name: string;
  middle_name?: string;
  last_name: string;
  contact_no: string;
  salary: number;
  languages_known: string;
  hostel_id: number;
  hostel_name?: string;
}

export interface Warden {
  warden_id: number;
  first_name: string;
  middle_name?: string;
  last_name: string;
  contact_no: string;
  email: string;
  hostel_id: number;
  hostel_name?: string;
}

export interface Visitor {
  visitor_id: number;
  student_id: number;
  visitor_name: string;
  relation: string;
  visit_date: string;
  contact_no: string;
  email: string;
  student_name?: string;
}

export interface Fee {
  fee_id: number;
  student_id: number;
  amount: number;
  due_date: string;
  paid_date?: string;
  status: string;
  student_name?: string;
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Request failed" }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Students
  async getStudents() {
    return this.request<Student[]>("/students/");
  }

  async getStudent(id: number) {
    return this.request<Student>(`/students/${id}`);
  }

  async createStudent(data: Partial<Student>) {
    return this.request<Student>("/students/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateStudent(id: number, data: Partial<Student>) {
    return this.request<Student>(`/students/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteStudent(id: number) {
    return this.request(`/students/${id}`, { method: "DELETE" });
  }

  async allocateRoom(studentId: number, roomId: number) {
    return this.request(`/students/${studentId}/allocate`, {
      method: "POST",
      body: JSON.stringify({ room_id: roomId }),
    });
  }

  // Hostels
  async getHostels() {
    return this.request<Hostel[]>("/hostels/");
  }

  async getHostel(id: number) {
    return this.request<Hostel>(`/hostels/${id}`);
  }

  async createHostel(data: Partial<Hostel>) {
    return this.request<Hostel>("/hostels/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateHostel(id: number, data: Partial<Hostel>) {
    return this.request<Hostel>(`/hostels/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteHostel(id: number) {
    return this.request(`/hostels/${id}`, { method: "DELETE" });
  }

  // Rooms
  async getRooms() {
    return this.request<Room[]>("/rooms/");
  }

  async getRoomsByHostel(hostelId: number) {
    return this.request<Room[]>(`/rooms/hostel/${hostelId}`);
  }

  async createRoom(data: Partial<Room>) {
    return this.request<Room>("/rooms/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateRoom(id: number, data: Partial<Room>) {
    return this.request<Room>(`/rooms/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteRoom(id: number) {
    return this.request(`/rooms/${id}`, { method: "DELETE" });
  }

  // Staff
  async getStaff() {
    return this.request<Staff[]>("/staff/");
  }

  async getStaffMember(id: number) {
    return this.request<Staff>(`/staff/${id}`);
  }

  async getStaffByHostel(hostelId: number) {
    return this.request<Staff[]>(`/staff/hostel/${hostelId}`);
  }

  async createStaff(data: Partial<Staff>) {
    return this.request<Staff>("/staff/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateStaff(id: number, data: Partial<Staff>) {
    return this.request<Staff>(`/staff/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteStaff(id: number) {
    return this.request(`/staff/${id}`, { method: "DELETE" });
  }

  // Wardens
  async getWardens() {
    return this.request<Warden[]>("/warden/");
  }

  async getWarden(id: number) {
    return this.request<Warden>(`/warden/${id}`);
  }

  async getWardensByHostel(hostelId: number) {
    return this.request<Warden[]>(`/warden/hostel/${hostelId}`);
  }

  async createWarden(data: Partial<Warden>) {
    return this.request<Warden>("/warden/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateWarden(id: number, data: Partial<Warden>) {
    return this.request<Warden>(`/warden/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteWarden(id: number) {
    return this.request(`/warden/${id}`, { method: "DELETE" });
  }

  // Visitors
  async getVisitors() {
    return this.request<Visitor[]>("/visitors/");
  }

  async getVisitorsByStudent(studentId: number) {
    return this.request<Visitor[]>(`/visitors/student/${studentId}`);
  }

  async createVisitor(data: Partial<Visitor>) {
    return this.request<Visitor>("/visitors/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateVisitor(id: number, data: Partial<Visitor>) {
    return this.request<Visitor>(`/visitors/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteVisitor(id: number) {
    return this.request(`/visitors/${id}`, { method: "DELETE" });
  }

  // Fees
  async getFees() {
    return this.request<Fee[]>("/fees/");
  }

  async getFeesByStudent(studentId: number) {
    return this.request<Fee[]>(`/fees/student/${studentId}`);
  }

  async createFee(data: Partial<Fee>) {
    return this.request<Fee>("/fees/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateFee(id: number, data: Partial<Fee>) {
    return this.request<Fee>(`/fees/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteFee(id: number) {
    return this.request(`/fees/${id}`, { method: "DELETE" });
  }
}

export const api = new ApiService();
