CHANGED: src/modules/{consultation,treatment,appointment,billing}/*.service.ts → Updated record detail lookup APIs to include creator's user role and return created_by object.
CHANGED: app/dashboard/patients/[id]/page.jsx → Added Action Menu "Info" option, fetching handler, details modal popup, and fixed dropdown menu clipping by adding overflow-visible on desktop.
CHANGED: dental-bruno/Auth/✅ Verify OTP.yml, ✅ Refresh Token.yml → Added Bruno post-response scripts to automatically extract and set access_token, refresh_token, and user_id environment variables.
CHANGED: src/modules/patient/medical-condition.controller.ts, patient.service.ts → Added update, status change, and delete routes for medical condition master.
CHANGED: src/modules/patient/patient.controller.ts, patient.service.ts → Added update route for patient medical condition notes.
ADDED: src/modules/patient/dto/* → Created UpdateMedicalConditionDto, UpdateMedicalConditionStatusDto, UpdatePatientMedicalConditionDto.
ADDED: dental-bruno/Patient/* → Created 4 new Bruno API collection files for the newly added routes.
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
ADDED: src/modules/organization/* → Created complete Organization and Branch module including DTOs, service, controller, and module wiring. Enforced role-based access control inside the service logic (OWNER, BRANCH_ADMIN, DOCTOR, RECEPTIONIST). Connected to app.module.ts.
ADDED: src/modules/upload/* → Created pure Upload API (`/upload/file`) using Cloudinary. Configured `resource_type: auto` to accept all dental files (Images, PDFs, DICOM, STL, ZIP up to 50MB) and upload them to `dental-software` folder. Returns public URL, size, and metadata.
ADDED: src/modules/notification/* → Created EmailService using Brevo SDK for sending professional OTP emails (Register, Login, Invite Staff) styled specifically for the Dental Clinic theme. Wired NotificationModule globally.
ADDED: src/modules/doctor/* → Created complete Doctor Module including `doctor_profiles`, `doctor_schedules`, and `doctor_leaves`. Generated full CRUD endpoints respecting `reqUser.org_id` and strict `Role` access guards. Hooked up validation DTOs.
CHANGED: src/modules/doctor/dto/*-doctor-profile.dto.ts → Swapped @IsDecimal() to @IsNumber() to allow int and float for default_consultation_fee
ADDED: src/modules/catalog/* → Module 4 Catalog (Service, Controller, DTOs, Module)
ADDED: src/modules/patient/* → Module 5 Patients (Service, Controller, DTOs, Module)
CHANGED: src/modules/auth/auth.controller.ts, auth.service.ts → Added public `GET /invite/:token` API for fetching invite info
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
ADDED: src/modules/organization/* → Created complete Organization and Branch module including DTOs, service, controller, and module wiring. Enforced role-based access control inside the service logic (OWNER, BRANCH_ADMIN, DOCTOR, RECEPTIONIST). Connected to app.module.ts.
ADDED: src/modules/upload/* → Created pure Upload API (`/upload/file`) using Cloudinary. Configured `resource_type: auto` to accept all dental files (Images, PDFs, DICOM, STL, ZIP up to 50MB) and upload them to `dental-software` folder. Returns public URL, size, and metadata.
ADDED: src/modules/notification/* → Created EmailService using Brevo SDK for sending professional OTP emails (Register, Login, Invite Staff) styled specifically for the Dental Clinic theme. Wired NotificationModule globally.
ADDED: src/modules/doctor/* → Created complete Doctor Module including `doctor_profiles`, `doctor_schedules`, and `doctor_leaves`. Generated full CRUD endpoints respecting `reqUser.org_id` and strict `Role` access guards. Hooked up validation DTOs.
CHANGED: src/modules/doctor/dto/*-doctor-profile.dto.ts → Swapped @IsDecimal() to @IsNumber() to allow int and float for default_consultation_fee
ADDED: src/modules/catalog/* → Module 4 Catalog (Service, Controller, DTOs, Module)
ADDED: src/modules/patient/* → Module 5 Patients (Service, Controller, DTOs, Module)
CHANGED: src/modules/auth/auth.controller.ts, auth.service.ts → Added public `GET /invite/:token` API for fetching invite info
CHANGED: src/app.module.ts → Wired CatalogModule and PatientModule
DELETED: None
FROZEN: None
ADDED: src/modules/consultation/* → Created complete Module 6 Consultations including DTOs, service, controller, and module wiring.
CHANGED: src/modules/consultation/entities/* → Aligned consultation document and chart entry models with requested API schemas (file_key, enums).
CHANGED: src/app.module.ts → Wired ConsultationModule.
CHANGED: src/modules/appointment/entities/appointment.model.ts → Added IN_PROGRESS to AppointmentStatus enum
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
ADDED: src/modules/organization/* → Created complete Organization and Branch module including DTOs, service, controller, and module wiring. Enforced role-based access control inside the service logic (OWNER, BRANCH_ADMIN, DOCTOR, RECEPTIONIST). Connected to app.module.ts.
ADDED: src/modules/upload/* → Created pure Upload API (`/upload/file`) using Cloudinary. Configured `resource_type: auto` to accept all dental files (Images, PDFs, DICOM, STL, ZIP up to 50MB) and upload them to `dental-software` folder. Returns public URL, size, and metadata.
ADDED: src/modules/notification/* → Created EmailService using Brevo SDK for sending professional OTP emails (Register, Login, Invite Staff) styled specifically for the Dental Clinic theme. Wired NotificationModule globally.
ADDED: src/modules/doctor/* → Created complete Doctor Module including `doctor_profiles`, `doctor_schedules`, and `doctor_leaves`. Generated full CRUD endpoints respecting `reqUser.org_id` and strict `Role` access guards. Hooked up validation DTOs.
CHANGED: src/modules/doctor/dto/*-doctor-profile.dto.ts → Swapped @IsDecimal() to @IsNumber() to allow int and float for default_consultation_fee
ADDED: src/modules/catalog/* → Module 4 Catalog (Service, Controller, DTOs, Module)
ADDED: src/modules/patient/* → Module 5 Patients (Service, Controller, DTOs, Module)
CHANGED: src/modules/auth/auth.controller.ts, auth.service.ts → Added public `GET /invite/:token` API for fetching invite info
CHANGED: src/app.module.ts → Wired CatalogModule and PatientModule
ADDED: src/modules/consultation/* → Created complete Module 6 Consultations including DTOs, service, controller, and module wiring.
CHANGED: src/modules/consultation/entities/* → Aligned consultation document and chart entry models with requested API schemas (file_key, enums).
CHANGED: src/app.module.ts → Wired ConsultationModule.
CHANGED: src/modules/appointment/entities/appointment.model.ts → Added IN_PROGRESS to AppointmentStatus enum
ADDED: src/modules/appointment/dto/* → Created CreateAppointmentDto, UpdateAppointmentStatusDto, RescheduleAppointmentDto
ADDED: src/modules/appointment/appointment.controller.ts, appointment.service.ts, appointment.module.ts → Created Appointment module with all 7 requested APIs and logic.
CHANGED: src/app.module.ts → Wired AppointmentModule.
ADDED: src/modules/billing/* → Created complete Module 9 Billing including DTOs, service, controller, and module wiring.
CHANGED: src/modules/billing/entities/invoice.model.ts, payment.model.ts → Aligned ENUM values with requested API schemas.
CHANGED: src/app.module.ts → Wired BillingModule.
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
ADDED: src/modules/organization/* → Created complete Organization and Branch module including DTOs, service, controller, and module wiring. Enforced role-based access control inside the service logic (OWNER, BRANCH_ADMIN, DOCTOR, RECEPTIONIST). Connected to app.module.ts.
ADDED: src/modules/upload/* → Created pure Upload API (`/upload/file`) using Cloudinary. Configured `resource_type: auto` to accept all dental files (Images, PDFs, DICOM, STL, ZIP up to 50MB) and upload them to `dental-software` folder. Returns public URL, size, and metadata.
ADDED: src/modules/notification/* → Created EmailService using Brevo SDK for sending professional OTP emails (Register, Login, Invite Staff) styled specifically for the Dental Clinic theme. Wired NotificationModule globally.
ADDED: src/modules/doctor/* → Created complete Doctor Module including `doctor_profiles`, `doctor_schedules`, and `doctor_leaves`. Generated full CRUD endpoints respecting `reqUser.org_id` and strict `Role` access guards. Hooked up validation DTOs.
CHANGED: src/modules/doctor/dto/*-doctor-profile.dto.ts → Swapped @IsDecimal() to @IsNumber() to allow int and float for default_consultation_fee
ADDED: src/modules/catalog/* → Module 4 Catalog (Service, Controller, DTOs, Module)
ADDED: src/modules/patient/* → Module 5 Patients (Service, Controller, DTOs, Module)
CHANGED: src/modules/auth/auth.controller.ts, auth.service.ts → Added public `GET /invite/:token` API for fetching invite info
CHANGED: src/app.module.ts → Wired CatalogModule and PatientModule
ADDED: src/modules/consultation/* → Created complete Module 6 Consultations including DTOs, service, controller, and module wiring.
CHANGED: src/modules/consultation/entities/* → Aligned consultation document and chart entry models with requested API schemas (file_key, enums).
CHANGED: src/app.module.ts → Wired ConsultationModule.
CHANGED: src/modules/appointment/entities/appointment.model.ts → Added IN_PROGRESS to AppointmentStatus enum
ADDED: src/modules/appointment/dto/* → Created CreateAppointmentDto, UpdateAppointmentStatusDto, RescheduleAppointmentDto
ADDED: src/modules/appointment/appointment.controller.ts, appointment.service.ts, appointment.module.ts → Created Appointment module with all 7 requested APIs and logic.
CHANGED: src/app.module.ts → Wired AppointmentModule.
ADDED: src/modules/billing/* → Created complete Module 9 Billing including DTOs, service, controller, and module wiring.
CHANGED: src/modules/billing/entities/invoice.model.ts, payment.model.ts → Aligned ENUM values with requested API schemas.
CHANGED: src/app.module.ts → Wired BillingModule.
CHANGED: src/modules/patient/patient.controller.ts, patient.module.ts → Added GET /patients/:id/pending-balance API and imported BillingModule.
ADDED: src/modules/prescription/* → Created complete Module 10 Prescriptions including DTOs, service, controller, and module wiring.
CHANGED: src/modules/prescription/entities/prescription-medicine.model.ts → Added missing quantity column.
CHANGED: src/app.module.ts → Wired PrescriptionModule.
ADDED: src/modules/finance/* → Created complete Module 11 Finance including Expense categories, Expenses, Income Reports, Expense Reports, and P&L Reports.
CHANGED: src/app.module.ts → Wired FinanceModule.
CHANGED: src/modules/catalog/catalog.controller.ts, catalog.service.ts → Added `DELETE /catalog/:id` API for soft deleting procedures (`is_active: false`).
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
ADDED: src/modules/organization/* → Created complete Organization and Branch module including DTOs, service, controller, and module wiring. Enforced role-based access control inside the service logic (OWNER, BRANCH_ADMIN, DOCTOR, RECEPTIONIST). Connected to app.module.ts.
ADDED: src/modules/upload/* → Created pure Upload API (`/upload/file`) using Cloudinary. Configured `resource_type: auto` to accept all dental files (Images, PDFs, DICOM, STL, ZIP up to 50MB) and upload them to `dental-software` folder. Returns public URL, size, and metadata.
ADDED: src/modules/notification/* → Created EmailService using Brevo SDK for sending professional OTP emails (Register, Login, Invite Staff) styled specifically for the Dental Clinic theme. Wired NotificationModule globally.
ADDED: src/modules/doctor/* → Created complete Doctor Module including `doctor_profiles`, `doctor_schedules`, and `doctor_leaves`. Generated full CRUD endpoints respecting `reqUser.org_id` and strict `Role` access guards. Hooked up validation DTOs.
CHANGED: src/modules/doctor/dto/*-doctor-profile.dto.ts → Swapped @IsDecimal() to @IsNumber() to allow int and float for default_consultation_fee
ADDED: src/modules/catalog/* → Module 4 Catalog (Service, Controller, DTOs, Module)
ADDED: src/modules/patient/* → Module 5 Patients (Service, Controller, DTOs, Module)
CHANGED: src/modules/auth/auth.controller.ts, auth.service.ts → Added public `GET /invite/:token` API for fetching invite info
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
ADDED: src/modules/organization/* → Created complete Organization and Branch module including DTOs, service, controller, and module wiring. Enforced role-based access control inside the service logic (OWNER, BRANCH_ADMIN, DOCTOR, RECEPTIONIST). Connected to app.module.ts.
ADDED: src/modules/upload/* → Created pure Upload API (`/upload/file`) using Cloudinary. Configured `resource_type: auto` to accept all dental files (Images, PDFs, DICOM, STL, ZIP up to 50MB) and upload them to `dental-software` folder. Returns public URL, size, and metadata.
ADDED: src/modules/notification/* → Created EmailService using Brevo SDK for sending professional OTP emails (Register, Login, Invite Staff) styled specifically for the Dental Clinic theme. Wired NotificationModule globally.
ADDED: src/modules/doctor/* → Created complete Doctor Module including `doctor_profiles`, `doctor_schedules`, and `doctor_leaves`. Generated full CRUD endpoints respecting `reqUser.org_id` and strict `Role` access guards. Hooked up validation DTOs.
CHANGED: src/modules/doctor/dto/*-doctor-profile.dto.ts → Swapped @IsDecimal() to @IsNumber() to allow int and float for default_consultation_fee
ADDED: src/modules/catalog/* → Module 4 Catalog (Service, Controller, DTOs, Module)
ADDED: src/modules/patient/* → Module 5 Patients (Service, Controller, DTOs, Module)
CHANGED: src/modules/auth/auth.controller.ts, auth.service.ts → Added public `GET /invite/:token` API for fetching invite info
CHANGED: src/app.module.ts → Wired CatalogModule and PatientModule
ADDED: src/modules/consultation/* → Created complete Module 6 Consultations including DTOs, service, controller, and module wiring.
CHANGED: src/modules/consultation/entities/* → Aligned consultation document and chart entry models with requested API schemas (file_key, enums).
CHANGED: src/app.module.ts → Wired ConsultationModule.
CHANGED: src/modules/appointment/entities/appointment.model.ts → Added IN_PROGRESS to AppointmentStatus enum
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
ADDED: src/modules/organization/* → Created complete Organization and Branch module including DTOs, service, controller, and module wiring. Enforced role-based access control inside the service logic (OWNER, BRANCH_ADMIN, DOCTOR, RECEPTIONIST). Connected to app.module.ts.
ADDED: src/modules/upload/* → Created pure Upload API (`/upload/file`) using Cloudinary. Configured `resource_type: auto` to accept all dental files (Images, PDFs, DICOM, STL, ZIP up to 50MB) and upload them to `dental-software` folder. Returns public URL, size, and metadata.
ADDED: src/modules/notification/* → Created EmailService using Brevo SDK for sending professional OTP emails (Register, Login, Invite Staff) styled specifically for the Dental Clinic theme. Wired NotificationModule globally.
ADDED: src/modules/doctor/* → Created complete Doctor Module including `doctor_profiles`, `doctor_schedules`, and `doctor_leaves`. Generated full CRUD endpoints respecting `reqUser.org_id` and strict `Role` access guards. Hooked up validation DTOs.
CHANGED: src/modules/doctor/dto/*-doctor-profile.dto.ts → Swapped @IsDecimal() to @IsNumber() to allow int and float for default_consultation_fee
ADDED: src/modules/catalog/* → Module 4 Catalog (Service, Controller, DTOs, Module)
ADDED: src/modules/patient/* → Module 5 Patients (Service, Controller, DTOs, Module)
CHANGED: src/modules/auth/auth.controller.ts, auth.service.ts → Added public `GET /invite/:token` API for fetching invite info
CHANGED: src/app.module.ts → Wired CatalogModule and PatientModule
ADDED: src/modules/consultation/* → Created complete Module 6 Consultations including DTOs, service, controller, and module wiring.
CHANGED: src/modules/consultation/entities/* → Aligned consultation document and chart entry models with requested API schemas (file_key, enums).
CHANGED: src/app.module.ts → Wired ConsultationModule.
CHANGED: src/modules/appointment/entities/appointment.model.ts → Added IN_PROGRESS to AppointmentStatus enum
ADDED: src/modules/appointment/dto/* → Created CreateAppointmentDto, UpdateAppointmentStatusDto, RescheduleAppointmentDto
ADDED: src/modules/appointment/appointment.controller.ts, appointment.service.ts, appointment.module.ts → Created Appointment module with all 7 requested APIs and logic.
CHANGED: src/app.module.ts → Wired AppointmentModule.
ADDED: src/modules/billing/* → Created complete Module 9 Billing including DTOs, service, controller, and module wiring.
CHANGED: src/modules/billing/entities/invoice.model.ts, payment.model.ts → Aligned ENUM values with requested API schemas.
CHANGED: src/app.module.ts → Wired BillingModule.
CHANGED: src/modules/auth/dto/register.dto.ts → Refined validation and made branch_city optional
CHANGED: src/modules/auth/auth.service.ts → Added database transaction and phone duplication check
CHANGED: src/config/database.config.ts → Added global underscored definition and enabled `sync: { alter: true }` in development to automatically apply schema changes without dropping the database.
CHANGED: tsconfig.json → Disabled useDefineForClassFields to fix Sequelize model shadowing validation errors
CHANGED: src/modules/**/*.model.ts (29 files) → Swapped @AllowNull(false) with @CreatedAt and @UpdatedAt decorators for all timestamp fields so Sequelize properly auto-manages them.
CHANGED: src/modules/auth/dto/verify-otp.dto.ts → Updated `otp` field to expect a number in the request body instead of a string.
CHANGED: src/modules/auth/auth.service.ts → Refactored `generateTokens`, `refresh`, and `logout` to properly save and validate sessions using the `RefreshToken` database model instead of basic user hashes.
CHANGED: src/modules/auth/strategies/jwt.strategy.ts → Added database lookup inside `validate` to instantly reject tokens from revoked or expired sessions, fully enforcing strict logout.
CHANGED: src/modules/auth/auth.module.ts → Registered `RefreshToken` model.
CHANGED: src/modules/auth/dto/invite-staff.dto.ts → Made `primary_branch_id` optional using `@IsOptional()`.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to auto-assign `primary_branch_id` if only 1 branch is provided, but throw a BAD_REQUEST if it's omitted when multiple branches are provided.
CHANGED: src/common/filters/global-exception.filter.ts → Enforced strict API error response schema (`{ success, message, error, statusCode }`) and added dynamic generation for `error` shortcodes like `BAD_REQUEST` or `UNAUTHORIZED`.
CHANGED: src/modules/auth/dto/register.dto.ts → Made `phone` field optional.
CHANGED: src/modules/auth/auth.service.ts → Wrapped phone duplication check with if condition for optional phone in registration.
CHANGED: src/modules/organization/dto/update-organization.dto.ts → Added optional `logo_url` field.
CHANGED: src/modules/organization/organization.service.ts → Handled `logo_url` in get and update organization operations.
CHANGED: src/main.ts → Fixed Vercel deployment by exporting a default serverless handler, importing `pg` to force bundling, and separating local bootstrap logic.
CHANGED: src/modules/auth/auth.service.ts → Refactored `logout` to accept optional `refresh_token`. Now accurately supports multi-session by verifying Argon2 hash and only revoking the specific session device.
CHANGED: src/modules/auth/auth.controller.ts → Updated `logout` endpoint to accept optional `refresh_token` from the request body.
CHANGED: src/modules/auth/auth.service.ts → Replaced internal mocked `sendEmail` with proper injection of `EmailService`. Now actually sends Brevo emails instead of logging `DEV EMAIL`.
CHANGED: src/main.ts → Added custom request logging middleware and root `/` path handler.
CHANGED: src/modules/auth/auth.controller.ts → Added comprehensive staff management APIs (`getStaffById`, `updateStaff`, `updateStaffStatus`, `getStaffBranches`).
CHANGED: src/modules/auth/auth.service.ts → Added service logic for `getStaffById`, `updateStaff`, `updateStaffStatus` (with token revocation on deactivate), and `getStaffBranches`.
ADDED: src/modules/organization/* → Created complete Organization and Branch module including DTOs, service, controller, and module wiring. Enforced role-based access control inside the service logic (OWNER, BRANCH_ADMIN, DOCTOR, RECEPTIONIST). Connected to app.module.ts.
ADDED: src/modules/upload/* → Created pure Upload API (`/upload/file`) using Cloudinary. Configured `resource_type: auto` to accept all dental files (Images, PDFs, DICOM, STL, ZIP up to 50MB) and upload them to `dental-software` folder. Returns public URL, size, and metadata.
ADDED: src/modules/notification/* → Created EmailService using Brevo SDK for sending professional OTP emails (Register, Login, Invite Staff) styled specifically for the Dental Clinic theme. Wired NotificationModule globally.
ADDED: src/modules/doctor/* → Created complete Doctor Module including `doctor_profiles`, `doctor_schedules`, and `doctor_leaves`. Generated full CRUD endpoints respecting `reqUser.org_id` and strict `Role` access guards. Hooked up validation DTOs.
CHANGED: src/modules/doctor/dto/*-doctor-profile.dto.ts → Swapped @IsDecimal() to @IsNumber() to allow int and float for default_consultation_fee
ADDED: src/modules/catalog/* → Module 4 Catalog (Service, Controller, DTOs, Module)
ADDED: src/modules/patient/* → Module 5 Patients (Service, Controller, DTOs, Module)
CHANGED: src/modules/auth/auth.controller.ts, auth.service.ts → Added public `GET /invite/:token` API for fetching invite info
CHANGED: src/app.module.ts → Wired CatalogModule and PatientModule
ADDED: src/modules/consultation/* → Created complete Module 6 Consultations including DTOs, service, controller, and module wiring.
CHANGED: src/modules/consultation/entities/* → Aligned consultation document and chart entry models with requested API schemas (file_key, enums).
CHANGED: src/app.module.ts → Wired ConsultationModule.
CHANGED: src/modules/appointment/entities/appointment.model.ts → Added IN_PROGRESS to AppointmentStatus enum
ADDED: src/modules/appointment/dto/* → Created CreateAppointmentDto, UpdateAppointmentStatusDto, RescheduleAppointmentDto
ADDED: src/modules/appointment/appointment.controller.ts, appointment.service.ts, appointment.module.ts → Created Appointment module with all 7 requested APIs and logic.
CHANGED: src/app.module.ts → Wired AppointmentModule.
ADDED: src/modules/billing/* → Created complete Module 9 Billing including DTOs, service, controller, and module wiring.
CHANGED: src/modules/billing/entities/invoice.model.ts, payment.model.ts → Aligned ENUM values with requested API schemas.
CHANGED: src/app.module.ts → Wired BillingModule.
CHANGED: src/modules/patient/patient.controller.ts, patient.module.ts → Added GET /patients/:id/pending-balance API and imported BillingModule.
ADDED: src/modules/prescription/* → Created complete Module 10 Prescriptions including DTOs, service, controller, and module wiring.
CHANGED: src/modules/prescription/entities/prescription-medicine.model.ts → Added missing quantity column.
CHANGED: src/app.module.ts → Wired PrescriptionModule.
ADDED: src/modules/finance/* → Created complete Module 11 Finance including Expense categories, Expenses, Income Reports, Expense Reports, and P&L Reports.
CHANGED: src/app.module.ts → Wired FinanceModule.
CHANGED: src/modules/catalog/catalog.controller.ts, catalog.service.ts → Added `DELETE /catalog/:id` API for soft deleting procedures (`is_active: false`).
CHANGED: src/modules/auth/entities/user.model.ts, staff.controller.ts, staff.service.ts → Added `is_deleted` field to User model. Updated `deleteStaff` to set `is_deleted: true`, and updated `getStaffList` to filter out deleted staff by default but include both active and inactive staff.
CHANGED: src/modules/catalog/entities/procedure-catalog.model.ts, catalog.service.ts → Refactored `deleteCatalog` to act like staff delete by using `is_deleted: true` flag and skipping `is_active` modifications on delete. Added database column.
CHANGED: src/modules/treatment/dto/create-phase.dto.ts, treatment.service.ts → Made `cost` optional when creating or updating treatment phases. It now automatically pulls `default_cost` from the `ProcedureCatalog` if `procedure_id` is passed and `cost` is omitted.
CHANGED: src/modules/auth/auth.service.ts → Updated `inviteStaff` to intercept when the owner is invited as a DOCTOR. Instead of failing, it now creates a `DoctorProfile` for the owner without altering their `OWNER` role.
CHANGED: src/modules/doctor/doctor.service.ts → Updated access checks (`verifyDoctorAccess`, `getDoctorProfile`) to accept both `[Role.DOCTOR, Role.OWNER]` instead of just `Role.DOCTOR`.
CHANGED: src/modules/staff/staff.service.ts → Updated `getStaffList` logic so that when the frontend filters by `role=DOCTOR`, it also fetches owners who have a `DoctorProfile`.
CHANGED: src/modules/auth/auth.service.ts → Fixed TypeScript compilation error for `UserRole` vs `Role` mismatch. Adjusted the return signature of the intercept block to perfectly match what the frontend expects (`email`, `role`, `invite_token`), preventing frontend crashes and suppressing the invite email (since owners are already active).
CHANGED: src/modules/staff/staff.module.ts → Fixed `UnknownDependenciesException` by adding `DoctorProfile` model to `SequelizeModule.forFeature` since it was injected into the `StaffService`.
CHANGED: src/modules/doctor/dto/create-doctor-schedule.dto.ts, update-doctor-schedule.dto.ts → Added `@Min(30)` and `@Max(120)` validation to `slot_duration_minutes`.
CHANGED: src/modules/auth/auth.service.ts → Reworked the Owner as Doctor invite flow. It now legitimately generates an `invite_token`, actually emails the owner with the invite link, allows the frontend `GET /invite/:token` to bypass the `PENDING` check for owners, and allows `POST /accept-invite` to skip the OTP step entirely, immediately marking the setup as complete!
CHANGED: src/modules/staff/staff.service.ts → Updated `getStaffList` so that if no `role` filter is provided (i.e. fetching the main all-staff list), it will now include the Owner if they have a `DoctorProfile`. Their role is also overridden to `DOCTOR` in the API response so the frontend UI correctly badges them and allows doctor-specific actions on them from the list.
NEXT: Wait for next module or instructions from user.

CHANGED: src/config/database.config.ts → Kept 2 warm DB connections (0 on Vercel), raised idle to 5 minutes and enabled keepAlive to avoid ~900ms reconnects.
CHANGED: src/modules/treatment/treatment.service.ts → Removed per-phase and per-plan queries and parallelised plan detail lookups.
CHANGED: src/modules/prescription/prescription.service.ts → Batched prescription list lookups; create now builds its response after commit.
CHANGED: src/modules/consultation/consultation.service.ts, src/modules/patient/patient.service.ts → Parallelised record detail lookups.
CHANGED: src/modules/prescription/prescription.service.ts → Scoped prescription list and get-by-id to the user's organization via the patient, closing a cross-clinic data leak.
CHANGED: src/modules/patient/patient.service.ts → Replaced `any` with real types and applied Prettier; no behaviour change.
ADDED: src/common/interfaces/request-user.interface.ts → Type for the logged-in user passed to services.
CHANGED: tsconfig.json → Removed deprecated and unused `baseUrl`.
NEXT: getPatients puts the branch_id query value into raw SQL unescaped (SQL injection risk).
CHANGED: vercel.json → Pinned functions to hnd1 (Tokyo), next to the Supabase database.
CHANGED: dental-frontend app/login/page.jsx → Opens the dashboard right after OTP verification instead of waiting for 12 preload calls.
NEXT: Move startup schema changes (~65 sequential queries in onModuleInit hooks) out of cold start into a deploy-time step.
CHANGED: dental-frontend book/reschedule appointment and create/edit invoice dialogs → Use the month calendar (CustomDatePicker) instead of the wheel picker.
CHANGED: dental-frontend components/ui/custom-date-picker.jsx → Added `portal` and `clearable` options; fixed today being unselectable with a minDate in IST and the Today button picking the wrong month.
CHANGED: dental-frontend lib/slot-utils.js → Clear messages when a doctor has no schedule that day, no schedule at the branch, or is on leave.
CHANGED: src/modules/patient/patient.service.ts → A mobile number already used in the clinic now returns 409 DUPLICATE_MOBILE with the existing patients; `allow_duplicate_mobile: true` confirms a shared family number. Added patient.service.spec.ts.
CHANGED: src/common/filters/global-exception.filter.ts → Error responses include `data` when an exception provides it.
CHANGED: dental-frontend register/edit patient dialogs → Show a shared-number warning (duplicate-mobile-dialog.jsx) instead of blocking.
CHANGED: tsconfig.json → Set `types` and `strict: false` explicitly so VS Code (TypeScript 6) matches the project compiler; no build change.
CHANGED: src/modules/consultation → Added `PATCH /consultations/:id/reopen`; dental-frontend patient page Consultations menu now offers Complete / Open by status.
ADDED: dental-frontend clinic-wide list pages for consultations, treatment plans, prescriptions and invoices (components/records/record-list-page.jsx), opened from a new arrow menu on Patients in the sidebar.
CHANGED: dental-frontend components/sidebar.jsx → Header breadcrumb replaced by an icon + page name box; the separate Appointments sidebar entry moved into the Patients arrow menu.
CHANGED: dental-frontend components/sidebar.jsx → Desktop sidebar narrowed from 288px to 240px (logo spacing reduced to fit).
CHANGED: dental-frontend components/records/record-list-page.jsx → Consultations, treatment plans, prescriptions and invoices lists now use the Patients page table design (avatar, file number chip, actions menu, numbered pages, mobile cards).
ADDED: src/common/utils/patient-record-search.ts → `search` query on the consultations, treatment plans and invoices lists (patient name, file number, mobile, plus complaint / plan title / invoice number).
ADDED: dental-frontend record list pages → New button (pick a patient, then the existing form opens on the patient page via `?create=`), search box and status filters. Draft invoices and On Hold plans have no filter of their own but still show under All.
CHANGED: dental-frontend record list pages → Actions menu now matches the patient page tabs (View, Info, Complete/Open, Edit for prescriptions, Delete). Shared pieces moved to components/records/record-info-modal.jsx, components/records/delete-record-dialog.jsx, components/prescriptions/prescription-form-dialog.jsx and lib/consultation-status.js.
CHANGED: dental-frontend record list pages → After picking a patient the create form now opens on the same page (the `?create=` link to the patient page is removed). The consultation form moved to components/consultations/create-consultation-dialog.jsx and is shared with the patient page.
CHANGED: dental-frontend chart type names → Adult is shown as Permanent and Pediatric as Deciduous; Mixed is only offered on consultations that already use it. Stored values are unchanged.
CHANGED: dental-frontend dental chart → Chart type dropdown is highlighted; deciduous teeth (51-85) now use the permanent tooth pictures (lib/consultation-constants.js getToothImagePath). Tooth numbers are unchanged.
CHANGED: dental-frontend → Deciduous teeth are shown with a letter for the position (55 → 5E) on the chart, lists, treatment plans and invoices. Saved tooth numbers are unchanged.
ADDED: src/modules/prescription/treatment-prescription.{service,controller}.ts, entities/treatment-prescription.model.ts → One saved prescription per catalog treatment (`/treatment-prescriptions`). The `treatment_prescriptions` table and the `prescriptions.treatment_prescription_id` column are created at startup.
CHANGED: src/modules/treatment/treatment.service.ts, src/modules/prescription/prescription.service.ts → Selecting a treatment in a plan adds its saved prescription to the patient (once per treatment per plan). Editing that patient prescription changes only that patient; the treatment prescription is edited only on its own page. Removing a phase moves the automatic prescription to another phase of the same treatment, or deletes it.
ADDED: dental-frontend app/dashboard/settings/treatment-prescriptions/page.jsx → Treatment Prescription page under Catalog in the sidebar, using the shared record list and prescription form.
ADDED: src/modules/catalog/procedure-instruction.{service,controller}.ts, entities/procedure-instruction.model.ts → Patient instructions per catalog procedure (`/procedure-instructions`), one bullet point per line. The `procedure_instructions` table is created at startup. The catalog list and treatment plan phases return them as `instructions`.
ADDED: dental-frontend components/catalog/instruction-dialog.jsx, app/dashboard/settings/catalog/[id]/page.jsx → Instructions popup after adding a procedure, and an Instructions page opened by clicking a procedure. Treatment plan forms and phases show the instructions, with a Send on WhatsApp button (opens WhatsApp with the message ready).
CHANGED: src/modules/appointment/appointment.service.ts, src/common/utils/doctor-shifts.ts → Appointments can be booked, edited and rescheduled on days missing from the doctor's schedule, using the hours of their other days (9 AM - 9 PM if they have none). Leave, holidays and overlaps still block. `/appointments/slots` marks such days with `off_day: true`; dental-frontend shows a notice above the slots.
