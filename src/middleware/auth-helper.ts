import type { FastifyRequest } from 'fastify'

export function getCurrentUserId(request: FastifyRequest): string {
  if (
    !request.user ||
    typeof request.user !== 'object' ||
    !('id' in request.user)
  ) {
    throw new Error('Usuário não autenticado')
  }

  return String(request.user.id) // ✅ Convertendo explicitamente para `string`
}
