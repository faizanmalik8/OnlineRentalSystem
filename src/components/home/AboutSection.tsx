"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Car, Wallet, Clock, Wrench, HeartHandshake } from "lucide-react";

export default function AboutSection() {
  const cards = [
    {
      title: "Trusted Service",
      description: "We are committed to providing reliable rental services with clean, well maintained vehicles and professional customer support that puts your comfort first.",
      icon: <ShieldCheck className="w-8 h-8 text-primary" />
    },
    {
      title: "Wide Selection",
      description: "Choose from economy cars, luxury sedans, SUVs, and family vehicles suitable for every journey and budget.",
      icon: <Car className="w-8 h-8 text-primary" />
    },
    {
      title: "Affordable Pricing",
      description: "Transparent pricing with no hidden charges ensures you receive excellent value every time you rent from us.",
      icon: <Wallet className="w-8 h-8 text-primary" />
    },
    {
      title: "Flexible Booking",
      description: "Book quickly through WhatsApp and enjoy a simple rental process designed to save your time.",
      icon: <Clock className="w-8 h-8 text-primary" />
    },
    {
      title: "Well Maintained",
      description: "Every vehicle is regularly inspected, cleaned, and serviced to deliver a safe and enjoyable driving experience.",
      icon: <Wrench className="w-8 h-8 text-primary" />
    },
    {
      title: "Customer Satisfaction",
      description: "Our goal is to build lasting relationships by delivering dependable vehicles and exceptional customer service.",
      icon: <HeartHandshake className="w-8 h-8 text-primary" />
    }
  ];

  return (
    <section id="about" className="py-24 relative overflow-hidden bg-[#050505]">
      {/* Decorative gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-primary/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Why Choose <span className="text-primary italic">Balouch</span></h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Experience the difference of a truly premium car rental service tailored to your absolute comfort and convenience.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="glass-panel glass-panel-hover p-8 rounded-2xl group flex flex-col items-start"
            >
              <div className="bg-primary/10 p-4 rounded-2xl mb-6 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                {card.icon}
              </div>
              <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-primary transition-colors">{card.title}</h3>
              <p className="text-gray-400 leading-relaxed text-sm">
                {card.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
