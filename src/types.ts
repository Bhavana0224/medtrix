export type DemoRole = 'Administrator' | 'Doctor' | 'Nurse'
export type Priority = 'Stable' | 'Observation' | 'Attention Required' | 'Critical'

export interface Patient {
  id: string
  name: string
  age: number
  gender: string
  ward: string
  room: string
  bed: string
  doctor: string
  nurse: string
  heartRate: number
  spo2: number
  bloodPressure: string
  respiratoryRate: number
  temperature: number
  priority: Priority
  updated: string
}
