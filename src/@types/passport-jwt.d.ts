// src/application/@types/passport-jwt.d.ts
declare module 'passport-jwt' {
  export interface JwtFromRequestFunction {
    (req: any): string | undefined;
  }
}
