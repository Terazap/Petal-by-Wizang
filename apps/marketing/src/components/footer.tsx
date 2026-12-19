import { Footer10 } from "@/components/ui/footer-10";
import { APP_URL } from "@/lib/config";

export function Footer() {
  return (
    <Footer10
      brandName="Petal"
      copyright="© 2026 Petal by Wizang. All rights reserved."
      contactEmail="support@petal.wizang.com"
      contactEmailHref="mailto:support@petal.wizang.com"
      bannerHeading="Stop paying for fake free trials and bot traffic."
      bannerCtaLabel="Get free API key"
      bannerCtaHref={`${APP_URL}/sign-up`}
      linkColumns={[
        {
          title: "Product",
          links: [
            { label: "Sign-up checker", href: "/#sandbox" },
            { label: "How it works", href: "/#how-it-works" },
            { label: "Pricing", href: "/pricing" },
            { label: "Calculator", href: "/#roi" },
          ],
        },
        {
          title: "Developers",
          links: [
            { label: "API docs", href: "/docs" },
            { label: "Sign-up check", href: "/docs#check-signup" },
            { label: "Spend cap", href: "/docs#check-budget" },
            { label: "Usage reporting", href: "/docs#report-usage" },
          ],
        },
        {
          title: "Account",
          links: [
            { label: "Dashboard", href: APP_URL },
            { label: "Log in", href: `${APP_URL}/sign-in` },
            { label: "Create account", href: `${APP_URL}/sign-up` },
          ],
        },
      ]}
    />
  );
}
