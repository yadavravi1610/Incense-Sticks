import { Link } from "react-router";
import SpaOutlined from "@mui/icons-material/SpaOutlined";
import Navbar from "../components/store/Navbar";
import Footer from "../components/store/Footer";

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col bg-cream font-body text-ink">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <SpaOutlined sx={{ fontSize: 56 }} className="text-saffron" />
        <h1 className="mt-4 font-heading text-4xl font-bold text-maroon">Page not found</h1>
        <p className="mt-3 max-w-md text-ink/60">
          The page you are looking for does not exist or is coming soon.
        </p>
        <Link
          to="/"
          className="mt-8 rounded-full bg-maroon px-7 py-3 text-sm font-semibold text-white hover:bg-maroon-dark"
        >
          Back to Home
        </Link>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
