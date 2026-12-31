const { success, failure } = require('../utils/apiResponse');
const { loginSchema } = require('../validators/auth.validator');

function createAuthController(authService, cookieOptions) {
  const setRefreshCookie = (res, result) => res.cookie('buspulse_refresh', result.refreshToken, { ...cookieOptions, expires: result.refreshExpiresAt });
  return {
    login: async (req, res, next) => {
      try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) return failure(res, 422, 'Enter a valid email and password.', 'VALIDATION_ERROR');
        const result = await authService.login(parsed.data.email, parsed.data.password);
        setRefreshCookie(res, result);
        return success(res, { accessToken: result.accessToken, user: result.user }, 'Signed in successfully');
      } catch (error) { return next(error); }
    },
    refresh: async (req, res, next) => {
      try {
        const result = await authService.refresh(req.cookies?.buspulse_refresh);
        setRefreshCookie(res, result);
        return success(res, { accessToken: result.accessToken, user: result.user });
      } catch (error) { return next(error); }
    },
    logout: async (req, res, next) => {
      try {
        await authService.logout(req.cookies?.buspulse_refresh);
        res.clearCookie('buspulse_refresh', cookieOptions);
        return success(res, null, 'Signed out successfully');
      } catch (error) { return next(error); }
    },
    me: (req, res) => success(res, req.user.toSafeJSON())
  };
}

module.exports = { createAuthController };
