import { useAuthStore } from "@/store/auth-store";

// Re-export User type from auth-store for convenience
export type User = ReturnType<typeof useAuthStore.getState> extends { user: infer U | null } ? U : any;

/** Auth provider from backend (User entity) */
export type AuthProvider = "LOCAL" | "GOOGLE";

/** User item as returned by admin list/detail APIs (UserDto) */
export interface AdminUserListItem {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN" | "SUPERADMIN";
  provider?: AuthProvider;
  createdAt?: string;
  deletedAt?: string | null;
  profile?: {
    bio?: string;
    phoneNumber?: string;
    dateOfBirth?: string;
    addresses?: string;
    avatarUrl?: string;
    preferences?: Record<string, unknown>;
  };
}

export interface AdminCreateUserRequest {
  name: string;
  email: string;
  password?: string;
  role?: 'USER' | 'ADMIN' | 'SUPERADMIN';
}

export interface AdminUpdateUserRequest {
  name?: string;
  email?: string;
  role?: 'USER' | 'ADMIN' | 'SUPERADMIN';
  profile?: {
    bio?: string;
    phoneNumber?: string;
    dateOfBirth?: string;
    addresses?: string;
    avatarUrl?: string;
    preferences?: Record<string, any>;
  };
}

export interface AdminListUsersParams {
  sort?: 'name' | 'email' | 'createdAt';
}
