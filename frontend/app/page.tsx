import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import Button from "@/components/ui/Button";
import HomeProducts from "@/components/home/HomeProducts";
import FeaturedCarousel from "@/components/home/FeaturedCarousel";

export default function HomePage() {

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        {/* Featured Products Carousel - Hero Section */}
        <section className="w-full">
          <FeaturedCarousel />
        </section>

        {/* All Products Section */}
        <section className="py-20 bg-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-text">All Products</h2>
              <p className="text-muted text-lg">
                Browse our complete collection
              </p>
            </div>
            <HomeProducts />
            <div className="text-center mt-16">
              <Link href="/products">
                <Button variant="outline" size="lg">
                  View All Products
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

