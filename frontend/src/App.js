import './App.css';
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from './Components/Navbar';
import ProtectedRoute from './Components/ProtectedRoute';

// Pages
import LoginPage from './Pages/LoginPage';
import Dashboard from './Pages/Dashboard';
import AdminDashBoard from './Pages/AdminDashBoard';
import StudentDashboard from './Pages/StudentDashBoard';
import AddUsers from './Pages/AddUsers';
import UploadVideo from './Pages/UploadVideo';
import VideoPlayer from "./Pages/VideoPlayer";
import VideosList from './Pages/VideosList';
import AssignmentsPage from './Pages/AssignmentsPage';
import CreateAssignmentPage from './Pages/CreateAssignmentsPage';
import AboutPage from './Pages/AboutPage';
import UpdateUsers from './Pages/UpdateUsers';
import Students from './Pages/Student';
import AddCourse from './Pages/AddCourse';
import Course from './Pages/Course';
import UpdateCourse from './Pages/UpdateCourse';
import UploadNotes from './Pages/UploadNotes';
import ViewNotes from './Pages/ViewNotes';
import VideosLists from './Pages/VideosLists';
import CreateQuiz from './Pages/CreateQuiz';
import QuizList from './Pages/QuizList';
import AttemptQuizPage from './Pages/AttemptQuiz';
import AiGenerator from './Pages/AiGenerator';
import MockInterview from './Pages/MockInterview';
import Home from './Components/Home';
import FormSection from './Components/FormSection';
import Contact from './Components/Contact';
import Placement from './Components/Placement';
import CoursesPage from './Pages/CoursePage';
import ServicesPage from './Pages/ServicesPage';

function App() {
  return (
    <Routes>

      {/* LOGIN (No Navbar) */}
      <Route path="/login" element={<LoginPage />} />

      <Route path='/' element={<Home />} />
      <Route path='/formsection' element={<FormSection />} />
      <Route path='/contact' element={<Contact />} />
      <Route path='/placement' element={<Placement />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/services" element={<ServicesPage />} />


      {/*  PUBLIC + DASHBOARD PAGES */}
      <Route path="/dashboard" element={<Navbar><Dashboard /></Navbar>} />
      <Route path="/videos" element={<ProtectedRoute><Navbar><VideosList /></Navbar></ProtectedRoute>} />
      <Route path="/video/:fileName" element={<ProtectedRoute><Navbar><VideoPlayer /></Navbar></ProtectedRoute>} />


      {/*  STUDENT */}
      <Route path="/student" element={<ProtectedRoute><Navbar><StudentDashboard /></Navbar></ProtectedRoute>} />
      <Route path="/assignments" element={<ProtectedRoute><Navbar><AssignmentsPage /></Navbar></ProtectedRoute>} />
      <Route path="/viewNotes" element={<ProtectedRoute><Navbar><ViewNotes /></Navbar></ProtectedRoute>} />

      {/*  ADMIN */}
      <Route path="/admin" element={<ProtectedRoute role="ADMIN"><Navbar><AdminDashBoard /></Navbar></ProtectedRoute>} />
      <Route path="/adduser" element={<ProtectedRoute role="ADMIN"><Navbar><AddUsers /></Navbar></ProtectedRoute>} />
      <Route path="/students" element={<ProtectedRoute role="ADMIN"><Navbar><Students /></Navbar></ProtectedRoute>} />
      <Route path="/addCourse" element={<ProtectedRoute role="ADMIN"><Navbar><AddCourse /></Navbar></ProtectedRoute>} />
      <Route path="/courseList" element={<ProtectedRoute role="ADMIN"><Navbar><Course /></Navbar></ProtectedRoute>} />
      <Route path="/updatecourse" element={<ProtectedRoute role="ADMIN"><Navbar><UpdateCourse /></Navbar></ProtectedRoute>} />
      <Route path="/uploadvideo" element={<ProtectedRoute role="ADMIN"><Navbar><UploadVideo /></Navbar></ProtectedRoute>} />
      <Route path="/createassignment" element={<ProtectedRoute role="ADMIN"><Navbar><CreateAssignmentPage /></Navbar></ProtectedRoute>} />
      <Route path="/addNotes" element={<ProtectedRoute role="ADMIN"><Navbar><UploadNotes /></Navbar></ProtectedRoute>} />
      <Route path="/updateuser" element={<ProtectedRoute role="ADMIN"><Navbar><UpdateUsers /></Navbar></ProtectedRoute>} />
      <Route path="/videosLists" element={<ProtectedRoute role="ADMIN"><Navbar><VideosLists /></Navbar></ProtectedRoute>} />
      <Route path="/createQuiz" element={<ProtectedRoute role="ADMIN"><Navbar><CreateQuiz /></Navbar></ProtectedRoute>} />
      <Route path="/quiz" element={<ProtectedRoute><Navbar><QuizList /></Navbar></ProtectedRoute>} />
      <Route path="/quiz/:id" element={<ProtectedRoute><Navbar><AttemptQuizPage /></Navbar></ProtectedRoute>} />

      <Route path="/ai-generator" element={<ProtectedRoute role="ADMIN"><Navbar><AiGenerator /></Navbar></ProtectedRoute>} />
      <Route path="/mock-interview" element={<ProtectedRoute><Navbar><MockInterview /></Navbar></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;