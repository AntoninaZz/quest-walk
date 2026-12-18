export enum RouteName {
  Home = 'home',
  SignIn = 'sign-in',
  SignUp = 'sign-up',
  Dashboard = 'dashboard',
  Profile = 'profile',
  QuestEditor = 'quest-editor',
  QuestResults = 'quest-results',
  PlayIntro = 'play-intro',
  Play = 'play',
  PlayResult = 'play-result',
  Admin = 'admin',
  NotFound = 'not-found'
}

export enum ThemeMode {
  Light = 'light',
  Dark = 'dark'
}

export enum AppLocale {
  En = 'en',
  Uk = 'uk'
}

export enum StorageKey {
  Theme = 'qw_theme',
  Locale = 'qw_locale',
  Nickname = 'qw_nickname'
}

export const DARK_MODE_CLASS = 'app-dark'
export const SECONDS_PER_MINUTE = 60
export const TOP_PLACES = 3

export const NEW_PASSWORD_INPUT_PROPS = { autocomplete: 'new-password' }
export const CURRENT_PASSWORD_INPUT_PROPS = { autocomplete: 'current-password' }
