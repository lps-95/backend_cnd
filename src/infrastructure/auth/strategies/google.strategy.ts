import { env } from '@/config/env';
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import {
  Profile,
  Strategy,
  StrategyOptions,
  VerifyCallback,
} from 'passport-google-oauth20';

interface GoogleUser {
  googleId: string;
  email: string;
  name: string;
}

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor() {
    super({
      clientID: env.GOOGLE_CLIENT_ID!, // usamos ! para afirmar que a variável não é undefined
      clientSecret: env.GOOGLE_CLIENT_SECRET!,
      callbackURL: env.GOOGLE_CALLBACK_URL!,
      scope: ['email', 'profile'],
      passReqToCallback: false,
    } as StrategyOptions);
  }

  validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): void {
    // Extraímos os dados relevantes do perfil
    const { id, emails, displayName } = profile;
    // Verificamos se existe email e usamos explicitamente o tipo
    const user: GoogleUser = {
      googleId: id,
      email: emails && emails.length > 0 ? emails[0].value : '',
      name: displayName,
    };
    return done(null, user);
  }
}
