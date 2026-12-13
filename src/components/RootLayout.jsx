import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';


const RootLayout = () => (
<div className="min-vh-100 d-flex flex-column container shadow">
  <Header />
  <main className="flex-grow-1">
    <Outlet />
  </main>
  <Footer />
</div>
);
export default RootLayout;
