export interface CurrentUserProfile {
  pkiUserID: number;
  userName: string;
  firstName: string;
  lastName: string;
  userEmail: string;
  fkiRoleID: number;
  genderID: number | null;
  nationalityID: number | null;
  isActive: boolean;
  isBlocked: boolean;
  dateCreated: string | null;
  lastLogin: string | null;
}
