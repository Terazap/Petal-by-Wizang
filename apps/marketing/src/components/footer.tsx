import { Footer10 } from "@/components/ui/footer-10";
import { APP_URL } from "@/lib/config";

export function Footer() {
  return (
    <Footer10
      brandName="Petal"
      copyright="© 2026 Petal by Wizang. All rights reserved."
      contactEmail="support@petal.wizang.com"
      contactEmailHref="mailto:support@petal.wizang.com"
      bannerTagline="Edge Trial & AI Shield"
      bannerHeading="Ready to lock down disposable emails and runaway LLM bills?"
      bannerCtaLabel="Get Free API Key"
      bannerCtaHref={`${APP_URL}/sign-up`}
      linkColumns={[
        {
          title: "Product",
          links: [
            { label: "Live Sandbox", href: "/#sandbox" },
            { label: "Quota Widgets", href: "/#widgets" },
            { label: "Savings Calculator", href: "/#roi" },
            { label: "Pricing", href: "/pricing" },
          ],
        },
        {
          title: "Developers",
          links: [
            { label: "5-Min Docs", href: "/docs" },
            { label: "Sign-Up API", href: "/docs" },
            { label: "Budget Guard", href: "/docs" },
            { label: "Auth Preview", href: "/auth" },
          ],
        },
        {
          title: "Account",
          links: [
            { label: "Dashboard", href: APP_URL },
            { label: "Log in", href: `${APP_URL}/sign-in` },
            { label: "Get Free Key", href: `${APP_URL}/sign-up` },
            { label: "Founding Pass", href: "/pricing" },
          ],
        },
      ]}
    />
  );
}
