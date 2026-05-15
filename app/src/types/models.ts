export interface AuditorProfile {
  id: number;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  roles: string[];
}

export interface MenuItem {
  key: string;
  label: string;
  icon?: string;
  route: string;
  children?: MenuItem[] | null;
}