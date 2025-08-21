// RootLayout.jsx
import HeaderLogin from "../components/HeaderLogin";
import ProtectedRoute from "../components/ProtectedRoute";

export const metadata = {
  title: "Kyvr",
  description: "Your app description",
};

export default function RootLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen bg-slate-950 text-slate-300 font-sans antialiased">
        <HeaderLogin />
        <main className="pt-16 md:pt-20">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
