import { Search } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { siteTitle } from '../../config/site';
import { topNavItems } from '../../data/siteData';

export function TopNavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQuery(params.get('q') ?? '');
  }, [location.search]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextQuery = query.trim();

    if (!nextQuery) {
      navigate('/search');
      return;
    }

    navigate(`/search?q=${encodeURIComponent(nextQuery)}`);
  };

  return (
    <header className="fixed top-0 z-50 w-full glass-nav">
      <nav className="flex h-16 items-center justify-between px-6 md:px-8">
        <div className="flex items-center gap-8">
          <Link
            className="font-headline text-xl font-bold tracking-tight text-on-surface transition-opacity hover:opacity-80"
            to="/"
          >
            {siteTitle}
          </Link>
          <div className="hidden gap-6 md:flex">
            {topNavItems.map((item) => (
              <NavLink
                key={item.label}
                className={({ isActive }) =>
                  `border-b-2 pb-1 font-headline text-sm font-bold tracking-[-0.04em] transition-opacity duration-300 ${
                    isActive
                      ? 'border-primary-container text-primary-container'
                      : 'border-transparent text-on-surface opacity-60 hover:opacity-100'
                  }`
                }
                to={item.path}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <form className="hidden lg:block" onSubmit={handleSubmit}>
            <div className="flex items-center gap-2 rounded-full bg-surface-container-lowest px-4 py-1.5">
              <Search className="h-4 w-4 text-on-surface-variant" />
              <input
                className="w-48 bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant/50"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索工具、标签、场景"
                type="text"
                value={query}
              />
            </div>
          </form>
          <Link
            className="rounded-full bg-primary-container px-5 py-1.5 text-sm font-bold text-on-primary-container transition-transform hover:scale-95"
            to="/coming-soon/submit-tool"
          >
            提交工具
          </Link>
        </div>
      </nav>
    </header>
  );
}
