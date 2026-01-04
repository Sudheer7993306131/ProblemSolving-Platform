import { BrowserRouter, Routes, Route } from "react-router-dom";
import React,{lazy,Suspense} from "react";
const HomePage = lazy(() => import("./pages/HomePage"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const YourProblems = lazy(() => import("./pages/YourProblems"));
const Solved = lazy(() => import("./pages/Solved"));
const Navbar = lazy(() => import("./components/Navbar"));
const SolveProblem = lazy(() => import("./pages/SolveProblem"));
const Footer = lazy(() => import("./components/Footer"));



function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Suspense fallback={<h2>Loading page...</h2>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/your-problems" element={<YourProblems />} />
          <Route path="/solved-problems" element={<Solved />} />
          <Route path="/solve/:id" element={<SolveProblem />} />
        </Routes>
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
