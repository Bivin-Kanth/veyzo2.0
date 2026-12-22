import { useLayoutEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import Welcome from './pages/Welcome';
import SignIn from './pages/SignIn';
import Gateway from './pages/Gateway';
import Discovery from './pages/Discovery';
import Review from './pages/Review';
import Account from './pages/Account';

/* A new page starts at the top; Back returns to where you were. */
function ScrollToTop() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useLayoutEffect(() => {
    if (type !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, type]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/gateway" element={<Gateway />} />
        <Route path="/discovery" element={<Discovery />} />
        <Route path="/review/*" element={<Review />} />
        <Route path="/account/*" element={<Account />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
