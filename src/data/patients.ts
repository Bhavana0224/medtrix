import type { Patient } from '../types'

export const patients: Patient[] = [
  { id: 'P-1001', name: 'Eleanor Davis', age: 68, gender: 'Female', ward: 'Cardiology', room: 'ICU-04', bed: '04', doctor: 'Dr. Maya Patel', nurse: 'Sarah Collins', heartRate: 112, spo2: 91, bloodPressure: '148/92', respiratoryRate: 24, temperature: 38.1, priority: 'Critical', updated: '2 min ago' },
  { id: 'P-1002', name: 'Robert Wilson', age: 74, gender: 'Male', ward: 'General Ward', room: 'GW-12', bed: '12', doctor: 'Dr. James Chen', nurse: 'Emma Wright', heartRate: 98, spo2: 94, bloodPressure: '138/86', respiratoryRate: 20, temperature: 37.6, priority: 'Attention Required', updated: '4 min ago' },
  { id: 'P-1003', name: 'Sophia Martinez', age: 52, gender: 'Female', ward: 'Neurology', room: 'N-08', bed: '08', doctor: 'Dr. Olivia Reed', nurse: 'Liam Baker', heartRate: 76, spo2: 98, bloodPressure: '118/76', respiratoryRate: 16, temperature: 36.7, priority: 'Stable', updated: '1 min ago' },
  { id: 'P-1004', name: 'William Brown', age: 61, gender: 'Male', ward: 'Cardiology', room: 'C-06', bed: '06', doctor: 'Dr. Maya Patel', nurse: 'Sarah Collins', heartRate: 88, spo2: 96, bloodPressure: '126/82', respiratoryRate: 18, temperature: 36.9, priority: 'Observation', updated: '5 min ago' },
  { id: 'P-1005', name: 'Mia Thompson', age: 45, gender: 'Female', ward: 'General Ward', room: 'GW-09', bed: '09', doctor: 'Dr. James Chen', nurse: 'Emma Wright', heartRate: 72, spo2: 99, bloodPressure: '116/74', respiratoryRate: 15, temperature: 36.6, priority: 'Stable', updated: '3 min ago' },
  { id: 'P-1006', name: 'Henry Clark', age: 70, gender: 'Male', ward: 'Orthopedics', room: 'O-03', bed: '03', doctor: 'Dr. Noah Kim', nurse: 'Ava Nelson', heartRate: 104, spo2: 93, bloodPressure: '142/88', respiratoryRate: 21, temperature: 37.2, priority: 'Attention Required', updated: '6 min ago' },
]
