import { Router } from 'express';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { config } from '../config';
import { UserService } from '../services/UserService';
import { User } from '../models/User';

const router = Router();
const userService = new UserService();

// Configure Google OAuth strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: config.google.clientId,
      clientSecret: config.google.clientSecret,
      callbackURL: config.google.callbackURL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const googleProfile = {
          id: profile.id,
          email: profile.emails?.[0]?.value || '',
          firstName: profile.name?.givenName || '',
          lastName: profile.name?.familyName || '',
          picture: profile.photos?.[0]?.value,
        };

        const result = await userService.googleAuth(googleProfile);
        return done(null, result as any);
      } catch (error) {
        console.error('Google authentication error:', error);
        return done(error);
      }
    }
  )
);

// Configure JWT strategy
passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.jwt.secret,
    },
    async (payload, done) => {
      try {
        const user = await User.findByPk(payload.id);
        if (user) {
          return done(null, user);
        }
        return done(null, false);
      } catch (error) {
        return done(error, false);
      }
    }
  )
);

// Google OAuth routes
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false }),
  (req, res) => {
    const result = req.user as any;
    const redirectUrl = `${config.frontendUrl}/auth/success?token=${result.tokens.accessToken}&refreshToken=${result.tokens.refreshToken}`;
    res.redirect(redirectUrl);
  }
);

export { router as oauthRoutes };
