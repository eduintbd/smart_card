export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  homePhone?: string;
  jobTitle: string;
  department: string;
  company: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
  photoUrl?: string;
  nfcCardId?: string;
  referralId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  homePhone?: string;
  jobTitle: string;
  department: string;
  company: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
  photoUrl?: string;
}
