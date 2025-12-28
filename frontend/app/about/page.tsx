import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { socialLinks } from "@/lib/socialLinks";
import Link from "next/link";

const SocialIcon = ({
  type,
  className,
}: {
  type: "facebook" | "instagram" | "twitter" | "tiktok";
  className?: string;
}) => {
  switch (type) {
    case "facebook":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M13.5 22v-8.25H16l.5-3h-3V8.25c0-.86.28-1.5 1.75-1.5H16.5V4.14C16.24 4.1 15.35 4 14.35 4 12.24 4 10.75 5.24 10.75 7.98V10.75H8v3h2.75V22h2.75z" />
        </svg>
      );
    case "instagram":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm0 2h10c1.66 0 3 1.34 3 3v10c0 1.66-1.34 3-3 3H7c-1.66 0-3-1.34-3-3V7c0-1.66 1.34-3 3-3zm5 2.5A4.5 4.5 0 007.5 11 4.5 4.5 0 0012 15.5 4.5 4.5 0 0016.5 11 4.5 4.5 0 0012 6.5zm0 2A2.5 2.5 0 0114.5 11 2.5 2.5 0 0112 13.5 2.5 2.5 0 019.5 11 2.5 2.5 0 0112 8.5zm4.75-.75a1.25 1.25 0 100 2.5 1.25 1.25 0 000-2.5z" />
        </svg>
      );
    case "twitter":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M19.95 7.04c.84-.6 1.48-1.36 1.98-2.2-.8.36-1.63.6-2.5.7a4.1 4.1 0 001.8-2.28 8.2 8.2 0 01-2.6 1A4.08 4.08 0 0014.5 4c-2.27 0-4.1 1.85-4.1 4.13 0 .32.03.63.1.92-3.4-.18-6.42-1.83-8.44-4.35a4.2 4.2 0 00-.55 2.08c0 1.43.7 2.7 1.8 3.45-.64-.02-1.24-.2-1.76-.48v.05c0 2 1.4 3.66 3.25 4.04-.34.1-.7.15-1.07.15-.26 0-.52-.02-.77-.07.52 1.65 2.05 2.86 3.85 2.9A8.23 8.23 0 012 18.54 11.6 11.6 0 008.29 20.5C14.5 20.5 18.1 15 18.1 9.77v-.46c.8-.6 1.5-1.36 2.06-2.27z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M17.5 6.25c.7.63 1.57 1.1 2.5 1.3V5.02A4.1 4.1 0 0117.65 4H15V15.1a2.15 2.15 0 11-1.55-2.07V9.6C11.1 9.38 8.9 11.1 8.9 13.7c0 2.64 2.1 4.78 4.7 4.78 2.6 0 4.7-2.14 4.7-4.78V9.12c.9.54 1.93.85 3.05.85V7.2a4.8 4.8 0 01-3.85-.95z" />
        </svg>
      );
  }
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow bg-bg py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold text-text mb-6">
            About Selim Store
          </h1>
          <p className="text-lg text-muted mb-10 max-w-3xl">
            Selim Store is your destination for premium bags that balance{" "}
            <span className="font-semibold text-text">
              everyday practicality
            </span>{" "}
            with{" "}
            <span className="font-semibold text-text">
              timeless, elegant design
            </span>
            . From workdays and travel to special occasions, we focus on
            offering pieces that feel good to carry and are built to last.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <Card className="p-6 space-y-3">
              <h2 className="text-xl font-semibold text-text">
                What you’ll find here
              </h2>
              <ul className="list-disc list-inside text-muted space-y-1">
                <li>Curated selection of backpacks, handbags, and travel bags</li>
                <li>Clear product details: material, color, stock and pricing</li>
                <li>Secure checkout and order tracking</li>
                <li>Personal favorites with your own wishlist</li>
              </ul>
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-xl font-semibold text-text">
                Our philosophy
              </h2>
              <p className="text-muted">
                We believe a great bag should be more than an accessory. It
                should be something you trust every day: well-crafted, functional,
                and styled to match your life—whether that&apos;s the office,
                campus, or a weekend away.
              </p>
            </Card>
          </div>

          <Card className="p-6 mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className="text-xl font-semibold text-text mb-2">
                Stay connected
              </h2>
              <p className="text-muted">
                Follow us on social media for new arrivals, styling ideas, and
                exclusive offers.
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <a
                href={socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:bg-surface2 transition-colors"
                aria-label="Facebook"
              >
                <SocialIcon type="facebook" className="w-5 h-5 text-text" />
              </a>
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:bg-surface2 transition-colors"
                aria-label="Instagram"
              >
                <SocialIcon type="instagram" className="w-5 h-5 text-text" />
              </a>
              <a
                href={socialLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:bg-surface2 transition-colors"
                aria-label="Twitter"
              >
                <SocialIcon type="twitter" className="w-5 h-5 text-text" />
              </a>
              <a
                href={socialLinks.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:bg-surface2 transition-colors"
                aria-label="TikTok"
              >
                <SocialIcon type="tiktok" className="w-5 h-5 text-text" />
              </a>
            </div>
          </Card>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-text mb-1">
                Ready to explore?
              </h2>
              <p className="text-muted">
                Browse our latest arrivals and find a bag that feels made for you.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/products">
                <Button variant="primary" size="lg">
                  Shop all products
                </Button>
              </Link>
              <Link href="/favorites">
                <Button variant="outline" size="lg">
                  View your favorites
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}


