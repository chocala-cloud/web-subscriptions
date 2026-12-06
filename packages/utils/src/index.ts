export {
  type AuthUrls,
  type AuthUrlsOptions,
  buildAuthUrls,
  buildLoginPath,
  LOGIN_PATH,
  LOGOUT_PATH,
  type LoginPathOptions,
  MOCK_LOGIN_PATH,
} from './auth/auth-urls';
export { type NeedsLoginInput, needsLogin } from './auth/session';
export {
  buildCookieName,
  type CookieNameOptions,
  DEFAULT_COOKIE_PREFIX,
} from './cookies/cookie-name';
export { type CreateEnvOptions, createEnv } from './env/create-env';
export {
  AppError,
  type BackendErrorPayload,
  BackendServiceError,
  ConfigurationError,
  isAppError,
  isBackendErrorPayload,
} from './errors/app-error';
export {
  ErrorMapper,
  type ErrorMapperOptions,
  errorMapper,
  type IErrorMapper,
} from './errors/error-mapper';
export {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_QUERY_PARAM,
  LOCALES,
  type Locale,
  matchAcceptLanguage,
  matchLocale,
} from './i18n/locales';
