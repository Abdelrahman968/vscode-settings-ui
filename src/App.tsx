import AuthorPage from './AuthorPage';
import Home from './Home';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/author', element: <AuthorPage /> },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
