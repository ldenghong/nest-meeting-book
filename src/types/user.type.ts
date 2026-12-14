import { Permission } from '../entitys/permission.entity.js';

export interface findUserInfo {
  id: number;
  username: string;
  isAdmin: boolean;
  roles: string[];
  permissions: Permission[];
}
