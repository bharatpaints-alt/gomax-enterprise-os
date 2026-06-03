import React, { useState } from "react";
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Paintbrush, 
  Sparkles, 
  ArrowRight, 
  ShieldAlert, 
  LogIn, 
  Building2, 
  TrendingUp, 
  HelpCircle,
  FolderLock
} from "lucide-react";
import { UserRole } from "../types";
import { useAuth, DEMO_USERS } from "./AuthContext";
import RoleSelector from "./RoleSelector";

interface LoginPageProps {
  onLoginSuccess: (user: { id: string; name: string; username: string; role: UserRole }) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const { 
    selectedRole, 
    setSelectedRole, 
    login, 
    rememberMe, 
    setRememberMe 
  } = useAuth();

  const [username, setUsername] = useState(() => {
    // autofill based on selected role to make it extremely premium and helpful
    return selectedRole === "Super Admin" ? "superadmin" : 
           selectedRole === "Admin" ? "admin" :
           selectedRole === "Sales Manager" ? "manager" :
           selectedRole === "TSM" ? "employee" : "dealer";
  });

  const [password, setPassword] = useState("1234");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorStatus, setErrorStatus] = useState("");

  // Sync username input helper when user taps a different role card
  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    const targetUser = DEMO_USERS.find(u => u.role === role);
    if (targetUser) {
      setUsername(targetUser.username);
      setPassword("1234"); // Standard demo password
    }
  };

  const executeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorStatus("Please enter your authorized credentials.");
      return;
    }

    setErrorStatus("");
    setIsSubmitting(true);

    try {
      const authenticatedUser = await login(username, password);
      if (authenticatedUser) {
        onLoginSuccess(authenticatedUser);
      } else {
        setErrorStatus(`Invalid Security Key or ID mismatch for selected role [${selectedRole}]. Check the Demo Credentials section below.`);
      }
    } catch (err) {
      setErrorStatus("Authentication gateway timed out or offline mode is active.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Instant login from quick credentials badge
  const handleQuickDemoLogin = async (userRecord: typeof DEMO_USERS[0]) => {
    setErrorStatus("");
    setIsSubmitting(true);
    
    // Sync UI states first so the user sees the transitions smoothly
    setSelectedRole(userRecord.role);
    setUsername(userRecord.username);
    setPassword("1234");

    try {
      // Small visual delay so the transition looks extremely premium
      await new Promise(resolve => setTimeout(resolve, 500));
      const authenticated = await login(userRecord.username, "1234");
      if (authenticated) {
        onLoginSuccess(authenticated);
      }
    } catch {
      setErrorStatus("Quick Login gateway encountered a sandbox error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans text-slate-800">
      
      {/* ========================================================
          LEFT SIDE: PREMIUM SPLIT SCREEN INDUSTRY VISUAL
          ======================================================== */}
      <div className="lg:w-1/2 relative overflow-hidden bg-slate-950 flex flex-col justify-between p-8 sm:p-12 select-none">
        
        {/* Subtle dynamic background image of concrete architecture / premium tiling tiles */}
        <div className="absolute inset-0 z-0 opacity-40 scale-105 animate-[pulse_8s_infinite] transition-transform duration-1000">
          <img 
            src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1200" 
            alt="Tile adhesive premium material warehouse"
            className="w-full h-full object-cover object-center transform scale-110 hover:scale-100 transition duration-10000"
            onError={(e) => {
              // fallback if unsplash is blocked
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>

        {/* Dynamic deep blue & enterprise orange gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-blue-950/90 to-orange-950/20 z-1 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent z-1 pointer-events-none" />

        {/* Top bar overlay metadata */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-lg bg-orange-600 flex items-center justify-center text-white font-black text-xs shadow-md shadow-orange-500/20">
              G
            </span>
            <span className="text-[11px] font-mono tracking-widest font-extrabold text-blue-100 uppercase">
              GoMax <span className="text-orange-500 font-bold">OS</span> Premium
            </span>
          </div>

          <div className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/10 text-[9px] font-mono text-blue-200 uppercase tracking-widest">
            ● Enterprise Hub Live
          </div>
        </div>

        {/* Middle hero workspace core highlights */}
        <div className="relative z-10 my-auto pt-24 pb-12">
          {/* Subtle accent badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-blue-600/30 to-orange-500/10 backdrop-blur-md border border-blue-500/30 text-blue-300 rounded-full text-[10px] uppercase tracking-wider font-extrabold">
            <Sparkles className="h-3 w-3 text-orange-400 animate-pulse" />
            <span>Industrial Construction-Material ERP</span>
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight uppercase tracking-tight mt-4">
            GO MAX <span className="bg-gradient-to-r from-orange-500 via-amber-400 to-blue-400 bg-clip-text text-transparent">OS</span>
          </h1>
          <p className="text-sm font-semibold tracking-wide text-blue-100 mt-2">
            Enterprise Dealer & Distribution Ecosystem
          </p>

          <p className="text-[12px] text-slate-300 mt-4 leading-relaxed max-w-lg font-sans font-light">
            Empower your network of retailers, stocking points, transport vehicles, and sales professionals with real-time outstanding ledger auditing, live order entry forms, and automated cash schemes.
          </p>

          {/* Clean bullet-tags line */}
          <div className="flex flex-wrap gap-2.5 mt-6 text-[10px] text-slate-200 uppercase font-mono tracking-wide">
            {["Orders", "Inventory", "Delivery", "Schemes", "AI", "Collections"].map((tag, idx) => (
              <span key={tag} className="flex items-center gap-1 bg-white/5 border border-white/5 px-2.5 py-1 rounded-md">
                <span className="w-1 h-1 rounded-full bg-orange-500 shrink-0" />
                <span>{tag}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Bottom stats layout */}
        <div className="relative z-10 pt-6 border-t border-white/10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Territories Active</span>
              <p className="text-lg font-black text-white mt-0.5">12 Circles</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Verified Dealers</span>
              <p className="text-lg font-black text-orange-500 mt-0.5">250+ Partners</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">Material Dispatched</span>
              <p className="text-lg font-black text-white mt-0.5">50K+ Bags</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">GPS Live Status</span>
              <p className="text-lg font-black text-blue-400 mt-0.5 animate-pulse">Tracking Active</p>
            </div>
          </div>
        </div>

      </div>

      {/* ========================================================
          RIGHT SIDE: MODERN ENTERPRISE PANEL
          ======================================================== */}
      <div className="lg:w-1/2 bg-white flex flex-col justify-between p-8 sm:p-12 overflow-y-auto">
        
        {/* Right side upper visual welcome headers */}
        <div className="max-w-md w-full mx-auto space-y-6 pt-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-500/20">
              G
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 uppercase tracking-wide">GOMAX OS</h2>
              <p className="text-[10.5px] uppercase font-mono text-slate-400 tracking-widest font-extrabold leading-none mt-0.5">
                Construction Materials Corp
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight font-sans">
              Welcome to GoMax OS
            </h1>
            <p className="text-xs text-slate-500 font-sans">
              Enterprise Dealer & Distribution Operating System
            </p>
          </div>

          {/* Authentication Area Error Banner */}
          {errorStatus && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-2xl flex items-start gap-2.5 animate-pulse select-none">
              <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-rose-600 mt-0.5" />
              <span>{errorStatus}</span>
            </div>
          )}

          {/* Form setup */}
          <form onSubmit={executeSubmit} className="space-y-4">
            
            {/* Step 1: select from available authenticated profiles */}
            <RoleSelector 
              selectedRole={selectedRole}
              onSelectRole={handleSelectRole}
            />

            {/* Step 2: Credentials user id */}
            <div className="space-y-1 pt-2">
              <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-400">
                AUTHORIZED USERNAME / ID
              </label>
              
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter User ID"
                  className="pl-10 pr-3.5 py-3 w-full bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Step 3: Password */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="block text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  SECURITY KEY / PASSWORD
                </label>
                <button
                  type="button"
                  onClick={() => alert("Standard trial sandbox password is '1234'. Enter it directly.")}
                  className="text-[9.5px] font-mono font-bold text-blue-600 hover:text-blue-800"
                >
                  Forgot Password?
                </button>
              </div>

              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock className="h-4 w-4" />
                </span>
                
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  className="pl-10 pr-10 py-3 w-full bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-450 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember me & offline checkbox */}
            <div className="flex items-center justify-between select-none pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-[11px] text-slate-500 font-medium">Remember my gateway portal</span>
              </label>

              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                256-Bit SSL Secured
              </span>
            </div>

            {/* Submit log in action button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-2 select-none active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Connecting to GoMax OS...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4 stroke-[2.5px]" />
                  <span>Launch Operations Center</span>
                  <ArrowRight className="h-4 w-4 ml-1 stroke-[2.5px]" />
                </>
              )}
            </button>
          </form>

          {/* ========================================================
              QUICK DEMO LOGINS SECTION WITH ONE-TAP BUTTONS
              ======================================================== */}
          <div className="border-t border-slate-150 pt-5 pt-3 select-none">
            <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 mb-3 text-center">
              Quick Demo Workspace Credentials
            </h3>

            <div className="space-y-1.5">
              {DEMO_USERS.map((demoUser) => {
                let badgeStyle = "bg-slate-100 text-slate-600";
                let hoverAccent = "hover:border-blue-400 hover:bg-slate-50";
                
                if (demoUser.role === "Super Admin") {
                  badgeStyle = "bg-red-50 text-red-700";
                } else if (demoUser.role === "Admin") {
                  badgeStyle = "bg-purple-50 text-purple-700";
                } else if (demoUser.role === "Sales Manager") {
                  badgeStyle = "bg-emerald-50 text-emerald-700";
                } else if (demoUser.role === "TSM") {
                  badgeStyle = "bg-blue-50 text-blue-700";
                } else if (demoUser.role === "Dealer") {
                  badgeStyle = "bg-amber-100 text-amber-800";
                }

                return (
                  <button
                    key={demoUser.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleQuickDemoLogin(demoUser)}
                    className={`w-full p-2.5 border border-slate-150 rounded-xl text-left flex items-center justify-between transition-all duration-150 ${hoverAccent}`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className={`h-6 w-6 rounded text-[9.5px] font-extrabold flex items-center justify-center font-mono ${badgeStyle} shrink-0`}>
                        {demoUser.avatar}
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-slate-800 leading-none">
                          {demoUser.name}
                        </p>
                        <p className="text-[9.5px] text-slate-400 mt-0.5 leading-none">
                          ID: <span className="font-mono text-slate-600 font-bold">{demoUser.username}</span> • Pass: <span className="font-mono text-slate-600 font-bold">1234</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-1">
                      <span className={`text-[8.5px] font-mono font-bold uppercase px-2 py-0.5 rounded border border-transparent ${badgeStyle}`}>
                        {demoUser.role === "Sales Manager" ? "Manager" : demoUser.role === "TSM" ? "Employee" : demoUser.role}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold hover:text-blue-600">
                        Quick Launch
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* System copyright corporate statement */}
        <div className="max-w-md w-full mx-auto pt-6 text-center select-none text-[10px] text-slate-400 uppercase font-mono tracking-widest">
          GoMax Distribution Operating System • Ver 3.5.2 • Powered by Gemini AI
        </div>

      </div>

    </div>
  );
}
