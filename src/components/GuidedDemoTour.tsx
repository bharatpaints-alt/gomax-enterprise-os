import React, { useState, useEffect } from "react";
import { 
  Play, 
  Volume2, 
  VolumeX, 
  ChevronRight, 
  ChevronLeft, 
  X, 
  Award, 
  Navigation, 
  MousePointer2 
} from "lucide-react";
import { UserRole } from "../types";

interface GuidedDemoTourProps {
  activeRole: UserRole;
  currentView: string;
  onNavigateView: (view: string) => void;
  onSwitchRole: (role: UserRole) => void;
}

interface TourStep {
  title: string;
  description: string;
  voiceText: string;
  targetView: string;
  targetRole?: UserRole;
  cursorX: string; // approximate position for overlay guide point
  cursorY: string;
}

export default function GuidedDemoTour({ 
  activeRole, 
  currentView, 
  onNavigateView, 
  onSwitchRole 
}: GuidedDemoTourProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [speechSynth, setSpeechSynth] = useState<SpeechSynthesis | null>(null);
  const [activeUtterance, setActiveUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setSpeechSynth(window.speechSynthesis);
    }
  }, []);

  const tourSteps: TourStep[] = [
    {
      title: "Welcome to GoMax OS",
      description: "This is your premium CRM dashboard. View high-priority actions, critical KPIs, and daily agendas customized directly for your active role.",
      voiceText: "Welcome to GoMax OS. This dashboard shows your important work for today, centered on high contrast panels and immediate priorities.",
      targetView: "collection",
      cursorX: "10%",
      cursorY: "15%"
    },
    {
      title: "Instant Role Switching",
      description: "Switch roles anytime at the top bar. Instantly swap between Super Admin, Manager, Field Employee, and Dealer modes to test workflows.",
      voiceText: "You can switch roles anytime using our demo swapper. Instantly view unique dashboards with Zero specialized training.",
      targetView: "collection",
      cursorX: "80%",
      cursorY: "3%"
    },
    {
      title: "Guided Customer Onboarding",
      description: "Register new general dealers or sub-dealers with zero complexity. Submit regional GST codes and let compliance engines verify them.",
      voiceText: "Register new dealer accounts right from this screen. Upload GST documents for immediate field registration.",
      targetView: "dealer-onboard",
      targetRole: "Super Admin",
      cursorX: "15%",
      cursorY: "25%"
    },
    {
      title: "DLP Rate & SKU Master",
      description: "Super Admins can define core materials, edit list prices (DLP), log base discounts, coupon cashbacks, and logistics freight variables.",
      voiceText: "Only Super Admins can update product DLP prices, SKU packaging, and monthly incentives directly within the Product Master.",
      targetView: "rate-master",
      targetRole: "Super Admin",
      cursorX: "15%",
      cursorY: "88%"
    },
    {
      title: "Smart Order Entry Form",
      description: "Enter material orders smoothly. Products load directly from your Rate Master. Standard scheme discounts load automatically on typing quantity.",
      voiceText: "First select a dealer, next choose your product, enter quantities, and GoMax will apply active schemes to calculate net invoice values.",
      targetView: "order-entry",
      targetRole: "Field Employee",
      cursorX: "50%",
      cursorY: "45%"
    },
    {
      title: "Premium Scheme Calculator",
      description: "Calculate cumulative pricing. Combines current bills, monthly slabs, yearly payouts, coupons, and logistics adjustments in real time.",
      voiceText: "The system automatically calculates final net rates per bag, displaying slab gaps to prompt larger dealer orders.",
      targetView: "scheme",
      cursorX: "70%",
      cursorY: "50%"
    },
    {
      title: "One-Click AI Actions Assistant",
      description: "Ditch complicated open queries. We've simplified the AI assistant with role-wise instant questions for immediate Hinglish answers.",
      voiceText: "Click standard buttons in our AI advisor for instant answers regarding outstanding balances, high-risk flags, or WhatsApp broadcasts.",
      targetView: "ai-insights",
      cursorX: "90%",
      cursorY: "80%"
    }
  ];

  const stopSpeaking = () => {
    if (speechSynth) {
      speechSynth.cancel();
    }
  };

  const speak = (text: string) => {
    stopSpeaking();
    if (!voiceOn || !speechSynth) return;

    try {
      const utt = new SpeechSynthesisUtterance(text);
      utt.pitch = 1.0;
      utt.rate = 1.02;
      utt.volume = 1.0;
      
      // select standard English voice if found
      const voices = speechSynth.getVoices();
      const engVoice = voices.find(v => v.lang.startsWith("en") && v.name.includes("Google")) || voices.find(v => v.lang.startsWith("en"));
      if (engVoice) {
        utt.voice = engVoice;
      }

      speechSynth.speak(utt);
      setActiveUtterance(utt);
    } catch (e) {
      console.warn("Synthesis audio blocked or failed:", e);
    }
  };

  const handleStartTour = () => {
    setIsOpen(true);
    setCurrentStep(0);
    applyStep(0);
  };

  const applyStep = (index: number) => {
    const step = tourSteps[index];
    if (!step) return;

    // navigate view and role if specified to highlight correctly
    if (step.targetRole) {
      onSwitchRole(step.targetRole);
    }
    onNavigateView(step.targetView);

    // trigger speech synthesis with slight delay to allow navigation
    setTimeout(() => {
      speak(step.voiceText);
    }, 400);
  };

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      const nextIdx = currentStep + 1;
      setCurrentStep(nextIdx);
      applyStep(nextIdx);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevIdx = currentStep - 1;
      setCurrentStep(prevIdx);
      applyStep(prevIdx);
    }
  };

  const handleClose = () => {
    stopSpeaking();
    setIsOpen(false);
  };

  const toggleVoice = () => {
    const updated = !voiceOn;
    setVoiceOn(updated);
    if (!updated) {
      stopSpeaking();
    } else {
      speak(tourSteps[currentStep].voiceText);
    }
  };

  const activeStepData = tourSteps[currentStep];

  return (
    <>
      {/* Absolute Trigger Button at Top right header */}
      <button
        onClick={handleStartTour}
        className="relative group inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-blue-250 hover:border-blue-300 bg-blue-50/70 hover:bg-blue-600 text-blue-750 hover:text-white font-black text-[10px] uppercase tracking-wide rounded-xl select-none shadow-2xs transition cursor-pointer"
        id="trigger-guide-tour-btn"
      >
        <Play className="h-3 w-3 fill-current shrink-0" />
        <span>Show Demo Tour</span>
        <span className="absolute -top-1 -right-1 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
        </span>
      </button>

      {/* Floating Guided Overlay Box */}
      {isOpen && activeStepData && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px]">
          
          {/* Virtual Fake Cursor Indicator overlaying content */}
          <div 
            className="absolute transition-all duration-1000 ease-in-out z-50 pointer-events-none"
            style={{ 
              left: activeStepData.cursorX, 
              top: activeStepData.cursorY 
            }}
          >
            <div className="relative">
              <MousePointer2 className="h-6 w-6 text-blue-600 drop-shadow-[0_2px_8px_rgba(37,99,235,0.45)] animate-bounce" />
              <div className="absolute top-4 left-4 h-6 w-6 rounded-full bg-blue-500/20 border border-blue-550 animate-ping duration-1000" />
            </div>
          </div>

          {/* Dialog Container */}
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md p-5 bg-white border border-slate-205 rounded-2xl shadow-2xl space-y-4 pointer-events-auto text-left">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 select-none">
              <span className="text-[9px] font-bold font-mono uppercase bg-blue-50 text-blue-700 px-2.5 py-1 rounded-xl tracking-wider">
                Interactive Assistant (Step {currentStep + 1} of {tourSteps.length})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={toggleVoice}
                  className={`p-1 rounded-lg border transition ${
                    voiceOn 
                      ? "border-blue-200 text-blue-600 bg-blue-50/50 hover:bg-blue-50" 
                      : "border-slate-200 text-slate-400 hover:text-slate-650"
                  }`}
                  title={voiceOn ? "Turn Voice Prompts Off" : "Turn Voice Prompts On"}
                >
                  {voiceOn ? (
                    <Volume2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <VolumeX className="h-4 w-4 shrink-0" />
                  )}
                </button>
                <button
                  onClick={handleClose}
                  className="text-slate-400 hover:text-slate-700 p-1 transition"
                  title="Close Guide"
                >
                  <X className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>

            {/* Step Contents */}
            <div className="space-y-1.5">
              <h3 className="text-slate-900 text-sm font-black tracking-tight">{activeStepData.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed font-semibold">{activeStepData.description}</p>
            </div>

            {/* Instruction warning context if role has updated */}
            {activeStepData.targetRole && (
              <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px] text-slate-600 font-sans flex items-center justify-between gap-1 select-none shadow-2xs">
                <span className="font-medium">Auto Swapped View Role to:</span>
                <span className="font-mono bg-blue-50 border border-blue-150 text-blue-700 px-2 py-0.5 rounded-lg font-black">{activeStepData.targetRole}</span>
              </div>
            )}

            {/* Step Actions */}
            <div className="flex justify-between items-center pt-2 select-none">
              <button
                onClick={handleClose}
                className="text-[10px] text-slate-400 hover:text-slate-650 uppercase font-black tracking-wider transition"
              >
                Skip Out
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  className={`p-1 px-3 rounded-xl border border-slate-200 text-xs font-bold transition flex items-center gap-0.5 ${
                    currentStep === 0 
                      ? "opacity-35 cursor-not-allowed text-slate-300" 
                      : "text-slate-655 hover:bg-slate-50"
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>

                <button
                  onClick={handleNext}
                  className="p-1 px-3.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl flex items-center gap-0.5 hover:shadow-xs transition"
                >
                  <span>{currentStep === tourSteps.length - 1 ? "Finish" : "Next"}</span>
                  <ChevronRight className="h-3.5 w-3.5 stroke-[2.5px]" />
                </button>
              </div>
            </div>

          </div>

        </div>
      )}
    </>
  );
}
