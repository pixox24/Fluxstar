import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ContentProvider } from './lib/content';
import { CategoryPage } from './pages/CategoryPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { ToolDetailPage } from './pages/ToolDetailPage';

export default function App() {
  return (
    <BrowserRouter>
      <ContentProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/tool/:slug" element={<ToolDetailPage />} />
            <Route path="/coming-soon/:feature" element={<ComingSoonPage />} />
          </Route>
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </ContentProvider>
    </BrowserRouter>
  );
}
