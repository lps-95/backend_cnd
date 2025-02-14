import { app } from './_app'
import { env } from './env'

const startServer = async () => {
  try {
    await app.listen({
      host: '0.0.0.0',
      port: env.PORT || 3333,
    })

    console.log('🚀 HTTP Server Running on http://localhost:3333')
  } catch (err) {
    console.error('🚨 Erro ao iniciar o servidor:', err)
    process.exit(1)
  }
}

startServer()
