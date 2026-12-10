import { useEffect, useState } from 'react';
import { Header, Footer } from './components';
import { Home, Catalog, Category, Favorites, Product, Contacts } from './pages';
import { About } from './about';
import { CartPage } from './cart-page';
import { CartProvider } from './cart-state';
import { FavoritesProvider } from './favorites';
import { useScrollReveal } from './scroll-reveal';
import { FloatingTools } from './shop-assistant';
import { AccountPage } from './account-page';
import { AccountProvider } from './account-state';
import { ComparePage } from './compare-page';
import { CompareProvider } from './compare-state';
import { LanguageProvider } from './language';
import { SearchPage } from './search-ui';
import { searchQuery } from './site-search';
import { StoresPage } from './stores-page';

const routes = {
  index: Home, catalog: Catalog, favorites: Favorites,
  category: Category, product: Product, cart: CartPage, contacts: Contacts, about: About,
  account: AccountPage, compare: ComparePage, search: SearchPage, stores: StoresPage,
};

export function resolveRoute(name, query) {
  const detail = /^(product|category)-([a-z0-9-]+)$/.exec(name ?? '');
  if (detail) {
    const [, entry, id] = detail;
    return { entry, query: new URLSearchParams({ id }) };
  }
  return { entry: Object.hasOwn(routes, name) ? name : 'index', query };
}

export function App({ entry, query }) {
  const [compact, setCompact] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const Content = routes[entry];
  useScrollReveal();

  useEffect(() => {
    function updateChrome() {
      setCompact(window.scrollY > 88);
      setShowTop(window.scrollY > 450);
    }
    updateChrome();
    window.addEventListener('scroll', updateChrome, { passive: true });
    return () => window.removeEventListener('scroll', updateChrome);
  }, []);

  return (
    <LanguageProvider entry={entry} query={query}>
      <AccountProvider>
        <CartProvider>
          <CompareProvider>
            <FavoritesProvider>
              <Header page={entry} compact={compact} search={entry === 'search' ? searchQuery(query.get('q')) : ''} />
              <main id="main" className={entry === 'index' ? 'page-main page-main--home' : 'container page-main'} tabIndex={-1}>
                <Content query={query} />
              </main>
              <Footer />
              <FloatingTools showTop={showTop} />
            </FavoritesProvider>
          </CompareProvider>
        </CartProvider>
      </AccountProvider>
    </LanguageProvider>
  );
}
