import { useState, useEffect } from "react";
import {
  Link,
  useNavigate,
  useSearch,
  useLocation,
} from "@tanstack/react-router";
import {
  Building2,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Shield,
  ShoppingBag,
  PlusCircle,
  ListFilter,
  Users,
  FileText,
  ChevronDown,
  Home,
  BookOpen,
  Settings,
} from "lucide-react";
import { useAuth } from "../../features/auth/AuthProvider";
import { useQuery } from "@tanstack/react-query";
import { getCart } from "../../features/dashboard/cartApi";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback } from "../ui/avatar";

/* ─── Role-based nav configurations ──────────────── */
// Guest: visible on landing page exploration — browse pills
// Customer: browse + cart badge + My Bookings
// Seller: My Listings + Post Property
// Admin: Admin Panel with sub-links

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const search: any = useSearch({ strict: false });
  const currentType = search?.type;
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavFilter = (type?: "SALE" | "RENT") => {
    navigate({
      to: "/",
      search: (prev: any) => ({ ...prev, type, page: 0 }),
      resetScroll: false,
    });
  };

  const isCustomer = isAuthenticated && user?.role === "CUSTOMER";
  const isSeller = isAuthenticated && user?.role === "SELLER";
  const isAdmin = isAuthenticated && user?.role === "ADMIN";

  /* Cart count — only fetched for customers */
  const { data: cartItems } = useQuery({
    queryKey: ["cart"],
    queryFn: getCart,
    enabled: isCustomer,
  });
  const cartCount = cartItems?.length ?? 0;

  const location = useLocation();
  const isHomePage = location.pathname === "/";

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/" });
    setMobileOpen(false);
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 z-50 w-full text-white transition-all duration-300 ${
          isHomePage
            ? isScrolled
              ? "bg-[#0F172A] shadow-xl border-b border-white/5"
              : "bg-transparent border-transparent"
            : "bg-[#0F172A] shadow-xl border-b border-white/5"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center justify-between h-16 gap-4">
            {/* ── Logo ── */}
            <Link
              to="/"
              className="flex items-center gap-2.5 text-white flex-shrink-0 hover:opacity-90 transition-opacity"
              onClick={() => setMobileOpen(false)}
            >
              <div className="bg-[#FF385C] p-1.5 rounded-lg shadow-md shadow-rose-500/30">
                <Building2 size={20} strokeWidth={2.5} className="text-white" />
              </div>
              <div className="hidden sm:flex flex-col leading-none">
                <span className="text-[9px] text-slate-500 font-semibold tracking-[0.2em] uppercase">
                  EstateFlow
                </span>
                <span className="text-[15px] font-bold tracking-tight text-white leading-none">
                  RealNest
                </span>
              </div>
            </Link>

            {/* ══════════════════════════════════════
              CENTER NAV — role-dependent
          ══════════════════════════════════════ */}

            {/* GUEST & CUSTOMER — property browse pills */}
            {(!isAuthenticated || isCustomer) && (
              <div className="hidden md:flex items-center gap-1 bg-white/5 rounded-full px-2 py-1.5 border border-white/8 md:absolute md:left-1/2 md:-translate-x-1/2">
                <button
                  onClick={() => handleNavFilter(undefined)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                    !currentType
                      ? "bg-white text-[#0F172A] shadow-md font-bold"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Home
                    size={13}
                    className={!currentType ? "text-rose-500" : ""}
                  />
                  All
                </button>
                <button
                  onClick={() => handleNavFilter("SALE")}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                    currentType === "SALE"
                      ? "bg-white text-[#0F172A] shadow-md font-bold"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400 mr-0.5" />
                  For Sale
                </button>
                <button
                  onClick={() => handleNavFilter("RENT")}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                    currentType === "RENT"
                      ? "bg-white text-[#0F172A] shadow-md font-bold"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-400 mr-0.5" />
                  For Rent
                </button>
              </div>
            )}

            {/* SELLER — primary nav links */}
            {isSeller && (
              <div className="hidden md:flex items-center gap-1 md:absolute md:left-1/2 md:-translate-x-1/2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                >
                  <ListFilter size={15} />
                  My Listings
                </Link>
                <Link
                  to="/dashboard/properties/new"
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-[#FF385C] hover:bg-[#e0314f] text-white transition-all shadow-md shadow-rose-500/20"
                >
                  <PlusCircle size={15} />
                  Post Property
                </Link>
              </div>
            )}

            {/* ADMIN — primary nav links */}
            {isAdmin && (
              <div className="hidden md:flex items-center gap-1 md:absolute md:left-1/2 md:-translate-x-1/2">
                <Link
                  to="/admin"
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                >
                  <Shield size={15} />
                  Dashboard
                </Link>
                <Link
                  to="/admin/listings"
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                >
                  <FileText size={15} />
                  Listings
                </Link>
                <Link
                  to="/admin/users"
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                >
                  <Users size={15} />
                  Users
                </Link>
              </div>
            )}

            {/* ══════════════════════════════════════
              RIGHT ACTIONS — role-dependent
          ══════════════════════════════════════ */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* CUSTOMER — Cart icon with badge */}
              {isCustomer && (
                <Link
                  to="/cart"
                  className="relative p-2.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                  aria-label={`Booking Cart (${cartCount} items)`}
                >
                  <ShoppingBag size={20} />
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-[#FF385C] text-white text-[9px] font-extrabold h-4 w-4 rounded-full flex items-center justify-center shadow-md">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}

              {/* CUSTOMER — My Bookings quick link */}
              {isCustomer && (
                <Link
                  to="/dashboard"
                  className="hidden lg:flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-all border border-white/10"
                >
                  <BookOpen size={14} />
                  My Bookings
                </Link>
              )}

              {/* ── Authenticated: User Dropdown ── */}
              {isAuthenticated && user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 bg-white/8 hover:bg-white/15 border border-white/15 rounded-full pl-1.5 pr-3 py-1.5 transition-all cursor-pointer">
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className="bg-[#FF385C] text-white text-xs font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:block text-sm font-semibold text-white max-w-[90px] truncate">
                        {user.name.split(" ")[0]}
                      </span>
                      <ChevronDown size={13} className="text-slate-500" />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    className="w-60 mt-2 rounded-2xl bg-[#1E293B] border border-white/10 text-white shadow-2xl p-1"
                  >
                    {/* User info header */}
                    <div className="px-3 py-2.5 mb-1 border-b border-white/10">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#FF385C] flex items-center justify-center text-sm font-bold text-white shrink-0">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate">
                            {user.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`mt-2 inline-flex text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          isAdmin
                            ? "bg-amber-500/20 text-amber-400"
                            : isSeller
                              ? "bg-blue-500/20 text-blue-400"
                              : "bg-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        {user.role}
                      </span>
                    </div>

                    {/* CUSTOMER items */}
                    {isCustomer && (
                      <>
                        <DropdownMenuItem
                          onClick={() => navigate({ to: "/dashboard" })}
                          className="text-slate-200 hover:text-white hover:bg-white/8 rounded-xl cursor-pointer flex items-center gap-2 px-3 py-2"
                        >
                          <BookOpen className="h-4 w-4 text-slate-400" />
                          My Bookings &amp; Reservations
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => navigate({ to: "/cart" })}
                          className="text-slate-200 hover:text-white hover:bg-white/8 rounded-xl cursor-pointer flex items-center gap-2 px-3 py-2"
                        >
                          <ShoppingBag className="h-4 w-4 text-slate-400" />
                          Booking Cart
                          {cartCount > 0 && (
                            <span className="ml-auto bg-[#FF385C] text-white text-[9px] font-extrabold h-4 w-4 rounded-full flex items-center justify-center">
                              {cartCount}
                            </span>
                          )}
                        </DropdownMenuItem>
                      </>
                    )}

                    {/* SELLER items */}
                    {isSeller && (
                      <>
                        <DropdownMenuItem
                          onClick={() => navigate({ to: "/dashboard" })}
                          className="text-slate-200 hover:text-white hover:bg-white/8 rounded-xl cursor-pointer flex items-center gap-2 px-3 py-2"
                        >
                          <LayoutDashboard className="h-4 w-4 text-slate-400" />
                          Seller Dashboard
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            navigate({ to: "/dashboard/properties/new" })
                          }
                          className="text-slate-200 hover:text-white hover:bg-white/8 rounded-xl cursor-pointer flex items-center gap-2 px-3 py-2"
                        >
                          <PlusCircle className="h-4 w-4 text-slate-400" />
                          Post New Property
                        </DropdownMenuItem>
                      </>
                    )}

                    {/* ADMIN items */}
                    {isAdmin && (
                      <>
                        <DropdownMenuItem
                          onClick={() => navigate({ to: "/admin" })}
                          className="text-slate-200 hover:text-white hover:bg-white/8 rounded-xl cursor-pointer flex items-center gap-2 px-3 py-2"
                        >
                          <Shield className="h-4 w-4 text-slate-400" />
                          Admin Dashboard
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => navigate({ to: "/admin/listings" })}
                          className="text-slate-200 hover:text-white hover:bg-white/8 rounded-xl cursor-pointer flex items-center gap-2 px-3 py-2"
                        >
                          <FileText className="h-4 w-4 text-slate-400" />
                          Manage Listings
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => navigate({ to: "/admin/users" })}
                          className="text-slate-200 hover:text-white hover:bg-white/8 rounded-xl cursor-pointer flex items-center gap-2 px-3 py-2"
                        >
                          <Users className="h-4 w-4 text-slate-400" />
                          Manage Users
                        </DropdownMenuItem>
                      </>
                    )}

                    <DropdownMenuSeparator className="bg-white/10 my-1" />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl cursor-pointer flex items-center gap-2 px-3 py-2"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                /* ── Guest: Sign In / Sign Up ── */
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    to="/login"
                    className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-1.5 rounded-full hover:bg-white/10 transition-all border border-transparent hover:border-white/15"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="text-sm font-bold text-[#0F172A] bg-white hover:bg-slate-100 px-4 py-1.5 rounded-full transition-all shadow-sm"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {/* ── Mobile hamburger ── */}
              <button
                onClick={() => setMobileOpen((o) => !o)}
                className="md:hidden p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                aria-label="Toggle mobile menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* ══════════════════════════════════════
            MOBILE DRAWER
        ══════════════════════════════════════ */}
          {mobileOpen && (
            <div className="md:hidden border-t border-white/8 py-3 flex flex-col gap-1">
              {/* Guest / Customer — browse links */}
              {(!isAuthenticated || isCustomer) && (
                <>
                  <div className="px-2 py-1.5 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                    Browse
                  </div>
                  <button
                    onClick={() => {
                      handleNavFilter(undefined);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      !currentType
                        ? "bg-white/15 text-white font-bold"
                        : "text-slate-300 hover:text-white hover:bg-white/8"
                    }`}
                  >
                    <Home
                      size={16}
                      className={
                        !currentType ? "text-rose-400" : "text-slate-500"
                      }
                    />
                    All Properties
                  </button>
                  <button
                    onClick={() => {
                      handleNavFilter("SALE");
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      currentType === "SALE"
                        ? "bg-white/15 text-white font-bold"
                        : "text-slate-300 hover:text-white hover:bg-white/8"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                    For Sale
                  </button>
                  <button
                    onClick={() => {
                      handleNavFilter("RENT");
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      currentType === "RENT"
                        ? "bg-white/15 text-white font-bold"
                        : "text-slate-300 hover:text-white hover:bg-white/8"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                    For Rent
                  </button>
                </>
              )}

              {/* Customer mobile links */}
              {isCustomer && (
                <>
                  <div className="px-2 py-1.5 text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-2">
                    Account
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                  >
                    <BookOpen size={16} className="text-slate-500" />
                    My Bookings
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                  >
                    <ShoppingBag size={16} className="text-slate-500" />
                    Booking Cart
                    {cartCount > 0 && (
                      <span className="ml-auto bg-[#FF385C] text-white text-[9px] font-extrabold h-5 w-5 rounded-full flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </>
              )}

              {/* Seller mobile links */}
              {isSeller && (
                <>
                  <div className="px-2 py-1.5 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                    Seller
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                  >
                    <LayoutDashboard size={16} className="text-slate-500" />
                    Seller Dashboard
                  </Link>
                  <Link
                    to="/dashboard/properties/new"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold bg-[#FF385C]/10 text-rose-400 hover:bg-[#FF385C]/20 transition-all"
                  >
                    <PlusCircle size={16} />
                    Post New Property
                  </Link>
                </>
              )}

              {/* Admin mobile links */}
              {isAdmin && (
                <>
                  <div className="px-2 py-1.5 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                    Administration
                  </div>
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                  >
                    <Shield size={16} className="text-slate-500" />
                    Admin Dashboard
                  </Link>
                  <Link
                    to="/admin/listings"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                  >
                    <FileText size={16} className="text-slate-500" />
                    Manage Listings
                  </Link>
                  <Link
                    to="/admin/users"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/8 transition-all"
                  >
                    <Users size={16} className="text-slate-500" />
                    Manage Users
                  </Link>
                </>
              )}

              {/* Guest mobile sign in/up */}
              {!isAuthenticated && (
                <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-white/8 px-1">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center text-sm font-semibold text-slate-300 border border-white/15 py-2.5 rounded-xl hover:bg-white/8 transition-all"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center text-sm font-bold bg-white text-[#0F172A] py-2.5 rounded-xl hover:bg-slate-100 transition-all"
                  >
                    Sign Up Free
                  </Link>
                </div>
              )}

              {/* Authenticated — sign out */}
              {isAuthenticated && (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all mt-2 border-t border-white/8 pt-3 w-full text-left"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              )}
            </div>
          )}
        </div>
      </nav>
      {/* Spacer to push content down for fixed navbar on non-homepage routes */}
      {!isHomePage && <div className="h-16 w-full shrink-0" />}
    </>
  );
}
