import { createHashRouter } from "react-router-dom";
import { Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import LoginLayout from "../layouts/LoginLayout";
import Home from "../pages/Home";
import Lessons from "../pages/Lessons";
import Marks from "../pages/Marks";
import Ranking from "../pages/Ranking";
import ExtraLessons from "../pages/ExtraLessons";
import History from "../pages/History";   // ✅ shu qator yetishmayotgan edi
import Shop from "../pages/Shop";

const routes = createHashRouter([
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            index: true,
            element: <Home />,
          },
          {
            path: 'lessons',
            element: <Lessons />,
          },
          {
            path: 'marks',
            element: <Marks />,
          },
          {
            path: 'ranking',
            element: <Ranking />,
          },
          {
            path: 'extra-lessons',
            element: <ExtraLessons />,
          },
          {
            path: 'extra-lessons/history',
            element: <History />,
          },
          {
            path: 'extraLessons',
            element: <Navigate to='/extra-lessons' replace />,
          },
		  {
            path: 'Shop',
            element: <Shop />,
          },
        ],
      },
    ],
  },
  {
    path: '/login',
    element: <LoginLayout />,
  },
])

export default routes