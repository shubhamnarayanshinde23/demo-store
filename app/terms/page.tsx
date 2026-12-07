'use client';

import Link from 'next/link';
import { Sparkles, ArrowLeft, FileText, Phone, MapPin } from 'lucide-react';

const COPYRIGHT_YEAR = 2026;
const LAST_UPDATED = 'December 2026';

export default function TermsAndConditionsPage() {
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
              href="/about"
              className="hidden sm:inline text-stone-500 hover:text-stone-900 transition"
            >
              About Us
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-stone-900 text-stone-100 py-14 px-4 text-center">
        <p className="text-amber-400 text-xs uppercase tracking-[0.25em] mb-2">
          Store Policies &amp; Guidelines
        </p>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold mb-3">
          Terms &amp; Conditions
        </h1>
        <p className="text-stone-300 max-w-xl mx-auto text-sm">
          Last updated: {LAST_UPDATED}. Please read these terms carefully before
          placing an order via our online catalog or WhatsApp.
        </p>
      </section>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12 flex-1 w-full">
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-10 shadow-sm space-y-8 text-sm sm:text-base text-stone-600 leading-relaxed">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-lg w-fit">
            <FileText className="w-4 h-4" />
            <span>Applies to Online Catalog &amp; In-Store Purchases</span>
          </div>

          <section className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900">
              1. General Overview
            </h2>
            <p>
              Welcome to <strong>Baxi&apos;s Vastrawali</strong>, located at
              RGP3+H9G, Budhwar Peth, Tilakwadi, Belagavi, Karnataka 590006. By
              browsing our website or initiating an order through WhatsApp, you
              agree to comply with and be bound by the following terms and
              conditions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900">
              2. Product Descriptions, Colors &amp; Handloom Variations
            </h2>
            <p>
              We strive to display garment colors, weaves, and embroidery details
              as accurately as possible. However, slight variations in shade or
              texture may occur due to screen display settings, studio lighting,
              and the handcrafted nature of handloom, block-printed, and zari
              textiles. Such minor variations are hallmarks of authentic
              craftsmanship and are not considered defects.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900">
              3. Pricing &amp; WhatsApp Order Confirmation
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                All prices listed on the catalog are in Indian Rupees (INR / ₹)
                and are subject to change without prior notice.
              </li>
              <li>
                Submitting a WhatsApp inquiry does not automatically guarantee
                stock reservation until our store team confirms availability and
                payment receipt.
              </li>
              <li>
                Shipping charges (if applicable outside Belagavi) are communicated
                clearly on WhatsApp prior to payment.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900">
              4. Shipping &amp; Delivery
            </h2>
            <p>
              Confirmed orders are typically dispatched within 1–3 business days
              (excluding Tuesdays, when our store is closed, and public
              holidays). Delivery timelines depend on your destination pincode and
              courier partner schedules across India. Local pickup from our
              Tilakwadi, Belagavi store is also available during store hours
              (10:00 AM – 8:30 PM, Wednesday through Monday).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900">
              5. Size Exchange &amp; Return Policy
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>7-Day Size Exchange:</strong> Ready-to-wear outfits may
                be exchanged for a different size (subject to availability) within
                7 days of delivery or store purchase.
              </li>
              <li>
                <strong>Condition Requirements:</strong> Items must be unworn,
                unwashed, unaltered, free of perfume or stains, and returned with
                all original price tags and packaging intact.
              </li>
              <li>
                <strong>Non-Returnable Items:</strong> Sarees with detached or
                stitched blouse pieces, custom-altered garments, and discounted
                clearance items are not eligible for return or exchange unless
                received damaged.
              </li>
              <li>
                <strong>Damaged / Incorrect Item:</strong> Please share an
                unboxing video within 24 hours of delivery on WhatsApp so we can
                arrange a prompt replacement.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900">
              6. Garment Wash &amp; Care
            </h2>
            <p>
              Silk, zari, velvet, and heavily embroidered festive garments must be{' '}
              <strong>Dry Cleaned Only</strong>. Hand-block-printed and mulmul
              cotton garments should be washed separately in cold water using mild
              detergent and dried in shade. Baxi&apos;s Vastrawali is not
              responsible for color bleed or fabric damage caused by improper
              washing.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900">
              7. Intellectual Property
            </h2>
            <p>
              All brand names, logos, product photography, descriptions, and
              catalog designs displayed on this website belong to{' '}
              <strong>Baxi&apos;s Vastrawali</strong> and may not be reproduced
              or used commercially without written permission.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900">
              8. Governing Law &amp; Contact Information
            </h2>
            <p>
              These terms are governed by the laws of India, with jurisdiction in
              Belagavi, Karnataka. For questions regarding orders, exchanges, or
              these terms, contact us at:
            </p>
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 mt-3 space-y-2 text-sm text-stone-700">
              <p className="font-bold text-stone-900">Baxi&apos;s Vastrawali</p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  RGP3+H9G, Budhwar Peth, Tilakwadi, Belagavi, Karnataka 590006
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-700 shrink-0" />
                <span>0831 242 3878 (Wed – Mon, 10:00 AM – 8:30 PM)</span>
              </p>
            </div>
          </section>
        </div>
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
            <Link href="/about" className="hover:text-white transition">
              About Us
            </Link>
            <Link href="/terms" className="text-amber-400">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}