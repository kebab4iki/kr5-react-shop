import { createRoot } from 'react-dom/client';
import { App, resolveRoute } from './app';

const { pathname, search } = window.location;
const page = pathname.split('/').pop()?.replace(/\.html$/, '');
const route = resolveRoute(page, new URLSearchParams(search));
createRoot(document.getElementById('root')).render(<App {...route} />);
