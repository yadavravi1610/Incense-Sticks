import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/dashboard/adminlogin");
  };

  const buttons = [
    { name: "Home", path: "/dashboard" },
    { name: "Categories", path: "/dashboard/Category" },
    {name:"Product", path:"/dashboard/Product"},
    { name: "Orders", path: "/orders" },
  ];

  return (
    <header className="flex items-center justify-between bg-[#12121a] px-4 sm:px-7 py-3.5 text-white sticky top-0 z-50 shadow-lg">
      {/* LEFT - Logo */}
      <div
        className="flex items-center gap-3 cursor-pointer shrink-0"
        onClick={() => navigate("/dashboard")}
      >
        <div className="w-10 h-10 sm:w-11 sm:h-11 bg-violet-600 rounded-2xl flex items-center justify-center text-xl rotate-45 shadow-lg shadow-violet-600/40">
          <span className="-rotate-45 font-black">◆</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight hidden xs:block sm:block">
          Incense Sticks Admin
        </h2>
      </div>

      {/* CENTER - 3 Buttons */}
      <nav className="flex items-center gap-2 sm:gap-3">
        {buttons.map((btn) => {
          const isActive = location.pathname === btn.path;
          return (
            <button
              key={btn.name}
              onClick={() => {
                navigate(btn.path);
              }}
              className={`px-3 sm:px-6 py-2.5 rounded-full text- sm:text- font-semibold transition-all duration-200 border
        ${
          isActive
            ? "bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-600/30"
            : "bg-[#1e1e2a] border-[#2e2e3a] text-zinc-400 hover:text-white hover:border-zinc-600"
        }`}
            >
              {btn.name}
            </button>
          );
        })}
      </nav>

      {/* RIGHT - Search + Bell + Profile */}
      <div
        className="flex items-center gap-2 sm:gap-3 relative"
        ref={dropdownRef}
      >
        {/* Search */}
        <button className="hidden md:flex w-10 h-10 bg-[#1e1e2a] border border-[#2e2e3a] rounded-xl items-center justify-center text-lg hover:border-zinc-600 transition">
          🔍
        </button>

        {/* Bell */}
        <button className="relative w-10 h-10 bg-[#1e1e2a] border border-[#2e2e3a] rounded-xl flex items-center justify-center text-lg hover:border-zinc-600 transition">
          🔔
          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-violet-500 rounded-full border-2 border-[#1e1e2a]"></span>
        </button>

        {/* Profile Pic */}
        <div
          className="flex items-center gap-1.5 cursor-pointer"
          onClick={() => setOpen(!open)}
        >
          <img
            src="https://i.pravatar.cc/100?img=12"
            alt="admin"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border- border-violet-600 p- bg-[#12121a]"
          />
          <span
            className={`text- text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            ▼
          </span>
        </div>

        {/* Dropdown */}
        {open && (
          <div className="absolute top- right-0 w- bg-[#1c1c28] border border-[#2e2e3a] rounded-2xl p-2.5 shadow-2xl shadow-black/60 animate-in z-50">
            <button
              onClick={() => {
                navigate("/");
                setOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-[#2a2a3a] font-semibold flex items-center gap-3 transition"
            >
              <span className="text-violet-500 text-lg">🏠</span> Home
            </button>
            <button
              onClick={() => {
                navigate("/settings");
                setOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-[#2a2a3a] font-semibold flex items-center gap-3 transition"
            >
              <span className="text-violet-500 text-lg">⚙️</span> Settings
            </button>
            <div className="h-px bg-[#2e2e3a] my-1.5 mx-2"></div>
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-violet-600/10 font-semibold flex items-center gap-3 text-violet-400 transition"
            >
              <span className="text-lg">
                <i class="fa-solid fa-right-from-bracket"></i>
              </span>{" "}
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
