import {UserRoles} from './userRoles';

export class User {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  enabled: boolean;
  roles: UserRoles[];
}
