import { Video } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="bg-primary rounded-lg p-2">
              <Video className="text-white h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">VideoUpscale Pro</h1>
              <p className="text-sm text-gray-500">AI-Powered Video Enhancement</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-gray-700 hover:text-primary transition-colors">Features</a>
            <a href="#" className="text-gray-700 hover:text-primary transition-colors">Pricing</a>
            <a href="#" className="text-gray-700 hover:text-primary transition-colors">Support</a>
            <Button className="bg-primary text-white hover:bg-blue-700">
              Sign In
            </Button>
          </nav>
          
          <button className="md:hidden text-gray-700" data-testid="mobile-menu-button">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
