// // src/test/createTestAppWithRepo.ts
// import { makeUpdateCompanyUseCase } from '@/infrastructure/factories/make-update-company-use-case'
// import fastify from 'fastify'

// export function createTestAppWithRepo(companiesRepository: any) {
//   const app = fastify()

//   app.put('/companies/:companyId', async (request, reply) => {
//     // Aqui usamos a factory passando nosso repositório in-memory
//     const updateCompanyUseCase = makeUpdateCompanyUseCase(companiesRepository)
//     try {
//       const { companyId } = request.params as { companyId: string }
//       const updateData = request.body
//       const { company } = await updateCompanyUseCase.execute({
//         companyId,
//         ...(typeof updateData === 'object' && updateData !== null
//           ? updateData
//           : {}),
//       })
//       reply.status(200).send(company)
//     } catch (err: any) {
//       console.error(err)
//       reply.status(err.statusCode || 500).send({ error: err.message })
//     }
//   })

//   return app
// }
