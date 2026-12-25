import { SES } from './run.ts';
import { desktop } from './desktop.ts';

// Desktop crash log (crash.log in the save folder): any page error is written there with the day and hour, so a
// friend's crash can be read afterwards. At most 50 lines a session.
if (desktop && desktop.logError) {
  let n = 0;
  const where = () => {
    try {
      const V = SES.getView().state;
      return V ? ` [day ${V.day} ${V.hour.toFixed(2)} ${V.loc}]` : '';
    } catch {
      return '';
    }
  };
  const put = (t) => {
    if (n++ < 50)
      try {
        desktop.logError(t + where());
      } catch {
    // Private window or a full disk: play on without it.
  }
  };
  addEventListener('error', (e) => put((e.error && e.error.stack) || e.message || 'error'));
  addEventListener('unhandledrejection', (e) => put('unhandled: ' + ((e.reason && e.reason.stack) || e.reason)));
}
