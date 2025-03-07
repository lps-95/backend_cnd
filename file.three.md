backend_cdn/
├─ .env
├─ .env.example
├─ .env.test
├─ .eslintignore
├─ .gitignore
├─ .idea/
│  ├─ .gitignore
│  ├─ backend_cdn.iml
│  ├─ codeStyles/
│  │  ├─ codeStyleConfig.xml
│  │  └─ Project.xml
│  ├─ inspectionProfiles/
│  ├─ material_theme_project_new.xml
│  ├─ modules.xml
│  ├─ prettier.xml
│  ├─ vcs.xml
│  └─ workspace.xml
├─ .npmrc
├─ .prettierrc
├─ .vscode/
│  ├─ extensions.json
│  └─ settings.json
├─ dist/
│  ├─ jest.config.d.ts
│  ├─ jest.config.js
│  ├─ jest.config.js.map
│  ├─ prisma/
│  │  ├─ seed.d.ts
│  │  ├─ seed.js
│  │  └─ seed.js.map
│  ├─ src/
│  │  ├─ app.module.d.ts
│  │  ├─ app.module.js
│  │  ├─ app.module.js.map
│  │  ├─ application/
│  │  │  ├─ dtos/
│  │  │  │  ├─ cnd-consultastion-query.dto.d.ts
│  │  │  │  ├─ cnd-consultastion-query.dto.js
│  │  │  │  ├─ cnd-consultastion-query.dto.js.map
│  │  │  │  ├─ cnd-consultation.dto.d.ts
│  │  │  │  ├─ cnd-consultation.dto.js
│  │  │  │  ├─ cnd-consultation.dto.js.map
│  │  │  │  ├─ cnd-job-data.interface.d.ts
│  │  │  │  ├─ cnd-job-data.interface.js
│  │  │  │  ├─ cnd-job-data.interface.js.map
│  │  │  │  ├─ company.dto.d.ts
│  │  │  │  ├─ company.dto.js
│  │  │  │  ├─ company.dto.js.map
│  │  │  │  ├─ employee.dto.d.ts
│  │  │  │  ├─ employee.dto.js
│  │  │  │  ├─ employee.dto.js.map
│  │  │  │  ├─ forgot-password.dto.d.ts
│  │  │  │  ├─ forgot-password.dto.js
│  │  │  │  ├─ forgot-password.dto.js.map
│  │  │  │  ├─ login-user.dto.d.ts
│  │  │  │  ├─ login-user.dto.js
│  │  │  │  ├─ login-user.dto.js.map
│  │  │  │  ├─ organ.dto.d.ts
│  │  │  │  ├─ organ.dto.js
│  │  │  │  ├─ organ.dto.js.map
│  │  │  │  ├─ refresh-token.dto.d.ts
│  │  │  │  ├─ refresh-token.dto.js
│  │  │  │  ├─ refresh-token.dto.js.map
│  │  │  │  ├─ reset-password.dto.d.ts
│  │  │  │  ├─ reset-password.dto.js
│  │  │  │  ├─ reset-password.dto.js.map
│  │  │  │  ├─ user.dto.d.ts
│  │  │  │  ├─ user.dto.js
│  │  │  │  ├─ user.dto.js.map
│  │  │  │  ├─ user.interface.d.ts
│  │  │  │  ├─ user.interface.js
│  │  │  │  └─ user.interface.js.map
│  │  │  ├─ exceptions/
│  │  │  │  ├─ auth/
│  │  │  │  │  ├─ authentication-failed.exception.d.ts
│  │  │  │  │  ├─ authentication-failed.exception.js
│  │  │  │  │  ├─ authentication-failed.exception.js.map
│  │  │  │  │  ├─ invalid-credentials.exception.d.ts
│  │  │  │  │  ├─ invalid-credentials.exception.js
│  │  │  │  │  ├─ invalid-credentials.exception.js.map
│  │  │  │  │  ├─ invalid-token.exception.d.ts
│  │  │  │  │  ├─ invalid-token.exception.js
│  │  │  │  │  └─ invalid-token.exception.js.map
│  │  │  │  ├─ base.exception.d.ts
│  │  │  │  ├─ base.exception.js
│  │  │  │  ├─ base.exception.js.map
│  │  │  │  ├─ filters/
│  │  │  │  │  ├─ user-already-exists.filter.d.ts
│  │  │  │  │  ├─ user-already-exists.filter.js
│  │  │  │  │  └─ user-already-exists.filter.js.map
│  │  │  │  ├─ prisma-error.exception.d.ts
│  │  │  │  ├─ prisma-error.exception.js
│  │  │  │  ├─ prisma-error.exception.js.map
│  │  │  │  └─ user/
│  │  │  │     ├─ email-conflict.exception.d.ts
│  │  │  │     ├─ email-conflict.exception.js
│  │  │  │     ├─ email-conflict.exception.js.map
│  │  │  │     ├─ user-already-exists-exception.d.ts
│  │  │  │     ├─ user-already-exists-exception.js
│  │  │  │     ├─ user-already-exists-exception.js.map
│  │  │  │     ├─ user-not-found.exception.d.ts
│  │  │  │     ├─ user-not-found.exception.js
│  │  │  │     └─ user-not-found.exception.js.map
│  │  │  └─ use-cases/
│  │  │     ├─ auth/
│  │  │     │  ├─ login-user.use-case.d.ts
│  │  │     │  ├─ login-user.use-case.js
│  │  │     │  ├─ login-user.use-case.js.map
│  │  │     │  ├─ logout-user.use-case.d.ts
│  │  │     │  ├─ logout-user.use-case.js
│  │  │     │  ├─ logout-user.use-case.js.map
│  │  │     │  ├─ refresh-token.use-case.d.ts
│  │  │     │  ├─ refresh-token.use-case.js
│  │  │     │  └─ refresh-token.use-case.js.map
│  │  │     ├─ cnd/
│  │  │     │  ├─ create-consultation.use-case.d.ts
│  │  │     │  ├─ create-consultation.use-case.js
│  │  │     │  └─ create-consultation.use-case.js.map
│  │  │     ├─ company/
│  │  │     │  ├─ create-company.use-case.d.ts
│  │  │     │  ├─ create-company.use-case.js
│  │  │     │  ├─ create-company.use-case.js.map
│  │  │     │  ├─ delete-company.use-case.d.ts
│  │  │     │  ├─ delete-company.use-case.js
│  │  │     │  ├─ delete-company.use-case.js.map
│  │  │     │  ├─ get-company.use-case.d.ts
│  │  │     │  ├─ get-company.use-case.js
│  │  │     │  ├─ get-company.use-case.js.map
│  │  │     │  ├─ list-companies.use-case.d.ts
│  │  │     │  ├─ list-companies.use-case.js
│  │  │     │  ├─ list-companies.use-case.js.map
│  │  │     │  ├─ update-company.use-case.d.ts
│  │  │     │  ├─ update-company.use-case.js
│  │  │     │  └─ update-company.use-case.js.map
│  │  │     ├─ employee/
│  │  │     │  ├─ create-employee.use-case.d.ts
│  │  │     │  ├─ create-employee.use-case.js
│  │  │     │  ├─ create-employee.use-case.js.map
│  │  │     │  ├─ list-employees.use-case.d.ts
│  │  │     │  ├─ list-employees.use-case.js
│  │  │     │  ├─ list-employees.use-case.js.map
│  │  │     │  ├─ remove-employee.use-case.d.ts
│  │  │     │  ├─ remove-employee.use-case.js
│  │  │     │  ├─ remove-employee.use-case.js.map
│  │  │     │  ├─ update-employee-role.use-case.d.ts
│  │  │     │  ├─ update-employee-role.use-case.js
│  │  │     │  └─ update-employee-role.use-case.js.map
│  │  │     ├─ index.d.ts
│  │  │     ├─ index.js
│  │  │     ├─ index.js.map
│  │  │     └─ user/
│  │  │        ├─ create-user.use-case.d.ts
│  │  │        ├─ create-user.use-case.js
│  │  │        ├─ create-user.use-case.js.map
│  │  │        ├─ delete-user.use-case.d.ts
│  │  │        ├─ delete-user.use-case.js
│  │  │        ├─ delete-user.use-case.js.map
│  │  │        ├─ get-user-profile.use-case.d.ts
│  │  │        ├─ get-user-profile.use-case.js
│  │  │        ├─ get-user-profile.use-case.js.map
│  │  │        ├─ list-users.use-case.d.ts
│  │  │        ├─ list-users.use-case.js
│  │  │        ├─ list-users.use-case.js.map
│  │  │        ├─ update-user-profile.use-case.d.ts
│  │  │        ├─ update-user-profile.use-case.js
│  │  │        └─ update-user-profile.use-case.js.map
│  │  ├─ common/
│  │  │  ├─ filter/
│  │  │  │  ├─ all-exceptions.filter.d.ts
│  │  │  │  ├─ all-exceptions.filter.js
│  │  │  │  ├─ all-exceptions.filter.js.map
│  │  │  │  ├─ user-already-exists.filter.d.ts
│  │  │  │  ├─ user-already-exists.filter.js
│  │  │  │  └─ user-already-exists.filter.js.map
│  │  │  ├─ logger.d.ts
│  │  │  ├─ logger.js
│  │  │  └─ logger.js.map
│  │  ├─ config/
│  │  │  ├─ env.d.ts
│  │  │  ├─ env.js
│  │  │  ├─ env.js.map
│  │  │  ├─ jwt.config.d.ts
│  │  │  ├─ jwt.config.js
│  │  │  ├─ jwt.config.js.map
│  │  │  ├─ organs-list.d.ts
│  │  │  ├─ organs-list.js
│  │  │  └─ organs-list.js.map
│  │  ├─ domain/
│  │  │  ├─ entities/
│  │  │  │  ├─ cnd-consultation.entity.d.ts
│  │  │  │  ├─ cnd-consultation.entity.js
│  │  │  │  ├─ cnd-consultation.entity.js.map
│  │  │  │  ├─ company.entity.d.ts
│  │  │  │  ├─ company.entity.js
│  │  │  │  ├─ company.entity.js.map
│  │  │  │  ├─ employee.entity.d.ts
│  │  │  │  ├─ employee.entity.js
│  │  │  │  ├─ employee.entity.js.map
│  │  │  │  ├─ organ.entity.d.ts
│  │  │  │  ├─ organ.entity.js
│  │  │  │  ├─ organ.entity.js.map
│  │  │  │  ├─ refresh-token.entity.d.ts
│  │  │  │  ├─ refresh-token.entity.js
│  │  │  │  ├─ refresh-token.entity.js.map
│  │  │  │  ├─ user.entity.d.ts
│  │  │  │  ├─ user.entity.js
│  │  │  │  └─ user.entity.js.map
│  │  │  ├─ repositories/
│  │  │  │  ├─ cnd-consultation.repository.d.ts
│  │  │  │  ├─ cnd-consultation.repository.js
│  │  │  │  ├─ cnd-consultation.repository.js.map
│  │  │  │  ├─ company.repository.d.ts
│  │  │  │  ├─ company.repository.js
│  │  │  │  ├─ company.repository.js.map
│  │  │  │  ├─ employee.repository.d.ts
│  │  │  │  ├─ employee.repository.js
│  │  │  │  ├─ employee.repository.js.map
│  │  │  │  ├─ organ.repository.d.ts
│  │  │  │  ├─ organ.repository.js
│  │  │  │  ├─ organ.repository.js.map
│  │  │  │  ├─ refresh-token.repository.d.ts
│  │  │  │  ├─ refresh-token.repository.js
│  │  │  │  ├─ refresh-token.repository.js.map
│  │  │  │  ├─ user.repository.d.ts
│  │  │  │  ├─ user.repository.js
│  │  │  │  └─ user.repository.js.map
│  │  │  ├─ services/
│  │  │  │  ├─ index.d.ts
│  │  │  │  ├─ index.js
│  │  │  │  ├─ index.js.map
│  │  │  │  ├─ password.service.d.ts
│  │  │  │  ├─ password.service.js
│  │  │  │  ├─ password.service.js.map
│  │  │  │  ├─ user-creation.service.d.ts
│  │  │  │  ├─ user-creation.service.js
│  │  │  │  ├─ user-creation.service.js.map
│  │  │  │  ├─ user-domain.service.d.ts
│  │  │  │  ├─ user-domain.service.js
│  │  │  │  ├─ user-domain.service.js.map
│  │  │  │  ├─ user-update.service.d.ts
│  │  │  │  ├─ user-update.service.js
│  │  │  │  └─ user-update.service.js.map
│  │  │  └─ value-objects/
│  │  │     ├─ cnpj.vo.d.ts
│  │  │     ├─ cnpj.vo.js
│  │  │     ├─ cnpj.vo.js.map
│  │  │     ├─ email.vo.d.ts
│  │  │     ├─ email.vo.js
│  │  │     ├─ email.vo.js.map
│  │  │     ├─ password.vo.d.ts
│  │  │     ├─ password.vo.js
│  │  │     └─ password.vo.js.map
│  │  ├─ infrastructure/
│  │  │  ├─ auth/
│  │  │  │  ├─ decorators/
│  │  │  │  │  ├─ permissions.decorator.d.ts
│  │  │  │  │  ├─ permissions.decorator.js
│  │  │  │  │  ├─ permissions.decorator.js.map
│  │  │  │  │  ├─ role.decorator.d.ts
│  │  │  │  │  ├─ role.decorator.js
│  │  │  │  │  └─ role.decorator.js.map
│  │  │  │  ├─ permissions.d.ts
│  │  │  │  ├─ permissions.js
│  │  │  │  ├─ permissions.js.map
│  │  │  │  └─ strategies/
│  │  │  │     ├─ google.strategy.d.ts
│  │  │  │     ├─ google.strategy.js
│  │  │  │     ├─ google.strategy.js.map
│  │  │  │     ├─ local.strategy.d.ts
│  │  │  │     ├─ local.strategy.js
│  │  │  │     └─ local.strategy.js.map
│  │  │  ├─ database/
│  │  │  │  ├─ infra.modules.d.ts
│  │  │  │  ├─ infra.modules.js
│  │  │  │  ├─ infra.modules.js.map
│  │  │  │  ├─ prisma/
│  │  │  │  │  ├─ prisma-cnd-consultation.repository.d.ts
│  │  │  │  │  ├─ prisma-cnd-consultation.repository.js
│  │  │  │  │  ├─ prisma-cnd-consultation.repository.js.map
│  │  │  │  │  ├─ prisma-company.repository.d.ts
│  │  │  │  │  ├─ prisma-company.repository.js
│  │  │  │  │  ├─ prisma-company.repository.js.map
│  │  │  │  │  ├─ prisma-employee.repository.d.ts
│  │  │  │  │  ├─ prisma-employee.repository.js
│  │  │  │  │  ├─ prisma-employee.repository.js.map
│  │  │  │  │  ├─ prisma-organ.repository.d.ts
│  │  │  │  │  ├─ prisma-organ.repository.js
│  │  │  │  │  ├─ prisma-organ.repository.js.map
│  │  │  │  │  ├─ prisma-refresh-token.repository.d.ts
│  │  │  │  │  ├─ prisma-refresh-token.repository.js
│  │  │  │  │  ├─ prisma-refresh-token.repository.js.map
│  │  │  │  │  ├─ prisma-user.repository.d.ts
│  │  │  │  │  ├─ prisma-user.repository.js
│  │  │  │  │  └─ prisma-user.repository.js.map
│  │  │  │  ├─ prisma.module.d.ts
│  │  │  │  ├─ prisma.module.js
│  │  │  │  ├─ prisma.module.js.map
│  │  │  │  ├─ prisma.service.d.ts
│  │  │  │  ├─ prisma.service.js
│  │  │  │  └─ prisma.service.js.map
│  │  │  ├─ guards/
│  │  │  │  ├─ auth.guard.d.ts
│  │  │  │  ├─ auth.guard.js
│  │  │  │  ├─ auth.guard.js.map
│  │  │  │  ├─ jwt-guard.auth.d.ts
│  │  │  │  ├─ jwt-guard.auth.js
│  │  │  │  ├─ jwt-guard.auth.js.map
│  │  │  │  ├─ policies.guard.d.ts
│  │  │  │  ├─ policies.guard.js
│  │  │  │  └─ policies.guard.js.map
│  │  │  ├─ modules/
│  │  │  │  ├─ auth/
│  │  │  │  │  ├─ auth.module.d.ts
│  │  │  │  │  ├─ auth.module.js
│  │  │  │  │  └─ auth.module.js.map
│  │  │  │  ├─ cnd/
│  │  │  │  │  ├─ cnd.module.d.ts
│  │  │  │  │  ├─ cnd.module.js
│  │  │  │  │  └─ cnd.module.js.map
│  │  │  │  ├─ companies/
│  │  │  │  │  ├─ companies.module.d.ts
│  │  │  │  │  ├─ companies.module.js
│  │  │  │  │  └─ companies.module.js.map
│  │  │  │  ├─ employee/
│  │  │  │  │  ├─ employee.module.d.ts
│  │  │  │  │  ├─ employee.module.js
│  │  │  │  │  └─ employee.module.js.map
│  │  │  │  ├─ organ/
│  │  │  │  │  ├─ organ.module.d.ts
│  │  │  │  │  ├─ organ.module.js
│  │  │  │  │  └─ organ.module.js.map
│  │  │  │  └─ users/
│  │  │  │     ├─ user.module.d.ts
│  │  │  │     ├─ user.module.js
│  │  │  │     └─ user.module.js.map
│  │  │  ├─ pipes/
│  │  │  │  ├─ parse-int.pipe.d.ts
│  │  │  │  ├─ parse-int.pipe.js
│  │  │  │  ├─ parse-int.pipe.js.map
│  │  │  │  ├─ zod-validation.pipe.d.ts
│  │  │  │  ├─ zod-validation.pipe.js
│  │  │  │  └─ zod-validation.pipe.js.map
│  │  │  └─ services/
│  │  │     ├─ auth.service.d.ts
│  │  │     ├─ auth.service.js
│  │  │     ├─ auth.service.js.map
│  │  │     ├─ certidao.service.d.ts
│  │  │     ├─ certidao.service.js
│  │  │     ├─ certidao.service.js.map
│  │  │     ├─ cnd-consultation.service.d.ts
│  │  │     ├─ cnd-consultation.service.js
│  │  │     ├─ cnd-consultation.service.js.map
│  │  │     ├─ company.service.d.ts
│  │  │     ├─ company.service.js
│  │  │     ├─ company.service.js.map
│  │  │     ├─ employee.service.d.ts
│  │  │     ├─ employee.service.js
│  │  │     ├─ employee.service.js.map
│  │  │     ├─ organ.service.d.ts
│  │  │     ├─ organ.service.js
│  │  │     ├─ organ.service.js.map
│  │  │     ├─ password-recovery.service.d.ts
│  │  │     ├─ password-recovery.service.js
│  │  │     ├─ password-recovery.service.js.map
│  │  │     ├─ pdf-generator.service.d.ts
│  │  │     ├─ pdf-generator.service.js
│  │  │     ├─ pdf-generator.service.js.map
│  │  │     ├─ rater-limiter.service.d.ts
│  │  │     ├─ rater-limiter.service.js
│  │  │     ├─ rater-limiter.service.js.map
│  │  │     ├─ refresh-token.service.d.ts
│  │  │     ├─ refresh-token.service.js
│  │  │     ├─ refresh-token.service.js.map
│  │  │     ├─ token-blacklist.service.d.ts
│  │  │     ├─ token-blacklist.service.js
│  │  │     ├─ token-blacklist.service.js.map
│  │  │     ├─ token.service.d.ts
│  │  │     ├─ token.service.js
│  │  │     ├─ token.service.js.map
│  │  │     ├─ user.service.d.ts
│  │  │     ├─ user.service.js
│  │  │     ├─ user.service.js.map
│  │  │     ├─ web-scraper.service.d.ts
│  │  │     ├─ web-scraper.service.js
│  │  │     └─ web-scraper.service.js.map
│  │  ├─ interfaces/
│  │  │  └─ http/
│  │  │     ├─ auth/
│  │  │     │  ├─ auth.controller.d.ts
│  │  │     │  ├─ auth.controller.js
│  │  │     │  ├─ auth.controller.js.map
│  │  │     │  ├─ google-auth.controller.d.ts
│  │  │     │  ├─ google-auth.controller.js
│  │  │     │  └─ google-auth.controller.js.map
│  │  │     ├─ cnd/
│  │  │     │  ├─ cnd.controller.d.ts
│  │  │     │  ├─ cnd.controller.js
│  │  │     │  └─ cnd.controller.js.map
│  │  │     ├─ company/
│  │  │     │  ├─ companies.controller.d.ts
│  │  │     │  ├─ companies.controller.js
│  │  │     │  └─ companies.controller.js.map
│  │  │     ├─ employee/
│  │  │     │  ├─ employee.controller.d.ts
│  │  │     │  ├─ employee.controller.js
│  │  │     │  └─ employee.controller.js.map
│  │  │     ├─ organ/
│  │  │     │  ├─ organ.controller.d.ts
│  │  │     │  ├─ organ.controller.js
│  │  │     │  └─ organ.controller.js.map
│  │  │     └─ user/
│  │  │        ├─ user.controller.d.ts
│  │  │        ├─ user.controller.js
│  │  │        └─ user.controller.js.map
│  │  ├─ main.d.ts
│  │  ├─ main.js
│  │  ├─ main.js.map
│  │  ├─ queues/
│  │  │  ├─ cnd.queue.d.ts
│  │  │  ├─ cnd.queue.js
│  │  │  └─ cnd.queue.js.map
│  │  ├─ scripts/
│  │  │  ├─ verify-api.d.ts
│  │  │  ├─ verify-api.js
│  │  │  └─ verify-api.js.map
│  │  ├─ tests/
│  │  │  ├─ factories/
│  │  │  │  ├─ casl/
│  │  │  │  │  ├─ casl-ability.factory.d.ts
│  │  │  │  │  ├─ casl-ability.factory.js
│  │  │  │  │  ├─ casl-ability.factory.js.map
│  │  │  │  │  ├─ casl-ability.module.d.ts
│  │  │  │  │  ├─ casl-ability.module.js
│  │  │  │  │  └─ casl-ability.module.js.map
│  │  │  │  ├─ user-factory.d.ts
│  │  │  │  ├─ user-factory.js
│  │  │  │  └─ user-factory.js.map
│  │  │  ├─ repositories/
│  │  │  │  └─ in-memory/
│  │  │  │     ├─ in-memory-cnd-consultation.repository.d.ts
│  │  │  │     ├─ in-memory-cnd-consultation.repository.js
│  │  │  │     ├─ in-memory-cnd-consultation.repository.js.map
│  │  │  │     ├─ in-memory-company.repository.d.ts
│  │  │  │     ├─ in-memory-company.repository.js
│  │  │  │     ├─ in-memory-company.repository.js.map
│  │  │  │     ├─ in-memory-employee.repository.d.ts
│  │  │  │     ├─ in-memory-employee.repository.js
│  │  │  │     ├─ in-memory-employee.repository.js.map
│  │  │  │     ├─ in-memory-organ.repository.d.ts
│  │  │  │     ├─ in-memory-organ.repository.js
│  │  │  │     ├─ in-memory-organ.repository.js.map
│  │  │  │     ├─ in-memory-user.repository.d.ts
│  │  │  │     ├─ in-memory-user.repository.js
│  │  │  │     └─ in-memory-user.repository.js.map
│  │  │  ├─ setup.d.ts
│  │  │  ├─ setup.js
│  │  │  └─ setup.js.map
│  │  └─ workers/
│  │     ├─ cnd.worker.d.ts
│  │     ├─ cnd.worker.js
│  │     └─ cnd.worker.js.map
│  ├─ tsconfig.build.tsbuildinfo
│  └─ tsconfig.json
├─ eslint.config.mjs
├─ jest.config.ts
├─ nest-cli.json
├─ package-lock.json
├─ package.json
├─ pnpm-lock.yaml
├─ prisma/
│  ├─ migrations/
│  │  ├─ 20250215104106_init/
│  │  │  └─ migration.sql
│  │  ├─ 20250215113328_init/
│  │  │  └─ migration.sql
│  │  ├─ 20250215121915_init_rbac_multitenant/
│  │  │  └─ migration.sql
│  │  ├─ 20250215123826_add_avatar_url/
│  │  │  └─ migration.sql
│  │  ├─ 20250217131831_add_password_hash/
│  │  │  └─ migration.sql
│  │  ├─ 20250217140136_/
│  │  │  └─ migration.sql
│  │  ├─ 20250217171543_update/
│  │  │  └─ migration.sql
│  │  ├─ 20250218190238_add_refresh_token/
│  │  │  └─ migration.sql
│  │  ├─ 20250218193412_fix_refresh_token/
│  │  │  └─ migration.sql
│  │  ├─ 20250220123750_ajuste_schema/
│  │  │  └─ migration.sql
│  │  ├─ 20250221203400_update_companu_schema/
│  │  │  └─ migration.sql
│  │  ├─ 20250222181910_create_organ_and_cdn_consults_model/
│  │  │  └─ migration.sql
│  │  ├─ 20250222203418_update_company/
│  │  │  └─ migration.sql
│  │  ├─ 20250226143944_update_schema/
│  │  │  └─ migration.sql
│  │  ├─ 20250226154629_update_organs/
│  │  │  └─ migration.sql
│  │  ├─ 20250226155702_organs/
│  │  │  └─ migration.sql
│  │  ├─ 20250303180018_add_fantasy_name/
│  │  │  └─ migration.sql
│  │  └─ migration_lock.toml
│  ├─ schema.prisma
│  └─ seed.ts
├─ README.md
├─ src/
│  ├─ app.module.ts
│  ├─ application/
│  │  ├─ @types/
│  │  │  ├─ express.d.ts
│  │  │  └─ passport-jwt.d.ts
│  │  ├─ dtos/
│  │  │  ├─ cnd-consultation-query.dto.ts
│  │  │  ├─ cnd-consultation.dto.ts
│  │  │  ├─ cnd-job-data.interface.ts
│  │  │  ├─ company.dto.ts
│  │  │  ├─ employee.dto.ts
│  │  │  ├─ forgot-password.dto.ts
│  │  │  ├─ login-user.dto.ts
│  │  │  ├─ organ.dto.ts
│  │  │  ├─ refresh-token.dto.ts
│  │  │  ├─ reset-password.dto.ts
│  │  │  ├─ user.dto.ts
│  │  │  └─ user.interface.ts
│  │  ├─ exceptions/
│  │  │  ├─ auth/
│  │  │  │  ├─ authentication-failed.exception.ts
│  │  │  │  ├─ invalid-credentials.exception.ts
│  │  │  │  └─ invalid-token.exception.ts
│  │  │  ├─ base.exception.ts
│  │  │  ├─ filters/
│  │  │  │  └─ user-already-exists-exceptions.filter.ts
│  │  │  ├─ prisma-error.exception.ts
│  │  │  └─ user/
│  │  │     ├─ email-conflict.exception.ts
│  │  │     ├─ user-already-exists-exception.ts
│  │  │     └─ user-not-found.exception.ts
│  │  ├─ organs.json
│  │  └─ use-cases/
│  │     ├─ auth/
│  │     │  ├─ login-user.use-case.ts
│  │     │  ├─ logout-user.use-case.ts
│  │     │  └─ refresh-token.use-case.ts
│  │     ├─ cnd/
│  │     │  └─ create-consultation.use-case.ts
│  │     ├─ company/
│  │     │  ├─ create-company.use-case.ts
│  │     │  ├─ delete-company.use-case.ts
│  │     │  ├─ get-company.use-case.ts
│  │     │  ├─ list-companies.use-case.ts
│  │     │  └─ update-company.use-case.ts
│  │     ├─ employee/
│  │     │  ├─ create-employee.use-case.ts
│  │     │  ├─ list-employees.use-case.ts
│  │     │  ├─ remove-employee.use-case.ts
│  │     │  └─ update-employee-role.use-case.ts
│  │     ├─ index.ts
│  │     └─ user/
│  │        ├─ create-user.use-case.ts
│  │        ├─ delete-user.use-case.ts
│  │        ├─ get-user-profile.use-case.ts
│  │        ├─ list-users.use-case.ts
│  │        └─ update-user-profile.use-case.ts
│  ├─ common/
│  │  ├─ filter/
│  │  │  ├─ all-exceptions.filter.ts
│  │  │  └─ user-already-exists-exceptions.filter.ts
│  │  └─ logger.ts
│  ├─ config/
│  │  ├─ env.ts
│  │  ├─ jwt.config.ts
│  │  └─ organs-list.ts
│  ├─ domain/
│  │  ├─ entities/
│  │  │  ├─ cnd-consultation.entity.ts
│  │  │  ├─ company.entity.ts
│  │  │  ├─ employee.entity.ts
│  │  │  ├─ organ.entity.ts
│  │  │  ├─ refresh-token.entity.ts
│  │  │  └─ user.entity.ts
│  │  ├─ repositories/
│  │  │  ├─ cnd-consultation.repository.ts
│  │  │  ├─ company.repository.ts
│  │  │  ├─ employee.repository.ts
│  │  │  ├─ organ.repository.ts
│  │  │  ├─ refresh-token.repository.ts
│  │  │  └─ user.repository.ts
│  │  ├─ services/
│  │  │  ├─ index.ts
│  │  │  ├─ password.service.ts
│  │  │  ├─ user-creation.service.ts
│  │  │  ├─ user-domain.service.ts
│  │  │  └─ user-update.service.ts
│  │  └─ value-objects/
│  │     ├─ cnpj.vo.ts
│  │     ├─ email.vo.ts
│  │     └─ password.vo.ts
│  ├─ infrastructure/
│  │  ├─ auth/
│  │  │  ├─ decorators/
│  │  │  │  ├─ permissions.decorator.ts
│  │  │  │  └─ role.decorator.ts
│  │  │  ├─ permissions.ts
│  │  │  └─ strategies/
│  │  │     ├─ google.strategy.ts
│  │  │     └─ local.strategy.ts
│  │  ├─ database/
│  │  │  ├─ infra.modules.ts
│  │  │  ├─ prisma/
│  │  │  │  ├─ prisma-cnd-consultation.repository.ts
│  │  │  │  ├─ prisma-company.repository.ts
│  │  │  │  ├─ prisma-employee.repository.ts
│  │  │  │  ├─ prisma-organ.repository.ts
│  │  │  │  ├─ prisma-refresh-token.repository.ts
│  │  │  │  └─ prisma-user.repository.ts
│  │  │  ├─ prisma.module.ts
│  │  │  └─ prisma.service.ts
│  │  ├─ guards/
│  │  │  ├─ auth.guard.ts
│  │  │  ├─ jwt-guard.auth.ts
│  │  │  └─ policies.guard.ts
│  │  ├─ modules/
│  │  │  ├─ auth/
│  │  │  │  └─ auth.module.ts
│  │  │  ├─ cnd/
│  │  │  │  └─ cnd.module.ts
│  │  │  ├─ companies/
│  │  │  │  └─ companies.module.ts
│  │  │  ├─ employee/
│  │  │  │  └─ employee.module.ts
│  │  │  ├─ organ/
│  │  │  │  └─ organ.module.ts
│  │  │  └─ users/
│  │  │     └─ user.module.ts
│  │  ├─ pipes/
│  │  │  ├─ parse-int.pipe.ts
│  │  │  └─ zod-validation.pipe.ts
│  │  └─ services/
│  │     ├─ auth.service.ts
│  │     ├─ certidao.service.ts
│  │     ├─ cnd-consultation.service.ts
│  │     ├─ company.service.ts
│  │     ├─ employee.service.ts
│  │     ├─ organ.service.ts
│  │     ├─ password-recovery.service.ts
│  │     ├─ pdf-generator.service.ts
│  │     ├─ rater-limiter.service.ts
│  │     ├─ refresh-token.service.ts
│  │     ├─ token-blacklist.service.ts
│  │     ├─ token.service.ts
│  │     ├─ user.service.ts
│  │     └─ web-scraper.service.ts
│  ├─ interfaces/
│  │  ├─ graphql/
│  │  └─ http/
│  │     ├─ auth/
│  │     │  ├─ auth.controller.ts
│  │     │  └─ google-auth.controller.ts
│  │     ├─ cnd/
│  │     │  └─ cnd.controller.ts
│  │     ├─ company/
│  │     │  └─ companies.controller.ts
│  │     ├─ employee/
│  │     │  └─ employee.controller.ts
│  │     ├─ organ/
│  │     │  └─ organ.controller.ts
│  │     └─ user/
│  │        └─ user.controller.ts
│  ├─ main.ts
│  ├─ queues/
│  │  └─ cnd.queue.ts
│  ├─ scripts/
│  │  └─ verify-api.ts
│  ├─ tests/
│  │  ├─ factories/
│  │  │  ├─ casl/
│  │  │  │  ├─ casl-ability.factory.ts
│  │  │  │  └─ casl-ability.module.ts
│  │  │  └─ user-factory.ts
│  │  ├─ repositories/
│  │  │  └─ in-memory/
│  │  │     ├─ in-memory-cnd-consultation.repository.ts
│  │  │     ├─ in-memory-company.repository.ts
│  │  │     ├─ in-memory-employee.repository.ts
│  │  │     ├─ in-memory-organ.repository.ts
│  │  │     └─ in-memory-user.repository.ts
│  │  ├─ setup.ts
│  │  └─ use-case-tests/
│  │     ├─ cnd-consultation.use-case.spec.ts
│  │     ├─ create-company.use-case.spec.ts
│  │     ├─ create-employee.use-case.spec.ts
│  │     ├─ create-user.use-case.spec.ts
│  │     ├─ get-user-profile.use-case.spec.ts
│  │     ├─ in-memory-company.repository.spec.ts
│  │     ├─ in-memory-employee.repository.spec.ts
│  │     ├─ login-user.use-case.spec.ts
│  │     ├─ logout-user.use-case.spec.ts
│  │     ├─ organ.service.spec.ts
│  │     └─ update-user.use-case.spec.ts
│  └─ workers/
│     └─ cnd.worker.ts
├─ tsconfig.build.json
└─ tsconfig.json
