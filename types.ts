export interface Student {
  id: string; // full registration ID, e.g., "2117240010052"
  name: string;
  status: 'present' | 'absent' | 'od';
}

export interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  od: number;
  percentage: number;
}
