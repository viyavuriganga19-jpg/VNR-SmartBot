import { Bot } from "lucide-react";

interface FloatingRobotProps {
  isListening?: boolean;
}

export const FloatingRobot = ({ isListening = false }: FloatingRobotProps) => {
  if (!isListening) return null;

  return (
    <div className="fixed top-24 right-6 z-50">
      <div className="relative">
        {/* Pulse rings */}
        <div className="absolute inset-0 rounded-full bg-primary opacity-20 pulse-ring" />
        <div
          className="absolute inset-0 rounded-full bg-primary opacity-20 pulse-ring"
          style={{ animationDelay: "0.5s" }}
        />

        {/* Robot */}
        <div className="floating-robot relative bg-gradient-to-br from-primary to-success p-4 rounded-full shadow-lg">
          <Bot className="h-8 w-8 text-white" />
        </div>
      </div>

      {/* Listening indicator */}
      <div className="mt-2 text-center">
        <span className="text-xs font-semibold text-primary animate-pulse">
          వింటున్నాను...
        </span>
      </div>
    </div>
  );
};
