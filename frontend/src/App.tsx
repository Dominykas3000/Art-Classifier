import { BrowserRouter, Route, Routes } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import RequireAuth from "./components/RequireAuth";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import ArtList from "./pages/ArtList";
import SearchResult from "./pages/SearchResult";
import Artwork from "./pages/Artwork";
import UploadNew from "./pages/UploadNew";
import Login from "./pages/Login";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <div className="flex flex-col justify-between min-h-screen">
        <section className="py-9">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/art" element={<ArtList />} />
            <Route path="/search" element={<SearchResult />} />
            <Route path="/art/:id" element={<Artwork />} />
            <Route
              path="/art/new"
              element={
                <RequireAuth>
                  <UploadNew />
                </RequireAuth>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </section>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
