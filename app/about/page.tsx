'use client';

import Link from 'next/link';
import {
  Sparkles,
  MapPin,
  Phone,
  Clock,
  Star,
  ShieldCheck,
  HeartHandshake,
  MessageCircle,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';

const COPYRIGHT_YEAR = 2026;

export default function AboutPage() {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919876543210';
  const mapsSearchUrl =
    'https://www.google.com/maps/search/?api=1&query=RGP3%2BH9G%2C+Budhwar+Peth%2C+Tilakwadi%2C+Belagavi%2C+Karnataka+590006';

  const openWhatsAppInquiry = () => {
    const text = `Hello *Baxi's Vastrawali*! I would like to know more about your store and latest collections.`;
    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,
      '_blank'
    );
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-700" />
            <span className="text-2xl font-serif font-bold tracking-tight text-stone-900">
              Baxi&apos;s Vastrawali
            </span>
          </Link>

          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-stone-600 hover:text-stone-900 font-medium transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Catalog
            </Link>
            <Link
              href="/terms"
              className="hidden sm:inline text-stone-500 hover:text-stone-900 transition"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-stone-900 text-stone-100 py-16 px-4 text-center">
        <p className="text-amber-400 text-xs uppercase tracking-[0.25em] mb-2">
          Our Story &amp; Boutique
        </p>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold mb-4">
          Dressing Belagavi in Timeless Elegance
        </h1>
        <p className="text-stone-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          Rooted in the heart of Tilakwadi, Belagavi, Baxi&apos;s Vastrawali brings
          together rich Indian textile heritage, celebratory festive wear, and
          contemporary everyday silhouettes—curated with personal care.
        </p>
      </section>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12 flex-1 w-full space-y-12">
        {/* Brand Philosophy */}
        <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-10 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700">
              Who We Are
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              4.9 / 5 Customer Rating
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mb-4">
            Handpicked Fabrics, Personal Styling, Effortless Ordering
          </h2>

          <div className="space-y-4 text-stone-600 text-sm sm:text-base leading-relaxed">
            <p>
              At <strong>Baxi&apos;s Vastrawali</strong>, we believe great clothing
              should feel as good as it looks. Every saree, festive ensemble, kurta
              set, and casual staple in our collection is selected for fabric
              authenticity, fine craftsmanship, and lasting comfort.
            </p>
            <p>
              Whether you visit our boutique in Budhwar Peth, Tilakwadi or browse
              our digital catalog from home, you receive direct one-on-one
              assistance—from live fabric photos and size guidance to doorstep
              delivery across Belagavi and India.
            </p>
          </div>

          {/* 3 Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 pt-8 border-t border-stone-100">
            <div>
              <ShieldCheck className="w-6 h-6 text-amber-700 mb-2" />
              <h3 className="font-serif font-bold text-lg text-stone-900">
                Quality First
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Every weave, print, and stitch is inspected in-store before it
                reaches your wardrobe.
              </p>
            </div>
            <div>
              <HeartHandshake className="w-6 h-6 text-amber-700 mb-2" />
              <h3 className="font-serif font-bold text-lg text-stone-900">
                Boutique Care
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Need exact chest/length measurements or styling advice? Chat
                directly with our store team.
              </p>
            </div>
            <div>
              <MessageCircle className="w-6 h-6 text-emerald-600 mb-2" />
              <h3 className="font-serif font-bold text-lg text-stone-900">
                Direct WhatsApp Orders
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                No complicated checkout forms—reserve your outfit and confirm
                availability in seconds.
              </p>
            </div>
          </div>
        </section>

        {/* Visit Our Store Card */}
        <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-10 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Visit Our Boutique
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1 mb-6">
            Store Location &amp; Timings
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-stone-900">Store Address</p>
                  <p className="text-stone-600 mt-0.5 leading-relaxed">
                    RGP3+H9G, Budhwar Peth, Tilakwadi,
                    <br />
                    Belagavi, Karnataka 590006
                  </p>
                  <a
                    href={mapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950 underline underline-offset-2 mt-2"
                  >
                    Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-stone-900">Landline &amp; Support</p>
                  <a
                    href="tel:08312423878"
                    className="text-stone-600 hover:text-stone-900 mt-0.5 block"
                  >
                    0831 242 3878
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-stone-900">Store Hours</p>
                  <p className="text-stone-600 mt-0.5">
                    Wednesday – Monday: 10:00 AM – 8:30 PM
                  </p>
                  <p className="text-xs text-amber-800 font-medium mt-0.5">
                    Tuesday: Closed (Opens 10:00 AM Wednesday)
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-stone-900 text-stone-100 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-amber-400 text-xs uppercase tracking-widest mb-2">
                  Personal Shopping
                </p>
                <h3 className="text-xl font-serif font-bold mb-2">
                  Planning a Store Visit or Video Call?
                </h3>
                <p className="text-sm text-stone-300 leading-relaxed">
                  Message us on WhatsApp ahead of time to check live stock for a
                  specific SKU or request close-up photos of fabrics and colors.
                </p>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={openWhatsAppInquiry}
                  className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                </button>
                <Link
                  href="/"
                  className="py-3 px-4 rounded-xl font-semibold text-sm text-stone-900 bg-white hover:bg-stone-100 text-center transition"
                >
                  Browse Catalog
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 border-t border-stone-800 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <span>
            © {COPYRIGHT_YEAR} Baxi&apos;s Vastrawali, Tilakwadi, Belagavi. All rights reserved.
          </span>
          <div className="flex items-center gap-5">
            <Link href="/" className="hover:text-white transition">
              Home
            </Link>
            <Link href="/about" className="text-amber-400">
              About Us
            </Link>
            <Link href="/terms" className="hover:text-white transition">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}