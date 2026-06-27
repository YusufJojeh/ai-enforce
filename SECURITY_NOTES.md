# Security Notes

Last reviewed: 2026-06-27

## Dependency audit status

`npm audit --omit=dev` currently reports a high-severity transitive advisory through:

```text
@nestjs/platform-express@11.1.27 -> multer@2.1.1
```

The advisory concerns Multer denial-of-service vectors in multipart upload handling.

Current project impact:

- The API does not implement file uploads.
- No controller uses Nest file interceptors or multipart upload handling.
- The package is still installed because `@nestjs/platform-express` pins `multer` exactly.
- Latest `@nestjs/platform-express` available during this review was `11.1.27`, and it still declared `multer: 2.1.1`.
- `npm audit fix --force` proposes a breaking downgrade of Nest packages, so it was intentionally not applied.

Required follow-up:

- Re-run `npm audit --omit=dev` before production launch.
- Upgrade `@nestjs/platform-express` as soon as Nest releases a version that depends on patched `multer >= 2.2.0`.
- Do not add file upload endpoints until this transitive dependency is patched or the upload stack is explicitly replaced and tested.

## Development-only audit findings

Normal `npm audit` also reports moderate `js-yaml` findings through the Jest/ts-jest/Istanbul toolchain. These are development/test-only dependencies and are not included in production runtime when deploying the API with production dependencies.

Recommended follow-up:

- Revisit when Jest/ts-jest publish a non-breaking dependency chain update.
- Avoid `npm audit fix --force` unless a full test/build pass is planned after accepting the breaking dependency changes.
