# trhee

src/
├─ app.module.ts
├─ application/
│  ├─ @types/
│  │  ├─ express.d.ts
│  │  └─ passport-jwt.d.ts
│  ├─ dtos/
│  │  ├─ cnd-consultation-query.dto.ts
│  │  ├─ cnd-consultation.dto.ts
│  │  ├─ company.dto.ts
│  │  ├─ employee.dto.ts
│  │  ├─ forgot-password.dto.ts
│  │  ├─ login-user.dto.ts
│  │  ├─ organ.dto.ts
│  │  ├─ refresh-token.dto.ts
│  │  ├─ reset-password.dto.ts
│  │  └─ user.dto.ts
│  ├─ exceptions/
│  │  ├─ auth/
│  │  │  ├─ authentication-failed.exception.ts
│  │  │  ├─ invalid-credentials.exception.ts
│  │  │  └─ invalid-token.exception.ts
│  │  ├─ base.exception.ts
│  │  ├─ cnd-consultation/
│  │  │  ├─ cnd-consultation-already-processed.exception.ts
│  │  │  └─ cnd-consultation-not-found.exception.ts
│  │  ├─ company/
│  │  │  ├─ company-already-exists.exception.ts
│  │  │  ├─ company-fantasy-name-required.exception.ts
│  │  │  ├─ company-name-required.exception.ts
│  │  │  ├─ company-not-found.exception.ts
│  │  │  └─ invalid-cnpj.exception.ts
│  │  ├─ employee/
│  │  │  ├─ employee-already-exists.exception.ts
│  │  │  └─ employee-not-found.exception.ts
│  │  ├─ filters/
│  │  │  ├─ all-exceptions.filter.ts
│  │  │  ├─ cnd-consultation-already-processed.filter.ts
│  │  │  ├─ cnd-consultation-not-found.filter.ts
│  │  │  ├─ company-not-found.filter.ts
│  │  │  ├─ employee-not-found.filter.ts
│  │  │  └─ user-already-exists-exceptions.filter.ts
│  │  ├─ prisma-error.exception.ts
│  │  └─ user/
│  │     ├─ email-conflict.exception.ts
│  │     ├─ user-already-exists-exception.ts
│  │     └─ user-not-found.exception.ts
│  ├─ schemas/
│  │  ├─ cnd-consultation.schema.ts
│  │  ├─ company.schema.ts
│  │  ├─ employee.schema.ts
│  │  ├─ forgot-password.schema.ts
│  │  ├─ login-user.schema.ts
│  │  ├─ organ.schema.ts
│  │  ├─ refresh-token.schema.ts
│  │  ├─ reset-password.schema.ts
│  │  └─ user.schema.ts
│  ├─ scraping/
│  │  ├─ configs/
│  │  │  ├─ certificateScraper.ts
│  │  │  ├─ config.ts
│  │  │  └─ logger.ts
│  │  ├─ filterOrgaos.ts
│  │  ├─ organs.json
│  │  ├─ scrapeAll.ts
│  │  └─ testFilter.ts
│  └─ use-cases/
│     ├─ auth/
│     │  ├─ login-user.use-case.ts
│     │  ├─ logout-user.use-case.ts
│     │  └─ refresh-token.use-case.ts
│     ├─ cnd/
│     │  └─ create-consultation.use-case.ts
│     ├─ company/
│     │  ├─ create-company.use-case.ts
│     │  ├─ delete-company.use-case.ts
│     │  ├─ get-company.use-case.ts
│     │  ├─ list-companies.use-case.ts
│     │  └─ update-company.use-case.ts
│     ├─ employee/
│     │  ├─ create-employee.use-case.ts
│     │  ├─ list-employees.use-case.ts
│     │  ├─ remove-employee.use-case.ts
│     │  └─ update-employee-role.use-case.ts
│     ├─ index.ts
│     └─ user/
│        ├─ create-user.use-case.ts
│        ├─ delete-user.use-case.ts
│        ├─ get-user-profile.use-case.ts
│        ├─ list-users.use-case.ts
│        └─ update-user-profile.use-case.ts
├─ common/
│  ├─ logger.ts
│  └─ pipes/
│     ├─ parse-int.pipe.ts
│     └─ zod-validation.pipe.ts
├─ config/
│  ├─ env.ts
│  └─ jwt.config.ts
├─ domain/
│  ├─ entities/
│  │  ├─ cnd-consultation.entity.ts
│  │  ├─ company.entity.ts
│  │  ├─ employee.entity.ts
│  │  ├─ organ.entity.ts
│  │  ├─ refresh-token.entity.ts
│  │  └─ user.entity.ts
│  ├─ interfaces/
│  │  ├─ cnd-job-data.interface.ts
│  │  ├─ organ.interface.ts
│  │  ├─ scraping-result.interface.ts
│  │  └─ user.interface.ts
│  ├─ repositories/
│  │  ├─ cnd-consultation.repository.ts
│  │  ├─ company.repository.ts
│  │  ├─ employee.repository.ts
│  │  ├─ organ.repository.ts
│  │  ├─ refresh-token.repository.ts
│  │  └─ user.repository.ts
│  ├─ services/
│  │  ├─ cnd-job-data.interface.ts
│  │  ├─ index.ts
│  │  ├─ password.service.ts
│  │  ├─ user-creation.service.ts
│  │  ├─ user-domain.service.ts
│  │  └─ user-update.service.ts
│  └─ value-objects/
│     ├─ cnpj.vo.ts
│     ├─ email.vo.ts
│     └─ password.vo.ts
├─ infrastructure/
│  ├─ auth/
│  │  ├─ decorators/
│  │  │  ├─ permissions.decorator.ts
│  │  │  └─ role.decorator.ts
│  │  ├─ permissions.ts
│  │  └─ strategies/
│  │     ├─ google.strategy.ts
│  │     └─ local.strategy.ts
│  ├─ database/
│  │  ├─ infra.modules.ts
│  │  ├─ prisma/
│  │  │  ├─ prisma-cnd-consultation.repository.ts
│  │  │  ├─ prisma-company.repository.ts
│  │  │  ├─ prisma-employee.repository.ts
│  │  │  ├─ prisma-organ.repository.ts
│  │  │  ├─ prisma-refresh-token.repository.ts
│  │  │  └─ prisma-user.repository.ts
│  │  ├─ prisma.module.ts
│  │  └─ prisma.service.ts
│  ├─ guards/
│  │  ├─ auth.guard.ts
│  │  ├─ jwt-guard.auth.ts
│  │  └─ policies.guard.ts
│  ├─ modules/
│  │  ├─ auth/
│  │  │  └─ auth.module.ts
│  │  ├─ cnd/
│  │  │  └─ cnd.module.ts
│  │  ├─ companies/
│  │  │  └─ companies.module.ts
│  │  ├─ employee/
│  │  │  └─ employee.module.ts
│  │  ├─ organ/
│  │  │  └─ organ.module.ts
│  │  ├─ scraping/
│  │  │  └─ scraping.module.ts
│  │  └─ users/
│  │     └─ user.module.ts
│  └─ services/
│     ├─ auth.service.ts
│     ├─ certidao.service.ts
│     ├─ cnd-consultation.service.ts
│     ├─ company.service.ts
│     ├─ employee.service.ts
│     ├─ organ.service.ts
│     ├─ password-recovery.service.ts
│     ├─ pdf-generator.service.ts
│     ├─ rater-limiter.service.ts
│     ├─ refresh-token.service.ts
│     ├─ scraping.service.ts
│     ├─ token-blacklist.service.ts
│     ├─ token.service.ts
│     ├─ user.service.ts
│     └─ web-scraper.service.ts
├─ interfaces/
│  ├─ graphql/
│  └─ http/
│     ├─ auth/
│     │  ├─ auth.controller.ts
│     │  └─ google-auth.controller.ts
│     ├─ cnd/
│     │  └─ cnd.controller.ts
│     ├─ company/
│     │  └─ companies.controller.ts
│     ├─ employee/
│     │  └─ employee.controller.ts
│     ├─ organ/
│     │  └─ organ.controller.ts
│     ├─ scraping/
│     │  └─ scraping.controller.ts
│     └─ user/
│        └─ user.controller.ts
├─ main.ts
├─ queues/
│  └─ cnd.queue.ts
├─ scripts/
│  └─ verify-api.ts
├─ tests/
│  ├─ factories/
│  │  ├─ casl/
│  │  │  ├─ casl-ability.factory.ts
│  │  │  └─ casl-ability.module.ts
│  │  ├─ company.factory.ts
│  │  └─ user-factory.ts
│  ├─ repositories/
│  │  └─ in-memory/
│  │     ├─ in-memory-cnd-consultation.repository.ts
│  │     ├─ in-memory-company.repository.ts
│  │     ├─ in-memory-employee.repository.ts
│  │     ├─ in-memory-organ.repository.ts
│  │     └─ in-memory-user.repository.ts
│  ├─ setup.ts
│  └─ use-case-tests/
│     ├─ certificateScraper.spec.ts
│     ├─ cnd-consultation.use-case.spec.ts
│     ├─ create-company.use-case.spec.ts
│     ├─ create-employee.use-case.spec.ts
│     ├─ create-user.use-case.spec.ts
│     ├─ get-user-profile.use-case.spec.ts
│     ├─ in-memory-company.repository.spec.ts
│     ├─ in-memory-employee.repository.spec.ts
│     ├─ login-user.use-case.spec.ts
│     ├─ logout-user.use-case.spec.ts
│     ├─ organ.service.spec.ts
│     └─ update-user.use-case.spec.ts
└─ workers/
   └─ cnd.worker.ts
