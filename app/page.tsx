import { Navbar } from '@/components/lawtech/navbar';
import { HeroSection } from '@/components/lawtech/hero';
import { DashboardSection } from '@/components/lawtech/dashboard-section';
import { FeaturesGrid } from '@/components/lawtech/features-grid';
import { ValueHighlights } from '@/components/lawtech/value-highlights';
import { WorkflowSection } from '@/components/lawtech/workflow-section';
import { ComplianceSection } from '@/components/lawtech/compliance-section';
import { Footer } from '@/components/lawtech/footer';
import { auth } from '@/auth';

export default async function Home() {
  const session = await auth();

  return (
    <main className="min-h-screen bg-background">
      <Navbar user={session?.user} />
      <HeroSection />
      <DashboardSection />
      <FeaturesGrid />
      <ValueHighlights />
      <WorkflowSection />
      <ComplianceSection />
      <Footer />
    </main>
  );
}
