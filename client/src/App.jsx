import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import TopicPage from "./pages/TopicPage";
import TutorialsPage from "./pages/TutorialsPage";
import BlogPage from "./pages/BlogPage";
import ContactPage from "./pages/ContactPage";
import QuizList from "./pages/QuizList";
import TakeQuiz from "./pages/TakeQuiz";
import ExamplesPage from "./pages/ExamplesPage";
import ExampleDetailPage from "./pages/ExampleDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tutorial/:id" element={<TopicPage />} />
        <Route path="/tutorial/:id/topic/:topicIndex" element={<TopicPage />} />
        <Route path="/tutorial" element={<TutorialsPage />} />
        <Route path="/quizzes" element={<QuizList />} />
        <Route path="/quizzes/:quizId" element={<TakeQuiz />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:id" element={<BlogPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/examples" element={<ExamplesPage />} />
        <Route path="/examples/:id" element={<ExampleDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </Router>
  );
}

export default App;
