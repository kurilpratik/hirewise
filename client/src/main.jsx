import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import DashboardLayout from "./layouts/DashboardLayout";
import HomePage from "./pages/HomePage";
import JobsPage from "./pages/JobsPage";
import NewJobPage from "./pages/NewJobPage";
import JobDetailsPage from "./pages/JobDetailsPage";
import ApplicationPage from "./pages/ApplicationPage";

const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  {
    element: <DashboardLayout />,
    children: [
      { path: "/home", element: <HomePage /> },
      { path: "/jobs", element: <JobsPage /> },
      { path: "/jobs/new", element: <NewJobPage /> },
      { path: "/jobs/:id", element: <JobDetailsPage /> },
      { path: "/applications/:id", element: <ApplicationPage /> },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
    {/* <App /> */}
  </StrictMode>,
);
