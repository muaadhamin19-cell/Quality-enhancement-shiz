import { Video, Sparkles, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="glass-morphism border-b border-border/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="adobe-button-primary rounded-xl p-2.5">
                <Video className="text-white h-5 w-5" />
              </div>
              <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-primary animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground tracking-tight">
                Enhance<span className="text-primary">AI</span>
              </h1>
              <p className="text-xs text-muted-foreground font-medium">Professional Video Enhancement</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
              Workspace
            </a>
            <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
              Assets
            </a>
            <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
              Export
            </a>
            <div className="h-4 w-px bg-border"></div>
            <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-foreground">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button size="sm" className="adobe-button-primary border-0 text-white font-medium">
              <User className="h-4 w-4 mr-2" />
              Account
            </Button>
          </nav>
          
          <button className="md:hidden text-muted-foreground hover:text-foreground transition-colors" data-testid="mobile-menu-button">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
