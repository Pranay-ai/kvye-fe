"use client";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { logoutUser } from "../api/Auth/AuthService";
import { BrainCircuit, Settings, LogOut, Menu } from "lucide-react";
import { useRouter } from "next/navigation";

export default function HeaderLogin({ brand = "Kyvr" }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const btnRef = useRef(null);
  const router = useRouter();

  // Get user data from Redux store
  const userstore = useSelector((state) => state.user);

  //   console.log("HeaderLogin user:", user);

  const onLogout = () => {
    // Handle logout logic here, e.g., clear user data, redirect to login
    console.log("Logging out...");
    logoutUser()
      .then((response) => {
        console.log("Logout response:", response);
        if (response.success) {
          console.log("Logout successful, redirecting to login");
          router.push("/login");
        } else {
          console.error("Logout failed:", response.message);
        }
      })
      .catch((error) => {
        console.error("Logout error:", error);
      });
    // You can dispatch a logout action or clear user state

    // For example:
    // dispatch(logoutUser());
  };

  useEffect(() => {
    function onClickOutside(e) {
      if (!open) return;
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        btnRef.current &&
        !btnRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }
    function onEsc(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 md:h-20 flex items-center justify-between px-4 md:px-6 bg-slate-950/80 backdrop-blur-sm">
      {/* Brand */}
      <div className="flex items-center gap-2 select-none">
        <BrainCircuit className="text-sky-400 w-8 h-8" aria-hidden="true" />
        <span className="text-2xl font-bold text-white">{brand}</span>
      </div>

      {/* Menu trigger with username */}
      <div className="relative">
        <button
          ref={btnRef}
          type="button"
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls="user-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
          <span>{userstore.user.name || "US"}</span>
        </button>

        {/* Dropdown */}
        {open && (
          <div
            id="user-menu"
            role="menu"
            aria-label="User menu"
            ref={menuRef}
            className="absolute right-0 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/95 shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur p-1"
          >
            <button
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSettings
                  ? onSettings()
                  : (window.location.href = "/settings");
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/10 focus:outline-none"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              Settings
            </button>
            <button
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onLogout ? onLogout() : (window.location.href = "/logout");
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10 focus:outline-none"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
