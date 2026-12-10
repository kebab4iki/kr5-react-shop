import { renderToString } from 'react-dom/server';
import { App } from './app';

export { getSeo, seoPages, siteUrl } from './seo';

export function renderPage(props) {
  return renderToString(<App {...props} />);
}
