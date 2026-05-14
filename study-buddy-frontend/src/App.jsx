import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Home from "./Pages/Home";
import CreateSession from "./Pages/CreateSession";
import About from "./Pages/About"
import SessionDetails from "./Pages/SessionDetails";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BuddyQuiz from "./components/BuddyQuiz";

function App() {
  return (
    <BrowserRouter>
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/"            element={<Home />} />
            <Route path="/login"       element={<Login />} />
            <Route path="/register"    element={<Register />} />
            <Route path="/create"      element={<CreateSession />} />
            <Route path="/about"       element={<About />} />
            <Route path="/session/:id" element={<SessionDetails />} />
          </Routes>
        </main>
        <Footer />
        <BuddyQuiz />
      </div>
    </BrowserRouter>
  );
}

export default App;