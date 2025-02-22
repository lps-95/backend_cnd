import { SetMetadata } from '@nestjs/common';
import type { Action, Subject } from '../permissions';

export const CHECK_POLICIES_KEY = 'check_policies';

export interface PolicyRequirement {
  action: Action;
  subject: Subject;
}

export const CheckPolicies = (...requirements: PolicyRequirement[]) =>
  SetMetadata(CHECK_POLICIES_KEY, requirements);
