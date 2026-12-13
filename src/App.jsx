import { createBrowserRouter, RouterProvider } from 'react-router-dom';


import CategoriasPage from './pages/CategoriasPage';
import ChistesPage from './pages/ChistesPage';
import RootLayout from './components/RootLayout';
const router = createBrowserRouter([
 {
   path: '/',
   element: <RootLayout />,
   children: [
     {
       path: '/',
       element: <CategoriasPage />,
     },
     {
       path: '/categorias',
       element: <CategoriasPage />,
     },
     {
       path: '/categoria/:idcategoria/chistes',
       element: <ChistesPage />,
     },
   ],
 },
]);
const App = () => {
   return (
       <RouterProvider router={router} />
   );
}


export default App;
