import { createRoot } from 'react-dom/client';
import { App, resolveRoute } from './app';
import { getSeo } from './seo';

const { pathname, search } = window.location;
const page = pathname.split('/').pop()?.replace(/\.html$/, '');
const route = resolveRoute(page, new URLSearchParams(search));
document.title = getSeo(route.entry, route.query).title;
createRoot(document.getElementById('root')).render(<App {...route} />);
