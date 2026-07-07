import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { DashboardPage } from "./routes/dashboard";
import { LearningMapPage } from "./routes/learning-map";
import { PhonemeDetailPage } from "./routes/phoneme-detail";
import { PracticePage } from "./routes/practice";
import { ProfilePage } from "./routes/profile";
import { NotFoundPage } from "./routes/not-found";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/learn" element={<LearningMapPage />} />
          <Route path="/phoneme/:id" element={<PhonemeDetailPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
