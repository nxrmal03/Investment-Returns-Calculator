/**
 * Sentry settings shared by the browser and the server. Without a DSN nothing is sent.
 * Reports say what broke and where, never who the visitor is or what they typed.
 */
export const errorAlertSettings = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    stackFrameVariables: false,
  },
};
