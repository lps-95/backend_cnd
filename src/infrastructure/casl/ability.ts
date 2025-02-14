import { Ability, AbilityBuilder } from '@casl/ability'
import { User as PrismaUser } from '@prisma/client'

interface User extends PrismaUser {
  role: 'ADMIN' | 'MEMBER'
}

export type Actions = 'create' | 'read' | 'update' | 'delete' | 'manage'
interface Company {
  ownerId: string
}

export type Subjects = 'User' | 'Company' | 'CndQuery' | Company

export type AppAbility = Ability<[Actions, Subjects]>

export function defineAbilityFor(user: User): AppAbility {
  const { can, cannot, build } = new AbilityBuilder<
    Ability<[Actions, Subjects]>
  >(Ability)

  // Admin Role: Pode realizar qualquer operação
  if (user.role === 'ADMIN') {
    can('manage', 'User') // Pode acessar qualquer coisa
    can('manage', 'Company') // Pode acessar qualquer coisa
    can('manage', 'CndQuery') // Pode acessar qualquer coisa
  }

  // User Role: Permite acessar apenas sua própria empresa
  if (user.role === 'MEMBER') {
    can('read', 'Company', { ownerId: user.id })
    can('update', 'CndQuery', { userId: user.id })
  }

  return build()
}
