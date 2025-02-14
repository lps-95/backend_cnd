// src/controllers/user/get-user-profile-controller.ts


import { makeGetUserProfileUseCase } from '@/infrastructure/factories/make-get-user-profile-use-case'
import { type FastifyReply, type FastifyRequest } from 'fastify'

export async function getUserProfileController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    // Supondo que o middleware populou request.user com { id: string, ... }
    const userId = (request as any).user.id
    const useCase = makeGetUserProfileUseCase()
    const profile = await useCase.execute(userId)
    return reply.status(200).send(profile)
  } catch (error: any) {
    return reply.status(404).send({ message: error.message })
  }
}
