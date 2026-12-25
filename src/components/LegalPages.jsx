import React from 'react';
import { ArrowLeft, ShieldCheck, FileText, Lock, AlertTriangle } from 'lucide-react';

function LegalSection({ number, title, children }) {
  return (
    <section className="space-y-2.5 pt-6 first:pt-0 border-t border-[#ECEEF7] first:border-t-0 dark:border-[#303B50]">
      <h2 className="text-[17px] sm:text-[18px] font-bold text-[#101828] flex items-baseline gap-2.5 dark:text-[#F1F5F9]">
        <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#F3F0FF] text-[#7C3AED] border border-[#E4DDFF] shrink-0 dark:bg-[#202A3D] dark:text-[#C4B5FD] dark:border-[#303B50]">
          {String(number).padStart(2, '0')}
        </span>
        <span>{title}</span>
      </h2>
      <div className="text-[14.5px] leading-relaxed text-[#475467] space-y-2.5 pl-0 sm:pl-10 dark:text-[#A1AEC2]">
        {children}
      </div>
    </section>
  );
}

function LegalLayout({ badge, icon: Icon, title, subtitle, lastUpdated, onBack, children }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#475467] bg-white border border-[#E5E7F5] hover:border-[#7C3AED]/40 hover:text-[#7C3AED] shadow-xs transition-all cursor-pointer mb-6 dark:bg-[#172033] dark:border-[#303B50] dark:text-[#F1F5F9] dark:hover:border-[#475569]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to CodeVision
      </button>

      <div className="card-premium rounded-3xl bg-white border border-[#E5E7F5] shadow-[0_12px_36px_-14px_rgba(16,24,40,0.08)] overflow-hidden dark:bg-[#172033] dark:border-[#303B50]">
        {/* Header Banner */}
        <div className="px-6 sm:px-10 py-8 bg-gradient-to-br from-[#FBF9FF] via-white to-[#FFF7F1] border-b border-[#ECEEF7] dark:bg-none dark:bg-[#202A3D] dark:border-[#303B50]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E5E7F5] text-xs font-semibold text-[#7C3AED] mb-4 shadow-2xs dark:bg-[#172033] dark:border-[#303B50] dark:text-[#C4B5FD]">
            <Icon className="w-3.5 h-3.5 text-[#FF7A00]" />
            <span>{badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#101828] dark:text-[#F1F5F9]">
            {title}
          </h1>
          <p className="mt-2 text-sm sm:text-[15px] text-[#475467] max-w-2xl leading-relaxed dark:text-[#A1AEC2]">
            {subtitle}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#667085] bg-white/90 px-3 py-1.5 rounded-lg border border-[#ECEEF7] dark:bg-[#172033] dark:border-[#303B50] dark:text-[#A1AEC2]">
            <span>Last Updated:</span>
            <span className="font-semibold text-[#101828] dark:text-[#F1F5F9]">{lastUpdated}</span>
          </div>
        </div>

        {/* Document Body */}
        <div className="px-6 sm:px-10 py-8 space-y-6">
          {children}
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage({ onNavigate }) {
  return (
    <LegalLayout
      badge="Legal & Privacy"
      icon={ShieldCheck}
      title="Privacy Policy"
      subtitle="How CodeVision handles your account data, submitted source code, AI explanation requests, browser storage, and local voice synthesis."
      lastUpdated="December 26, 2026"
      onBack={() => onNavigate('home')}
    >
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF8F2] border border-[#FFD8B8] text-[#9A3412]">
        <AlertTriangle className="w-5 h-5 text-[#FF7A00] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-[13.5px] leading-relaxed font-medium">
          <strong className="font-bold">Important Security Notice:</strong> Do not paste passwords, API keys, access tokens, personal data, or confidential/proprietary source code into the CodeVision editor. Submitted code may be transmitted to our backend and third-party AI services to generate explanations.
        </p>
      </div>

      <LegalSection number={1} title="Introduction">
        <p>
          Welcome to CodeVision. This Privacy Policy explains how CodeVision collects, uses, processes, and stores information when you use our interactive programming visualization platform, whether as a guest visitor or a signed-in user.
        </p>
      </LegalSection>

      <LegalSection number={2} title="Information We Collect">
        <p>Depending on how you use CodeVision, we may process:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Account details</strong> when you sign in or register using Firebase Authentication.</li>
          <li><strong>Source code and language selections</strong> that you enter into the editor to generate execution traces and explanations.</li>
          <li><strong>Usage and diagnostic telemetry</strong> collected through Firebase Analytics and standard server request logs.</li>
          <li><strong>Local browser preferences and saved projects</strong> stored on your device via <code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">localStorage</code> and the browser Cache API.</li>
        </ul>
      </LegalSection>

      <LegalSection number={3} title="Account Information">
        <p>
          CodeVision allows full core usage in Guest Mode without creating an account. If you choose to sign in with Email/Password or Google Sign-In, Firebase Authentication processes your authentication credentials, email address, display name, and user identifier (<code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">uid</code>) to manage your session and display your profile in the interface.
        </p>
      </LegalSection>

      <LegalSection number={4} title="Code and User Content">
        <p>
          When you click to visualize or analyze code, your submitted source code is parsed and traced by CodeVision&apos;s execution engine. If you use AI-powered teaching explanations, the code snippet and execution trace context are sent to our backend endpoint (<code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">/api/analyze-trace</code>) so an explanation can be generated.
        </p>
        <p>
          Guest editor drafts and signed-in user project snapshots are stored locally in your browser&apos;s <code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">localStorage</code> so your work is preserved across refreshes. Please avoid submitting sensitive secrets, credentials, or private company code.
        </p>
      </LegalSection>

      <LegalSection number={5} title="AI Explanation Services">
        <p>
          To provide beginner-friendly explanations in English, Bengali, and Hindi, CodeVision&apos;s server-side API communicates with Google&apos;s Gemini API. Your submitted code and trace metadata are transmitted securely from our server to the AI provider solely to generate the educational explanation response. We never expose AI provider API keys in client-side browser code.
        </p>
      </LegalSection>

      <LegalSection number={6} title="Local Text-to-Speech and Voice Processing">
        <p>
          CodeVision uses an on-device, client-side Text-to-Speech engine (<code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">Oomni/mithi-tiny</code> running via WebAssembly/ONNX and Pyodide inside a browser Web Worker). Narration text is synthesized directly on your device and is not sent to a paid cloud TTS API.
        </p>
        <p>
          On first use, your browser downloads the speech model weights from Hugging Face and the Python runtime packages from the Pyodide CDN, then caches them locally in your browser&apos;s Cache API (<code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">mithi-tiny-1</code>) for faster future playback.
        </p>
      </LegalSection>

      <LegalSection number={7} title="Cookies and Local Storage">
        <p>
          CodeVision uses browser <code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">localStorage</code>, Cache API storage, and Firebase cookies/tokens to:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Preserve your current editor code and language in Guest Mode.</li>
          <li>Store your saved projects and profile session metadata locally.</li>
          <li>Maintain Firebase Authentication session state.</li>
          <li>Cache downloaded local TTS model files so they do not re-download on every visit.</li>
        </ul>
      </LegalSection>

      <LegalSection number={8} title="Firebase Authentication and Data Storage">
        <p>
          Authentication and analytics are powered by Google Firebase (project <code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">codevision-e63f7</code>). Firebase may process technical identifiers such as IP address, browser type, device metadata, and session tokens in accordance with Google&apos;s privacy and security practices.
        </p>
      </LegalSection>

      <LegalSection number={9} title="How We Use Information">
        <p>We use the information we collect to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Parse, trace, and visually animate your submitted code.</li>
          <li>Generate step-by-step educational explanations via AI services.</li>
          <li>Authenticate users and keep saved projects organized per account.</li>
          <li>Monitor application reliability, performance, and aggregate usage trends.</li>
        </ul>
      </LegalSection>

      <LegalSection number={10} title="Data Security">
        <p>
          We take reasonable technical precautions to protect data in transit using HTTPS and keep secret API keys strictly on the backend server. However, no web platform or browser storage mechanism is 100% immune to risk, so you should never enter confidential or sensitive information into the code editor.
        </p>
      </LegalSection>

      <LegalSection number={11} title="Third-Party Services">
        <p>CodeVision relies on the following third-party services and CDNs:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Google Firebase</strong> (Authentication and Analytics)</li>
          <li><strong>Google Gemini API</strong> (AI-generated code explanations via server-side API)</li>
          <li><strong>Hugging Face &amp; Pyodide CDN</strong> (client-side download of <code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">Oomni/mithi-tiny</code> TTS model and runtime assets)</li>
          <li><strong>Vercel</strong> (application hosting and serverless API execution, when deployed)</li>
        </ul>
      </LegalSection>

      <LegalSection number={12} title="Data Retention">
        <p>
          Locally stored guest code, saved projects, and cached TTS models remain in your browser until you clear site data or delete them. Account authentication records remain active in Firebase until you delete your account. Server-side AI requests are processed transiently to return explanations.
        </p>
      </LegalSection>

      <LegalSection number={13} title="User Rights and Account Deletion">
        <p>
          You can clear local projects, guest drafts, and cached voice models at any time by clearing your browser&apos;s site storage/cache. If you have a registered account, you may request account deletion or stop using your account at any time by contacting us.
        </p>
      </LegalSection>

      <LegalSection number={14} title="Children&apos;s Privacy">
        <p>
          CodeVision is an educational programming tool intended for learners and developers. We do not knowingly collect personal information from children under 13 without parental or guardian consent. If you believe a child has provided personal data through an account, please contact us so we can remove it.
        </p>
      </LegalSection>

      <LegalSection number={15} title="Changes to This Policy">
        <p>
          We may update this Privacy Policy from time to time as CodeVision evolves. Any updates will be reflected by the &ldquo;Last Updated&rdquo; date at the top of this page.
        </p>
      </LegalSection>

      <LegalSection number={16} title="Contact Information">
        <p>
          If you have questions or requests regarding this Privacy Policy or your data, you can reach the creator via GitHub at{' '}
          <a
            href="https://github.com/oii-siba"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#7C3AED] hover:text-[#FF7A00] underline underline-offset-2 transition-colors"
          >
            github.com/oii-siba
          </a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}

export function TermsPage({ onNavigate }) {
  return (
    <LegalLayout
      badge="Terms of Service"
      icon={FileText}
      title="Terms & Conditions"
      subtitle="Clear, straightforward terms governing your use of CodeVision's code visualization, AI explanations, and local voice features."
      lastUpdated="December 26, 2026"
      onBack={() => onNavigate('home')}
    >
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#F6F4FF] border border-[#E2DCFF] text-[#4C1D95]">
        <Lock className="w-5 h-5 text-[#7C3AED] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-[13.5px] leading-relaxed font-medium">
          CodeVision is provided for educational and learning purposes. Always review code behavior independently before using it in production systems.
        </p>
      </div>

      <LegalSection number={1} title="Acceptance of Terms">
        <p>
          By accessing or using CodeVision, you agree to be bound by these Terms &amp; Conditions. If you do not agree with these terms, please discontinue use of the platform.
        </p>
      </LegalSection>

      <LegalSection number={2} title="Description of CodeVision">
        <p>
          CodeVision is an interactive programming education platform that parses source code, visualizes execution steps and memory states, generates AI-assisted explanations in multiple languages, provides local browser-based voice narration, and allows exporting educational tutorial videos.
        </p>
      </LegalSection>

      <LegalSection number={3} title="Free Usage and Guest Access">
        <p>
          Core CodeVision features—including the code editor, execution visualization, AI explanations, tutorials, algorithms, tools, and local voice narration—are available free of charge and without requiring sign-in through Guest Mode.
        </p>
      </LegalSection>

      <LegalSection number={4} title="User Accounts">
        <p>
          Creating an account is optional and provides convenience features such as saving projects to your account profile and personalized workspace access. You are responsible for maintaining the security of your login credentials and for any activity under your account.
        </p>
      </LegalSection>

      <LegalSection number={5} title="User Responsibilities">
        <p>
          You are solely responsible for the code you write, paste, run, or export using CodeVision. Do not submit sensitive personal data, passwords, private API keys, or confidential third-party code that you are not authorized to share.
        </p>
      </LegalSection>

      <LegalSection number={6} title="Code and Content Ownership">
        <p>
          You retain all ownership rights to the original source code you write or submit into CodeVision. CodeVision does not claim ownership over your code or exported tutorial videos.
        </p>
      </LegalSection>

      <LegalSection number={7} title="AI-Generated Explanations">
        <p>
          CodeVision uses external AI models (such as Google Gemini) to generate beginner-friendly explanations alongside deterministic execution traces. AI outputs are generated automatically and may occasionally contain phrasing errors, incomplete nuances, or simplifications.
        </p>
      </LegalSection>

      <LegalSection number={8} title="Educational Purpose and Accuracy Limitations">
        <p>
          CodeVision is designed as a learning and teaching aid. While our parser and tracer strive for accuracy on supported constructs, certain complex language features or edge cases may not be supported. Visualizations and explanations are provided for educational insight only and should not be relied upon as a formal compiler, debugger, or security audit tool.
        </p>
      </LegalSection>

      <LegalSection number={9} title="Acceptable Use">
        <p>You agree not to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Abuse, overload, or attempt to disrupt CodeVision&apos;s backend APIs or hosting infrastructure.</li>
          <li>Attempt to extract API keys, bypass rate limits, or reverse-engineer server-side credentials.</li>
          <li>Use the platform for unlawful, harmful, or malicious purposes.</li>
        </ul>
      </LegalSection>

      <LegalSection number={10} title="Intellectual Property">
        <p>
          The CodeVision name, logo, interface design, custom visualizers, and platform software (excluding user-submitted code and third-party open-source libraries/models) belong to CodeVision and its creator.
        </p>
      </LegalSection>

      <LegalSection number={11} title="Third-Party Services">
        <p>
          CodeVision integrates third-party tools and services including Firebase Authentication, Firebase Analytics, Google Gemini API, and open-source client-side voice synthesis models (<code className="text-xs bg-[#F8F9FC] px-1.5 py-0.5 rounded border border-[#E5E7F5]">Oomni/mithi-tiny</code> via Hugging Face and Pyodide). Your use of those underlying services is also subject to their respective terms and availability.
        </p>
      </LegalSection>

      <LegalSection number={12} title="Service Availability">
        <p>
          We aim to keep CodeVision fast and available, but we do not guarantee uninterrupted uptime. Features, AI explanation availability, or external model downloads may occasionally be unavailable due to maintenance, network issues, or third-party service limits.
        </p>
      </LegalSection>

      <LegalSection number={13} title="Limitation of Liability">
        <p>
          CodeVision is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. To the fullest extent permitted by law, CodeVision and its creator shall not be liable for any indirect, incidental, or consequential damages, data loss, or errors arising from your use of the platform or reliance on AI-generated explanations.
        </p>
      </LegalSection>

      <LegalSection number={14} title="Changes to Terms">
        <p>
          We may update these Terms &amp; Conditions from time to time. Continued use of CodeVision after updates are posted constitutes acceptance of the revised terms.
        </p>
      </LegalSection>

      <LegalSection number={15} title="Contact Information">
        <p>
          If you have any questions about these Terms &amp; Conditions, please contact the creator on GitHub at{' '}
          <a
            href="https://github.com/oii-siba"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#7C3AED] hover:text-[#FF7A00] underline underline-offset-2 transition-colors"
          >
            github.com/oii-siba
          </a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
