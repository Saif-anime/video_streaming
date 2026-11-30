import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { Provider } from "react-redux";
import { store } from "./redux/store.js";

import App from "./App.jsx";
import Layout from "./component/Layout.jsx";
import Login from "./component/Login.jsx";
import Register from "./component/Register.jsx";
import Dashboard from "./Dashboard.jsx";
import ProtectRoute from "./component/ProtectRoute.jsx";
import VideoAdd from "./VideoAdd.jsx";
import VideoPage from "./VideoPage.jsx";
import "./index.css";

const router = createBrowserRouter([
  {
    path: "",
    element: <Layout />,
    children: [
      {
        path: "",
        element: <App />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "register",
        element: <Register />,
      },
      {
        path: "videos/:id",
        element: <VideoPage />,
      },
      {
        path: "dashboard",
        element: (
          <ProtectRoute>
            <Dashboard />
          </ProtectRoute>
        ),
      },
      {
        path: "dashboard/add_video",
        element: (
          <ProtectRoute>
            <VideoAdd />
          </ProtectRoute>
        ),
      },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>
);
