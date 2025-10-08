export type RoleType = '' | '*' | 'admin' | 'user';

export interface UserRole {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export interface UserState {
  name?: string;
  avatar?: string;
  job?: string;
  organization?: string;
  location?: string;
  email?: string;
  introduction?: string;
  personalWebsite?: string;
  jobName?: string;
  organizationName?: string;
  locationName?: string;
  phone?: string;
  registrationDate?: string;
  accountId?: string;
  certification?: number;
  role: RoleType;
  // New fields for role-based permissions
  roles: UserRole[];
  permissions: string[];
  organizations: string[];
}
