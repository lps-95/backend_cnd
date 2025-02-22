export enum Action {
  Manage = 'manage',
  Create = 'create',
  Read = 'read',
  Update = 'update',
  Delete = 'delete',
}

export type SubjectType = 'all' | 'User' | 'Company' | 'CND';

export enum Subject {
  User = 'User',
  Company = 'Company',
  CND = 'CND',
}
