import React from 'react';
import { Shield, FileText, RefreshCw, HelpCircle, ArrowLeft, BookOpen } from 'lucide-react';

interface LegalPagesProps {
  page: 'privacy' | 'terms' | 'refund' | 'support';
  onNavigate: (path: string) => void;
}

export const LegalPages: React.FC<LegalPagesProps> = ({ page, onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 font-sans">
      {/* Header */}
      <header className="border-b border-amber-200/60 bg-[#FAF8F5]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <button 
            onClick={() => onNavigate('/')} 
            className="flex items-center space-x-3 text-left focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-amber-300 shadow-md">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="font-serif font-black text-xl text-slate-950 tracking-tight">
                Number Search <span className="text-amber-600">Studio</span>
              </span>
            </div>
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => onNavigate('/')}
              className="text-xs font-bold text-slate-700 hover:text-slate-950 flex items-center space-x-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
            <button
              onClick={() => onNavigate('/login')}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl shadow-xs transition-all"
            >
              Login
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-sm space-y-8">
          
          {page === 'privacy' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-amber-600">
                <Shield className="w-8 h-8" />
                <h1 className="font-serif font-black text-3xl text-slate-950">Privacy Policy</h1>
              </div>
              <p className="text-xs text-slate-500 font-mono">Last Updated: January 2026</p>

              <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  At <strong>Number Search Studio</strong>, we take your privacy seriously. This Privacy Policy describes how we collect, use, and protect your information when you access or use our services.
                </p>

                <h3 className="font-serif font-bold text-base text-slate-900 pt-2">1. Information We Collect</h3>
                <p>
                  We collect account information provided during purchase via WarriorPlus or login via Firebase Authentication, including your email address, name, and account usage metadata (e.g. credits remaining, projects created).
                </p>

                <h3 className="font-serif font-bold text-base text-slate-900 pt-2">2. How We Use Information</h3>
                <p>
                  Your information is used solely to provide and maintain your software account, issue account access credentials, process transaction webhooks, and ensure seamless interior PDF generation. We never sell or rent your personal data to third parties.
                </p>

                <h3 className="font-serif font-bold text-base text-slate-900 pt-2">3. Data Security</h3>
                <p>
                  We implement enterprise-grade security controls and Firebase cloud database security rules to safeguard your account information against unauthorized access or disclosure.
                </p>

                <h3 className="font-serif font-bold text-base text-slate-900 pt-2">4. Contact Us</h3>
                <p>
                  For any privacy questions or data deletion requests, please contact our support team at <a href="mailto:support@numbersearchstudio.com" className="text-amber-600 font-bold hover:underline">support@numbersearchstudio.com</a>.
                </p>
              </div>
            </div>
          )}

          {page === 'terms' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-amber-600">
                <FileText className="w-8 h-8" />
                <h1 className="font-serif font-black text-3xl text-slate-950">Terms of Service</h1>
              </div>
              <p className="text-xs text-slate-500 font-mono">Last Updated: January 2026</p>

              <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  Welcome to <strong>Number Search Studio</strong>. By purchasing access or using our software, you agree to comply with and be bound by the following Terms of Service.
                </p>

                <h3 className="font-serif font-bold text-base text-slate-900 pt-2">1. License & Commercial Usage</h3>
                <p>
                  Purchasing Number Search Studio grants you a non-exclusive, non-transferable commercial license to create, download, and publish puzzle book interior PDFs on marketplaces such as Amazon KDP, Etsy, or your personal online storefront.
                </p>

                <h3 className="font-serif font-bold text-base text-slate-900 pt-2">2. Account Credentials</h3>
                <p>
                  You are responsible for maintaining the confidentiality of your account password and access credentials. Account sharing is strictly prohibited.
                </p>

                <h3 className="font-serif font-bold text-base text-slate-900 pt-2">3. Prohibited Conduct</h3>
                <p>
                  You may not reverse engineer, decompile, or attempt to extract source code from the Number Search Studio application, nor use automated scripts to abuse server generation endpoints.
                </p>
              </div>
            </div>
          )}

          {page === 'refund' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-amber-600">
                <RefreshCw className="w-8 h-8" />
                <h1 className="font-serif font-black text-3xl text-slate-950">Refund Policy</h1>
              </div>
              <p className="text-xs text-slate-500 font-mono">Last Updated: January 2026</p>

              <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  We stand behind <strong>Number Search Studio</strong> with a <strong>30-Day Money Back Guarantee</strong>.
                </p>

                <h3 className="font-serif font-bold text-base text-slate-900 pt-2">30-Day Guarantee Terms</h3>
                <p>
                  If you encounter technical difficulties or are unsatisfied with the software within 30 days of your purchase on WarriorPlus, simply submit a ticket to our support team or WarriorPlus support with your order transaction details for a prompt refund.
                </p>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 font-medium">
                  💡 Note: Please include your WarriorPlus Transaction ID when submitting refund or support requests to ensure fast processing.
                </div>
              </div>
            </div>
          )}

          {page === 'support' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3 text-amber-600">
                <HelpCircle className="w-8 h-8" />
                <h1 className="font-serif font-black text-3xl text-slate-950">Customer Support</h1>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  Need assistance with your account, WarriorPlus order, or PDF interior generation? Our team is ready to help!
                </p>

                <div className="bg-[#FAF8F5] p-6 rounded-2xl border border-slate-200 space-y-3">
                  <h3 className="font-serif font-bold text-base text-slate-900">How to Reach Us</h3>
                  <p className="text-xs text-slate-600">
                    • <strong>Email Support:</strong> <a href="mailto:support@numbersearchstudio.com" className="text-amber-600 font-bold hover:underline">support@numbersearchstudio.com</a><br />
                    • <strong>WarriorPlus Order Help:</strong> Check your checkout confirmation email or use Forgot Password on the login page.<br />
                    • <strong>Response Time:</strong> We respond to all customer tickets within 12–24 business hours.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 text-center text-xs text-slate-500 space-y-1">
        <p>© 2026 Number Search Studio. All Rights Reserved.</p>
      </footer>
    </div>
  );
};
